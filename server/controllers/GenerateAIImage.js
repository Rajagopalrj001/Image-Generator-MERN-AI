import axios from "axios";
import { createError } from "../error.js";
import * as dotenv from "dotenv";

dotenv.config();

const MODEL_MAP = {
  "flux-1-schnell": "@cf/black-forest-labs/flux-1-schnell",
  "flux-2-klein": "@cf/black-forest-labs/flux-2-klein-4b",
  "lucid-origin": "@cf/leonardo/lucid-origin",
};

const MAX_PROMPT_LENGTH = 1000;
const MAX_IMAGE_DATA_URI_LENGTH = 3_600_000;

const sanitizeText = (value, maxLen) => {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
};

const dataUriToBlob = (dataUri) => {
  if (
    typeof dataUri !== "string" ||
    dataUri.length > MAX_IMAGE_DATA_URI_LENGTH
  ) {
    throw new Error("Reference image exceeds the 2.7 MB size limit");
  }
  const match =
    /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUri
    );
  if (!match) {
    throw new Error("Reference image must be a valid PNG, JPEG, or WebP image");
  }
  const mimeType = match[1] === "image/jpg" ? "image/jpeg" : match[1];
  const buffer = Buffer.from(match[2], "base64");
  return new Blob([buffer], { type: mimeType });
};

const generateWithPollinationsFallback = async (prompt) => {
  const seed = Math.floor(Math.random() * 1_000_000);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(
    prompt
  )}?width=768&height=768&nologo=true&model=flux&seed=${seed}`;

  const res = await fetch(url, { signal: AbortSignal.timeout(35000) });
  if (!res.ok) {
    throw new Error(`Fallback generator returned HTTP ${res.status}`);
  }
  const contentType = res.headers.get("content-type") || "image/jpeg";
  if (!contentType.startsWith("image/")) {
    throw new Error("Fallback generator did not return an image");
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  return `data:${contentType.split(";")[0]};base64,${buffer.toString("base64")}`;
};

export const generateImage = async (req, res, next) => {
  const { prompt = "", model = "flux-1-schnell", referenceImage } =
    req.body || {};
  const cleanPrompt = sanitizeText(prompt, MAX_PROMPT_LENGTH);

  if (!cleanPrompt && !referenceImage) {
    return next(
      createError(400, "Provide a prompt or upload a reference image")
    );
  }

  const effectivePrompt =
    cleanPrompt ||
    "Create a high-quality, detailed similar variation of this image";

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiKey = process.env.CLOUDFLARE_API_KEY;

  try {
    // Native FLUX.2 Image-to-Image (768x768 saves ~45% Cloudflare Neurons)
    if (referenceImage || model === "flux-2-klein") {
      const cfModel = MODEL_MAP["flux-2-klein"];
      const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${cfModel}`;

      const formData = new FormData();
      formData.append("prompt", effectivePrompt);
      formData.append("width", "768");
      formData.append("height", "768");

      if (referenceImage) {
        const blob = dataUriToBlob(referenceImage);
        formData.append("input_image_0", blob, "reference.png");
      }

      const cfRes = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        body: formData,
      });

      const data = await cfRes.json();
      if (cfRes.ok && data?.success && data?.result?.image) {
        const generatedImage = data.result.image.trim();
        return res.status(200).json({
          photo: `data:image/jpeg;base64,${generatedImage}`,
          modelUsed: "flux-2-klein",
          isFallback: false,
        });
      }

      throw new Error(
        data?.errors?.[0]?.message || `Cloudflare FLUX.2 error (${cfRes.status})`
      );
    }

    // JSON-based Text-to-Image (FLUX.1 Schnell / Leonardo Lucid Origin)
    const modelKey = MODEL_MAP[model] ? model : "flux-1-schnell";
    const cfModel = MODEL_MAP[modelKey];
    const CLOUDFLARE_API_URL = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${cfModel}`;

    const response = await axios.post(
      CLOUDFLARE_API_URL,
      { prompt: effectivePrompt },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data?.success && response.data?.result?.image) {
      const generatedImage = response.data.result.image.trim();
      return res.status(200).json({
        photo: `data:image/jpeg;base64,${generatedImage}`,
        modelUsed: modelKey,
        isFallback: false,
      });
    }

    throw new Error("Cloudflare API returned no image");
  } catch (cfError) {
    const cfMsg =
      cfError.response?.data?.errors?.[0]?.message ||
      cfError.message ||
      "Cloudflare primary model unavailable";
    console.warn("Cloudflare failed, switching to Pollinations fallback:", cfMsg);

    try {
      const fallbackPhoto = await generateWithPollinationsFallback(
        effectivePrompt
      );
      const isQuota = /neuron|quota|limit|429/i.test(cfMsg);
      return res.status(200).json({
        photo: fallbackPhoto,
        modelUsed: "pollinations-flux",
        isFallback: true,
        fallbackReason: isQuota
          ? "Primary Cloudflare daily free quota reached. Generated via free Pollinations FLUX fallback."
          : "Primary Cloudflare model temporarily unavailable. Generated via free Pollinations FLUX fallback.",
      });
    } catch (fallbackErr) {
      console.error("Fallback generation also failed:", fallbackErr.message);
      return next(
        createError(
          500,
          `${cfMsg} (Fallback also failed: ${fallbackErr.message})`
        )
      );
    }
  }
};

export const enhancePrompt = async (req, res, next) => {
  try {
    const { prompt = "" } = req.body || {};
    const cleanPrompt = sanitizeText(prompt, MAX_PROMPT_LENGTH);
    if (!cleanPrompt) {
      return next(createError(400, "Enter a short prompt to enhance"));
    }

    const enhanceMessages = [
      {
        role: "system",
        content:
          "You are an expert AI image prompt engineer. Rewrite the user's short idea into one vivid, detailed, high-craft image generation prompt with lighting, composition, and texture details. Output ONLY the enhanced prompt text (max 45 words), with no quotes, labels, or explanations.",
      },
      {
        role: "user",
        content: cleanPrompt,
      },
    ];

    if (process.env.GROQ_API_KEY) {
      const groqRes = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: "openai/gpt-oss-20b",
          messages: enhanceMessages,
          max_tokens: 512,
          reasoning_effort: "low",
          temperature: 0.7,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 20000,
        }
      );

      const enhanced = groqRes.data?.choices?.[0]?.message?.content;
      if (enhanced) {
        return res.status(200).json({
          prompt: enhanced.trim().replace(/^["']|["']$/g, ""),
        });
      }
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiKey = process.env.CLOUDFLARE_API_KEY;
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3.1-8b-instruct`;

    const response = await axios.post(
      url,
      {
        messages: enhanceMessages,
        max_tokens: 120,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const enhanced =
      response.data?.result?.response ||
      response.data?.result?.choices?.[0]?.message?.content;

    if (!enhanced) {
      return next(createError(500, "Failed to enhance prompt"));
    }

    return res.status(200).json({
      prompt: enhanced.trim().replace(/^["']|["']$/g, ""),
    });
  } catch (error) {
    console.error("Error enhancing prompt:", error.message);
    next(
      createError(
        500,
        error.response?.data?.errors?.[0]?.message ||
          error.message ||
          "Failed to enhance prompt"
      )
    );
  }
};
