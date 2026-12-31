import axios from "axios";
import { createError } from "../error.js";
import * as dotenv from "dotenv";

dotenv.config();

const MAX_MESSAGES = 16;
const MAX_MSG_LENGTH = 2000;

const sanitizeText = (value, maxLen) => {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
};

export const chatWithAI = async (req, res, next) => {
  try {
    const rawMessages = Array.isArray(req.body?.messages)
      ? req.body.messages
      : [];

    const cleanMessages = rawMessages
      .slice(-MAX_MESSAGES)
      .filter((m) => m && (m.role === "user" || m.role === "assistant"))
      .map((m) => ({
        role: m.role,
        content: sanitizeText(m.content, MAX_MSG_LENGTH),
      }))
      .filter((m) => m.content.length > 0);

    if (cleanMessages.length === 0) {
      return next(createError(400, "Please enter a message"));
    }

    const systemMessage = {
      role: "system",
      content:
        "You are ZeroKey AI, a helpful, concise assistant in a free open-access AI playground. Format code snippets inside fenced markdown code blocks (```lang ... ```).",
    };

    // Prefer Groq Free Tier (Llama 3.3 70B) when configured — preserves Cloudflare quota for images
    if (process.env.GROQ_API_KEY) {
      const groqRes = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: "openai/gpt-oss-120b",
          messages: [systemMessage, ...cleanMessages],
          max_tokens: 1024,
          temperature: 0.7,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        }
      );

      const reply = groqRes.data?.choices?.[0]?.message?.content;
      if (!reply) {
        return next(createError(500, "No response returned from Groq AI"));
      }

      return res.status(200).json({
        success: true,
        reply: reply.trim(),
        model: "GPT-OSS 120B",
      });
    }

    // Fallback to Cloudflare Workers AI (Llama 3.1 8B)
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiKey = process.env.CLOUDFLARE_API_KEY;
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3.1-8b-instruct`;

    const response = await axios.post(
      url,
      {
        messages: [systemMessage, ...cleanMessages],
        max_tokens: 768,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    const reply =
      response.data?.result?.response ||
      response.data?.result?.choices?.[0]?.message?.content;

    if (!reply) {
      return next(createError(500, "No response returned from AI model"));
    }

    return res.status(200).json({
      success: true,
      reply: reply.trim(),
      model: "Llama 3.1 8B",
    });
  } catch (error) {
    console.error("Chat AI error:", error.message || error.response?.data);
    next(
      createError(
        500,
        error.response?.data?.error?.message ||
          error.response?.data?.errors?.[0]?.message ||
          error.message ||
          "Failed to generate chat response"
      )
    );
  }
};
