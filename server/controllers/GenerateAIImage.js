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
const MAX_IMAGE_DATA_URI_LENGTH = 3_600_000; // ~2.7 MB binary, safely under Vercel's 4.5 MB limit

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
  if (typeof dataUri !== "string" || dataUri.length > MAX_IMAGE_DATA_URI_LENGTH) {
    throw new Error("Reference image exceeds the 2.7 MB size limit");
  }
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUri
  );
  if (!match) {
    throw new Error("Reference image must be a valid PNG, JPEG, or WebP image");
  }
  const mimeType = match[1] === "image/jpg" ? "image/jpeg" : match[1];
  const buffer = Buffer.from(match[2], "base64");
  return new Blob([buffer], { type: mimeType });
};

export const generateImage = async (req, res, next) => {
  try {
    const { prompt = "", model = "flux-1-schnell", referenceImage } = req.body || {};
    const cleanPrompt = sanitizeText(prompt, MAX_PROMPT_LENGTH);

    if (!cleanPrompt && !referenceImage) {
      return next(
        createError(400, "Provide a prompt or upload a reference image")
      );
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiKey = process.env.CLOUDFLARE_API_KEY;

    // Native FLUX.2 Image-to-Image (or FLUX.2 Klein text-to-image) via multipart FormData
    if (referenceImage || model === "flux-2-klein") {
      const cfModel = MODEL_MAP["flux-2-klein"];
      const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${cfModel}`;

      const formData = new FormData();
      formData.append(
        "prompt",
        cleanPrompt ||
          "Create a high-quality, detailed similar variation of this image"
      );
      formData.append("width", "1024");
      formData.append("height", "1024");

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
        });
      }

      console.error("Cloudflare FLUX.2 Error:", data);
      return next(
        createError(
          cfRes.status || 500,
          data?.errors?.[0]?.message || "Failed to generate image with FLUX.2"
        )
      );
    }

    // JSON-based Text-to-Image (FLUX.1 Schnell / Leonardo Lucid Origin)
    const modelKey = MODEL_MAP[model] ? model : "flux-1-schnell";
    const cfModel = MODEL_MAP[modelKey];
    const CLOUDFLARE_API_URL = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${cfModel}`;

    const response = await axios.post(
      CLOUDFLARE_API_URL,
      { prompt: cleanPrompt },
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
      });
    }

    console.error("Cloudflare API Error Response:", response.data);
    return next(
      createError(500, "Failed to generate image using Cloudflare API")
    );
  } catch (error) {
    console.error(
      "Error during image generation:",
      error.message || error.response?.data
    );
    next(
      createError(
        500,
        error.response?.data?.errors?.[0]?.message ||
          error.message ||
          "Failed to generate image"
      )
    );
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
