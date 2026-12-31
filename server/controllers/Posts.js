import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import Post from "../models/Posts.js";
import * as dotenv from "dotenv";
import { createError } from "../error.js";
import { v2 as cloudinary } from "cloudinary";

dotenv.config();

// Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_POSTS_FILE = path.join(__dirname, "..", "data", "posts.json");

const isMongoConnected = () => mongoose.connection.readyState === 1;

const readLocalPosts = () => {
  try {
    if (!fs.existsSync(LOCAL_POSTS_FILE)) return [];
    const raw = fs.readFileSync(LOCAL_POSTS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const sanitizeText = (value, maxLen, fallback = "") => {
  if (typeof value !== "string") return fallback;
  const cleaned = value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
};

const isValidImagePayload = (photo) =>
  typeof photo === "string" &&
  photo.length <= 3_800_000 &&
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(photo);

const writeLocalPosts = (posts) => {
  if (process.env.VERCEL) return;
  fs.mkdirSync(path.dirname(LOCAL_POSTS_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_POSTS_FILE, JSON.stringify(posts, null, 2), "utf-8");
};

const fetchCloudinaryPosts = async () => {
  const result = await cloudinary.api.resources({
    type: "upload",
    resource_type: "image",
    max_results: 100,
    context: true,
  });

  const resources = (Array.isArray(result?.resources) ? result.resources : []).filter(
    (res) =>
      !res.public_id.startsWith("samples/") &&
      !res.public_id.startsWith("cld-sample")
  );
  // Cloudinary returns newest-first; reverse so Home.jsx's .reverse() shows newest first
  return resources.reverse().map((res) => ({
    _id: res.asset_id || res.public_id,
    name: res.context?.custom?.name || "PicAura",
    prompt: res.context?.custom?.prompt || "AI Generated Image",
    photo: res.secure_url,
  }));
};

export const getAllPosts = async (req, res, next) => {
  try {
    if (!isMongoConnected()) {
      const localPosts = readLocalPosts();
      let cloudinaryPosts = [];
      try {
        cloudinaryPosts = await fetchCloudinaryPosts();
      } catch (cloudErr) {
        console.warn("Failed to fetch Cloudinary resources:", cloudErr.message);
      }

      const localByPhoto = new Map(localPosts.map((p) => [p.photo, p]));
      const merged = cloudinaryPosts.map((cp) => localByPhoto.get(cp.photo) || cp);
      const seen = new Set(merged.map((p) => p.photo));
      for (const lp of localPosts) {
        if (!seen.has(lp.photo)) {
          merged.push(lp);
        }
      }

      return res.status(200).json({ success: true, data: merged });
    }
    const posts = await Post.find({});
    return res.status(200).json({ success: true, data: posts });
  } catch (error) {
    next(
      createError(
        error.status || 500,
        error?.response?.data?.error?.message || error?.message
      )
    );
  }
};

//Create post
export const createPost = async (req, res, next) => {
  try {
    const raw = req.body || {};
    const name = sanitizeText(raw.name, 60, "ZeroKey Creator");
    const prompt = sanitizeText(raw.prompt, 1000, "AI Generated Image");
    const photo = raw.photo;

    if (!isValidImagePayload(photo)) {
      return next(
        createError(400, "Invalid or oversized image payload (max 2.7 MB PNG/JPEG/WebP)")
      );
    }

    let savedPhotoUrl = photo;

    try {
      const photoUrl = await cloudinary.uploader.upload(photo, {
        context: { name, prompt },
      });
      if (photoUrl?.secure_url) {
        savedPhotoUrl = photoUrl.secure_url;
      }
    } catch (uploadErr) {
      if (isMongoConnected()) {
        throw uploadErr;
      }
      console.warn("Cloudinary upload failed in local fallback mode; storing photo directly:", uploadErr.message);
    }

    if (!isMongoConnected()) {
      const posts = readLocalPosts();
      const newPost = {
        _id: Date.now().toString(),
        name,
        prompt,
        photo: savedPhotoUrl,
      };
      posts.push(newPost);
      writeLocalPosts(posts);
      return res.status(200).json({ success: true, data: newPost });
    }

    const newPost = await Post.create({
      name,
      prompt,
      photo: savedPhotoUrl,
    });
    return res.status(200).json({ success: true, data: newPost });
  } catch (error) {
    next(
      createError(
        error.status || 500,
        error?.response?.data?.error?.message || error?.message
      )
    );
  }
};

