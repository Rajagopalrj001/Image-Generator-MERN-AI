import express from "express";
import { generateImage, enhancePrompt } from "../controllers/GenerateAIImage.js";

const router = express.Router();

router.post("/", generateImage);
router.post("/enhance", enhancePrompt);

export default router;
