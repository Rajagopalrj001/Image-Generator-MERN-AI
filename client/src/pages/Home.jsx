import React, { useState, useEffect, useMemo, useRef } from "react";
import styled, { keyframes } from "styled-components";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import AutoFixHighRounded from "@mui/icons-material/AutoFixHighRounded";
import AddPhotoAlternateOutlined from "@mui/icons-material/AddPhotoAlternateOutlined";
import TuneRounded from "@mui/icons-material/TuneRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import FavoriteBorderRounded from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRounded from "@mui/icons-material/FavoriteRounded";
import CropSquareRounded from "@mui/icons-material/CropSquareRounded";
import PublishRounded from "@mui/icons-material/PublishRounded";
import ShuffleRounded from "@mui/icons-material/ShuffleRounded";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import { CircularProgress } from "@mui/material";
import FileSaver from "file-saver";
import ImageCard from "../components/ImageCard";
import {
  GetPosts,
  GenerateAIImage,
  CreatePost,
  EnhancePrompt,
} from "../api";

const FREE_MODELS = [
  {
    id: "flux-1-schnell",
    name: "FLUX.1 Schnell",
    badge: "Fast · Text-to-Image",
    shortLabel: "FLUX.1",
    desc: "Ultra-fast, crisp 1:1 generation on Cloudflare Workers AI free tier. Ideal for photorealism and clean studio concepts.",
  },
  {
    id: "flux-2-klein",
    name: "FLUX.2 Klein 4B",
    badge: "Text & Img2Img",
    shortLabel: "FLUX.2 Img2Img",
    desc: "Native reference image remixing (upload a photo to generate a similar or restyled image) as well as text-to-image.",
  },
  {
    id: "lucid-origin",
    name: "Leonardo Lucid Origin",
    badge: "Artistic · Text-to-Image",
    shortLabel: "Lucid",
    desc: "Rich color palette, dramatic lighting, and expressive illustrations on Cloudflare Workers AI free tier.",
  },
];

const STYLES = [
  { id: "cyberpunk", label: "Cyberpunk", suffix: "cyberpunk neon-lit scene, rain reflections, futuristic mood" },
  { id: "photorealistic", label: "Photorealistic", suffix: "photorealistic, ultra-detailed, 8k photography" },
  { id: "3d-render", label: "3D Render", suffix: "3D octane render, volumetric lighting, studio composition" },
  { id: "editorial", label: "Editorial", suffix: "editorial magazine photography, dramatic lighting, crisp focus" },
  { id: "minimal", label: "Minimal", suffix: "minimalist aesthetic, clean geometry, soft balanced lighting" },
  { id: "fantasy", label: "Fantasy", suffix: "epic fantasy concept art, ethereal atmosphere, intricate detail" },
  { id: "cinematic", label: "Cinematic", suffix: "cinematic film still, anamorphic lens, rich color grading" },
];

const optimizeThumbUrl = (url) => {
  if (
    typeof url === "string" &&
    url.includes("res.cloudinary.com") &&
    url.includes("/image/upload/") &&
    !url.includes("/image/upload/f_auto")
  ) {
    return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_640/");
  }
  return url;
};

const resizeImageToDataUrl = (file, maxDim = 1024) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(64, Math.round(img.width * scale));
        const h = Math.max(64, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.9));
      };
      img.onerror = () => reject(new Error("Could not read image file"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not load file"));
    reader.readAsDataURL(file);
  });

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
`;

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

const Page = styled.main`
  width: 100%;
  flex: 1;
  padding: clamp(16px, 3vw, 32px) clamp(12px, 3.2vw, 36px) clamp(36px, 5vw, 64px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(16px, 2.5vw, 22px);
`;

const OpenStudioPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 13px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #334155;
  font-size: 12px;
  font-weight: 500;
`;

const StudioContainer = styled.div`
  width: 100%;
  max-width: 1180px;
  display: flex;
  flex-direction: column;
  gap: 22px;

  @media (max-width: 768px) {
    gap: 16px;
  }
`;

/* Prompt Command Bar — top on Desktop, bottom dock above tabs on Mobile */
const CommandDock = styled.section`
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.06);

  @media (max-width: 768px) {
    order: 3;
    padding: 12px;
    border-radius: 16px;
  }
`;

const CommandRow = styled.form`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap;

  @media (max-width: 768px) {
    flex-wrap: wrap;
    gap: 8px;
  }
`;

const PromptInput = styled.input`
  flex: 1;
  min-width: 140px;
  height: 40px;
  padding: 0 10px;
  border: none;
  background: transparent;
  color: #0f172a;
  font-family: inherit;
  font-size: 14.5px;
  outline: none;

  &::placeholder {
    color: #94a3b8;
  }

  @media (max-width: 768px) {
    flex: 1 1 100%;
    order: -1;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 0 12px;
    height: 42px;
    font-size: 14px;
  }
`;

const InlinePill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #334155;
  font-size: 12px;
  font-weight: 500;
  max-width: 260px;
  white-space: nowrap;

  img {
    width: 20px;
    height: 20px;
    border-radius: 5px;
    object-fit: cover;
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (max-width: 768px) {
    max-width: 100%;
    flex: 1 1 100%;
  }
`;

const PillClose = styled.button`
  border: none;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  cursor: pointer;

  &:hover {
    color: #0f172a;
  }
`;

const StyleTrigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1px solid
    ${({ $active }) =>
      $active ? "rgba(249, 115, 22, 0.45)" : "#e2e8f0"};
  color: #1e293b;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.16s ease, background 0.16s ease;

  &:hover {
    border-color: #cbd5e1;
    background: #f1f5f9;
  }
`;

const PrimaryCTA = styled.button`
  height: 40px;
  padding: 0 18px;
  border-radius: 11px;
  border: none;
  background: ${({ theme }) => theme.accentGradient};
  color: #ffffff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 8px 20px rgba(249, 115, 22, 0.28);
  transition: transform 0.16s ease, filter 0.16s ease, opacity 0.16s ease;

  &:hover:not(:disabled) {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 768px) {
    height: 38px;
    flex: 1;
    background: ${({ theme }) => theme.accentGradient};
    color: #ffffff;
    box-shadow: 0 8px 18px rgba(249, 115, 22, 0.28);
  }
`;

const IconToolBtn = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid
    ${({ $active }) => ($active ? "rgba(249, 115, 22, 0.45)" : "#e2e8f0")};
  background: ${({ $active }) =>
    $active ? "rgba(249, 115, 22, 0.1)" : "#f8fafc"};
  color: ${({ $active }) => ($active ? "#EA580C" : "#475569")};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: all 0.16s ease;

  &:hover:not(:disabled) {
    color: #0f172a;
    border-color: #cbd5e1;
    background: #f1f5f9;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const DrawerRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
  animation: ${fadeIn} 0.16s ease;
`;

const StyleOption = styled.button`
  height: 29px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid
    ${({ $active }) => ($active ? "rgba(249, 115, 22, 0.45)" : "#e2e8f0")};
  background: ${({ $active }) =>
    $active ? "rgba(249, 115, 22, 0.1)" : "#ffffff"};
  color: ${({ $active }) => ($active ? "#C2410C" : "#475569")};
  font-family: inherit;
  font-size: 12px;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    color: #0f172a;
    border-color: #cbd5e1;
  }
`;

/* 2-Column Studio Stage (Desktop) / Stacked Hero + Horizontal Strip (Mobile) */
const StageGrid = styled.section`
  width: 100%;
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 20px;
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: 1.35fr 1fr;
  }

  @media (max-width: 768px) {
    order: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
`;

const HeroFrame = styled.div`
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: 12px;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.07);

  @media (max-width: 640px) {
    padding: 8px;
    border-radius: 16px;
  }
`;

const HeroMedia = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  overflow: hidden;
  background: ${({ $loading }) =>
    $loading
      ? "linear-gradient(110deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)"
      : "#f1f5f9"};
  background-size: 200% 100%;
  animation: ${({ $loading }) => ($loading ? shimmer : "none")} 1.8s infinite linear;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const HeroImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

const HeroTopOverlay = styled.div`
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 2;
`;

const HeroBottomOverlay = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 36px 14px 14px 14px;
  background: linear-gradient(
    to top,
    rgba(8, 9, 18, 0.88) 0%,
    rgba(8, 9, 18, 0.36) 55%,
    transparent 100%
  );
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  z-index: 2;
`;

const HeroCaption = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;

  span {
    font-size: 13px;
    color: #cbd5e1;
    font-weight: 500;
  }

  strong {
    color: #f8fafc;
    font-weight: 600;
  }
`;

const GlassPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 9px;
  background: rgba(13, 15, 26, 0.72);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #e2e8f0;
  font-size: 12px;
  font-weight: 500;
`;

const GlassIconBtn = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(13, 15, 26, 0.72);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid
    ${({ $active }) =>
      $active ? "rgba(249, 115, 22, 0.6)" : "rgba(255, 255, 255, 0.14)"};
  color: ${({ $active }) => ($active ? "#FB923C" : "#E2E8F0")};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: all 0.16s ease;

  &:hover {
    background: rgba(24, 27, 46, 0.92);
    border-color: rgba(255, 255, 255, 0.3);
    color: #ffffff;
  }
`;

const PublishInlineBtn = styled.button`
  height: 32px;
  padding: 0 13px;
  border-radius: 9px;
  border: none;
  background: ${({ theme }) => theme.accentGradient};
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: transform 0.15s ease, filter 0.15s ease;

  &:hover:not(:disabled) {
    filter: brightness(1.08);
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

/* Right Side Stack (Desktop) / Horizontal Snap Strip (Mobile) */
const SideColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;

  @media (max-width: 768px) {
    flex-direction: row;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    gap: 12px;
    padding-bottom: 4px;

    &::-webkit-scrollbar {
      height: 0;
    }
  }
`;

const ErrorBanner = styled.div`
  width: 100%;
  max-width: 1180px;
  padding: 11px 16px;
  border-radius: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 13px;
`;

const FallbackBanner = styled.div`
  width: 100%;
  max-width: 1180px;
  padding: 11px 16px;
  border-radius: 12px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  color: #9a3412;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  strong {
    color: #c2410c;
  }
`;

/* Gallery, Models, Settings views */
const SectionWrap = styled.section`
  width: 100%;
  max-width: 1180px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const GalleryToolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 4px;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    & > * {
      flex-shrink: 0;
    }
  }
`;

const SearchBox = styled.div`
  flex: 1;
  min-width: 220px;
  height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #64748b;

  &:focus-within {
    border-color: rgba(249, 115, 22, 0.5);
  }

  input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    color: #0f172a;
    font-family: inherit;
    font-size: 13.5px;

    &::placeholder {
      color: #94a3b8;
    }
  }
`;

const CollageGrid = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 225px;
  grid-auto-flow: dense;
  gap: 14px;

  @media (max-width: 1120px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-auto-rows: 205px;
  }

  @media (max-width: 720px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: clamp(138px, 36vw, 175px);
    gap: 10px;
  }
`;

const getCollageSpan = (index) => {
  const slot = index % 10;
  if (slot === 0) return "hero";
  if (slot === 3) return "tall";
  if (slot === 5) return "wide";
  if (slot === 7) return "hero";
  return "tile";
};

const BadgeTag = styled.span`
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: ${({ $accent }) =>
    $accent ? "rgba(249, 115, 22, 0.1)" : "#f1f5f9"};
  color: ${({ $accent }) => ($accent ? "#C2410C" : "#475569")};
  border: 1px solid
    ${({ $accent }) => ($accent ? "rgba(249, 115, 22, 0.35)" : "#e2e8f0")};
`;

const LightboxBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

const LightboxCard = styled.div`
  width: 100%;
  max-width: 860px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
  border-radius: 20px;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1.15fr 1fr;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
    max-height: 88dvh;
    overflow-y: auto;
  }
`;

const LightboxMedia = styled.div`
  background: #f1f5f9;
  aspect-ratio: 1 / 1;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const LightboxBody = styled.div`
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
`;

const TopBreadcrumb = styled.div`
  width: 100%;
  height: 58px;
  padding: 0 32px;
  border-bottom: 1px solid #e2e8f0;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: space-between;

  @media (max-width: 768px) {
    display: none;
  }
`;

const CrumbLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  color: #64748b;

  strong {
    color: #0f172a;
    font-weight: 600;
  }
`;

const GalleryHeader = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const GalleryTitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  h1 {
    margin: 0;
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #0f172a;
  }

  div {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #64748b;
  }
`;

const HeroFooter = styled.div`
  padding: 12px 6px 4px 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;

  div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  strong {
    font-size: 14px;
    color: #0f172a;
  }

  span {
    font-size: 12px;
    color: #64748b;
  }
`;

const RecentPanel = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: 18px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 14px;

  @media (max-width: 768px) {
    background: transparent;
    border: none;
    box-shadow: none;
    padding: 0;
  }
`;

const RecentHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  h2 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 700;
    color: #0f172a;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  button {
    border: none;
    background: transparent;
    color: #ea580c;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const RecentRowCard = styled.article`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid
    ${({ $selected }) => ($selected ? "rgba(249, 115, 22, 0.55)" : "#e2e8f0")};
  cursor: pointer;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;

  &:hover {
    border-color: rgba(249, 115, 22, 0.45);
    box-shadow: 0 8px 18px rgba(15, 23, 42, 0.06);
    transform: translateY(-1px);
  }

  img {
    width: 68px;
    height: 68px;
    border-radius: 10px;
    object-fit: cover;
    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    flex: 0 0 132px;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
    gap: 0;

    img {
      width: 100%;
      height: 132px;
      border-radius: 0;
    }
  }
`;

const RecentRowMeta = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;

  p {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: #0f172a;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: #64748b;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

const Home = ({
  activeTab = "studio",
  onTabChange,
  selectedModel = "flux-1-schnell",
  onSelectModel,
  authorName = "ZeroKey Creator",
  likedIds = [],
  onToggleLike,
}) => {
  const fileInputRef = useRef(null);

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fallbackNotice, setFallbackNotice] = useState("");
  const [search, setSearch] = useState("");
  const [onlyLiked, setOnlyLiked] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [prompt, setPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("cyberpunk");
  const [referenceImage, setReferenceImage] = useState("");
  const [referenceName, setReferenceName] = useState("");
  const [enhancing, setEnhancing] = useState(false);
  const [showStylesDrawer, setShowStylesDrawer] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [generatedItem, setGeneratedItem] = useState(null);
  const [activeHeroPost, setActiveHeroPost] = useState(null);
  const [lightboxCard, setLightboxCard] = useState(null);

  const fetchPosts = async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      const res = await GetPosts();
      const data = Array.isArray(res?.data?.data) ? res.data.data : [];
      setPosts(data);
    } catch (err) {
      if (!silent) {
        setError(
          err?.response?.data?.message || err?.message || "Failed to load gallery"
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (activeTab !== "gallery") return undefined;
    const timer = setInterval(() => {
      fetchPosts(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [activeTab]);

  const orderedPosts = useMemo(() => posts.slice().reverse(), [posts]);

  const currentHero = generatedItem || activeHeroPost || orderedPosts[0] || null;

  const sidePosts = useMemo(() => {
    const heroPhoto = currentHero?.photo;
    return orderedPosts.filter((p) => p?.photo !== heroPhoto).slice(0, 6);
  }, [orderedPosts, currentHero]);

  const filteredGalleryPosts = useMemo(() => {
    const base = orderedPosts.filter((item) => {
      const id = item?._id || item?.photo;
      if (onlyLiked && !likedIds.includes(id)) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        item?.prompt?.toLowerCase().includes(q) ||
        item?.name?.toLowerCase().includes(q)
      );
    });

    if (!shuffleSeed) return base;
    const copy = base.slice();
    let s = shuffleSeed;
    for (let i = copy.length - 1; i > 0; i -= 1) {
      s = (s * 1664525 + 1013904223) % 4294967296;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [orderedPosts, search, onlyLiked, likedIds, shuffleSeed]);

  const toggleLike = (id) => {
    onToggleLike?.(id);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError("");
      const dataUrl = await resizeImageToDataUrl(file, 1024);
      setReferenceImage(dataUrl);
      setReferenceName(file.name);
    } catch (err) {
      setError(err.message || "Failed to load reference image");
    } finally {
      e.target.value = "";
    }
  };

  const handleEnhancePrompt = async () => {
    if (!prompt.trim() || enhancing || generating) return;
    setEnhancing(true);
    setError("");
    try {
      const res = await EnhancePrompt({ prompt: prompt.trim() });
      if (res?.data?.prompt) {
        setPrompt(res.data.prompt);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Failed to enhance prompt"
      );
    } finally {
      setEnhancing(false);
    }
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    const cleanPrompt = prompt.trim();
    if ((!cleanPrompt && !referenceImage) || generating) return;

    const styleObj = STYLES.find((s) => s.id === selectedStyle);
    const basePrompt =
      cleanPrompt ||
      "Create a high-quality similar variation of this reference image";
    const finalPrompt = styleObj
      ? `${basePrompt}, ${styleObj.suffix}`
      : basePrompt;

    const effectiveModel = referenceImage ? "flux-2-klein" : selectedModel;
    const modelMeta = FREE_MODELS.find((m) => m.id === effectiveModel);

    setGenerating(true);
    setError("");
    setFallbackNotice("");
    setShowStylesDrawer(false);

    try {
      const res = await GenerateAIImage({
        prompt: finalPrompt,
        model: effectiveModel,
        referenceImage: referenceImage || undefined,
      });
      const imageBase64 = res?.data?.photo?.trim();
      if (!imageBase64) {
        throw new Error("No image returned from AI model");
      }
      const usedFallback = Boolean(res?.data?.isFallback);
      if (usedFallback) {
        setFallbackNotice(
          res?.data?.fallbackReason ||
            "Generated using free Pollinations FLUX fallback."
        );
      }
      setGeneratedItem({
        _id: `gen-${Date.now()}`,
        photo: imageBase64,
        prompt: basePrompt,
        name: authorName.trim() || "ZeroKey Creator",
        modelLabel: usedFallback
          ? "Pollinations FLUX (Fallback)"
          : referenceImage
          ? "FLUX.2 Img2Img"
          : modelMeta?.shortLabel || "FLUX.1",
        isFallback: usedFallback,
        isDraft: true,
      });
      setActiveHeroPost(null);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to generate image"
      );
    } finally {
      setGenerating(false);
    }
  };

  const handlePublishDraft = async () => {
    if (!generatedItem?.isDraft || publishing) return;
    setPublishing(true);
    setError("");
    try {
      const res = await CreatePost({
        name: authorName.trim() || "ZeroKey Creator",
        prompt: generatedItem.prompt || "AI Generated Image",
        photo: generatedItem.photo,
      });
      const created = res?.data?.data;
      if (created) {
        setPosts((prev) => [...prev, created]);
        setActiveHeroPost(created);
      } else {
        await fetchPosts();
      }
      setGeneratedItem(null);
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Failed to publish post"
      );
    } finally {
      setPublishing(false);
    }
  };

  const activeStyleObj = STYLES.find((s) => s.id === selectedStyle);

  return (
    <>
      {activeTab === "studio" && (
        <TopBreadcrumb>
          <CrumbLeft>
            <span>ZeroKey Studio</span>
            <span>/</span>
            <strong>Image Studio</strong>
          </CrumbLeft>
          <OpenStudioPill>No Login Required</OpenStudioPill>
        </TopBreadcrumb>
      )}

      <Page>
        {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
        {fallbackNotice && activeTab === "studio" && (
          <FallbackBanner role="status">
            <span>
              <strong>Fallback Active: </strong>
              {fallbackNotice}
            </span>
          </FallbackBanner>
        )}

        {activeTab === "studio" && (
        <StudioContainer>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          <CommandDock aria-label="Prompt command bar">
            <CommandRow onSubmit={handleGenerate}>
              <IconToolBtn
                type="button"
                $active={Boolean(referenceImage)}
                onClick={() => fileInputRef.current?.click()}
                title="Upload reference image (FLUX.2 Img2Img)"
                aria-label="Upload reference image"
              >
                <AddPhotoAlternateOutlined style={{ fontSize: 19 }} />
              </IconToolBtn>

              <PromptInput
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  referenceImage
                    ? "Describe how to remix this image..."
                    : "Describe anything to generate..."
                }
                aria-label="Image prompt"
              />

              {referenceImage && (
                <InlinePill title={referenceName}>
                  <img src={referenceImage} alt="Ref" />
                  <span>
                    Ref: {referenceName || "Image"}
                  </span>
                  <PillClose
                    type="button"
                    onClick={() => {
                      setReferenceImage("");
                      setReferenceName("");
                    }}
                    aria-label="Clear reference image"
                  >
                    <CloseRounded style={{ fontSize: 14 }} />
                  </PillClose>
                </InlinePill>
              )}

              <StyleTrigger
                type="button"
                $active={Boolean(activeStyleObj)}
                onClick={() => setShowStylesDrawer((v) => !v)}
                title="Choose style preset"
              >
                {activeStyleObj ? activeStyleObj.label : "No Style"}
              </StyleTrigger>

              <PrimaryCTA
                type="submit"
                disabled={(!prompt.trim() && !referenceImage) || generating}
              >
                {generating ? (
                  <>
                    <CircularProgress size={15} style={{ color: "currentColor" }} />
                    Working...
                  </>
                ) : (
                  <>
                    <AutoAwesomeRounded style={{ fontSize: 16 }} />
                    {referenceImage ? "Remix" : "Generate"}
                  </>
                )}
              </PrimaryCTA>

              <IconToolBtn
                type="button"
                onClick={handleEnhancePrompt}
                disabled={!prompt.trim() || enhancing || generating}
                title="Enhance prompt with Llama 3.1"
                aria-label="Enhance prompt"
              >
                {enhancing ? (
                  <CircularProgress size={14} style={{ color: "#EA580C" }} />
                ) : (
                  <AutoFixHighRounded style={{ fontSize: 18 }} />
                )}
              </IconToolBtn>

              <IconToolBtn
                type="button"
                $active={showStylesDrawer}
                onClick={() => setShowStylesDrawer((v) => !v)}
                title="Styles & model options"
                aria-label="Styles and model options"
              >
                <TuneRounded style={{ fontSize: 18 }} />
              </IconToolBtn>
            </CommandRow>

            {showStylesDrawer && (
              <DrawerRow>
                {STYLES.map((s) => (
                  <StyleOption
                    key={s.id}
                    type="button"
                    $active={selectedStyle === s.id}
                    onClick={() =>
                      setSelectedStyle(selectedStyle === s.id ? "" : s.id)
                    }
                  >
                    {s.label}
                  </StyleOption>
                ))}
                <span style={{ flex: 1 }} />
                {FREE_MODELS.map((m) => (
                  <StyleOption
                    key={m.id}
                    type="button"
                    $active={
                      (referenceImage ? "flux-2-klein" : selectedModel) === m.id
                    }
                    onClick={() => onSelectModel?.(m.id)}
                  >
                    {m.shortLabel}
                  </StyleOption>
                ))}
              </DrawerRow>
            )}
          </CommandDock>

          <StageGrid>
            <HeroFrame>
              <HeroMedia $loading={generating || loading}>
                {generating ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 12,
                      color: "#94A3B8",
                    }}
                  >
                    <CircularProgress size={32} style={{ color: "#EA580C" }} />
                    <span style={{ fontSize: 13, color: "#475569" }}>
                      Generating with{" "}
                      {referenceImage
                        ? "FLUX.2 Img2Img"
                        : FREE_MODELS.find((m) => m.id === selectedModel)?.name}
                      ...
                    </span>
                  </div>
                ) : currentHero ? (
                  <>
                    <HeroImg
                      src={currentHero.photo}
                      alt={currentHero.prompt || "Featured AI artwork"}
                      fetchPriority="high"
                    />
                    <HeroTopOverlay>
                      <GlassPill>
                        <CropSquareRounded style={{ fontSize: 14 }} />
                        1:1
                      </GlassPill>
                      <GlassIconBtn
                        type="button"
                        onClick={() =>
                          FileSaver.saveAs(
                            currentHero.photo,
                            "zerokey-artwork.jpg"
                          )
                        }
                        aria-label="Download featured artwork"
                        title="Download"
                      >
                        <FileDownloadOutlined style={{ fontSize: 18 }} />
                      </GlassIconBtn>
                    </HeroTopOverlay>
                    <HeroBottomOverlay>
                      <HeroCaption>
                        <span>
                          {currentHero.isDraft ? "Generated " : ""}
                          <strong>
                            {currentHero.modelLabel ||
                              currentHero.prompt ||
                              "ZeroKey Studio"}
                          </strong>
                        </span>
                        {currentHero.isDraft && (
                          <PublishInlineBtn
                            type="button"
                            onClick={handlePublishDraft}
                            disabled={publishing}
                          >
                            {publishing ? (
                              <CircularProgress
                                size={12}
                                style={{ color: "#0A0B14" }}
                              />
                            ) : (
                              <PublishRounded style={{ fontSize: 15 }} />
                            )}
                            {publishing ? "Publishing..." : "Publish"}
                          </PublishInlineBtn>
                        )}
                      </HeroCaption>
                      <GlassIconBtn
                        type="button"
                        $active={likedIds.includes(
                          currentHero._id || currentHero.photo
                        )}
                        onClick={() =>
                          toggleLike(currentHero._id || currentHero.photo)
                        }
                        aria-label="Like artwork"
                        title="Like"
                      >
                        {likedIds.includes(
                          currentHero._id || currentHero.photo
                        ) ? (
                          <FavoriteRounded style={{ fontSize: 17 }} />
                        ) : (
                          <FavoriteBorderRounded style={{ fontSize: 17 }} />
                        )}
                      </GlassIconBtn>
                    </HeroBottomOverlay>
                  </>
                ) : (
                  <span style={{ color: "#64748B", fontSize: 13.5 }}>
                    Enter a prompt above to generate your first artwork
                  </span>
                )}
              </HeroMedia>

              {currentHero && !generating && (
                <HeroFooter>
                  <div>
                    <strong>
                      {currentHero.isFallback
                        ? "Preview (Fallback Model)"
                        : "Preview"}
                    </strong>
                    <span>
                      {currentHero.isFallback
                        ? "768 x 768 Pollinations FLUX Fallback"
                        : `1024 x 1024 ${activeStyleObj ? activeStyleObj.label : "Custom"}`}
                    </span>
                  </div>
                  {(prompt.trim() || referenceImage) && (
                    <StyleOption
                      type="button"
                      onClick={handleGenerate}
                      disabled={generating}
                    >
                      Regenerate
                    </StyleOption>
                  )}
                </HeroFooter>
              )}
            </HeroFrame>

            <RecentPanel aria-label="Recent creations">
              <RecentHeader>
                <h2>
                  Recent Creations
                  <BadgeTag>{posts.length}</BadgeTag>
                </h2>
                <button
                  type="button"
                  onClick={() => onTabChange?.("gallery")}
                >
                  View All
                </button>
              </RecentHeader>

              <SideColumn>
                {sidePosts.slice(0, 4).map((item, idx) => {
                  const label =
                    item?.prompt && item.prompt !== "AI Generated Image"
                      ? item.prompt
                      : `Creation 0${idx + 1}`;
                  return (
                    <RecentRowCard
                      key={item._id || item.photo}
                      $selected={activeHeroPost?.photo === item.photo}
                      onClick={() => {
                        setGeneratedItem(null);
                        setActiveHeroPost(item);
                      }}
                    >
                      <img
                        src={optimizeThumbUrl(item.photo)}
                        alt={label}
                        loading={idx > 1 ? "lazy" : undefined}
                        decoding="async"
                      />
                      <RecentRowMeta>
                        <p>{label}</p>
                        <div>
                          <span>{item?.name || "ZeroKey Studio"}</span>
                          <BadgeTag>1:1</BadgeTag>
                        </div>
                      </RecentRowMeta>
                    </RecentRowCard>
                  );
                })}
              </SideColumn>
            </RecentPanel>
          </StageGrid>
        </StudioContainer>
      )}

      {activeTab === "gallery" && (
        <SectionWrap>
          <GalleryHeader>
            <GalleryTitleBlock>
              <h1>Gallery</h1>
              <div>
                <BadgeTag>{posts.length} items</BadgeTag>
              </div>
            </GalleryTitleBlock>
            <SearchBox style={{ width: "100%", maxWidth: 360 }}>
              <SearchRounded style={{ fontSize: 19 }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search prompts or styles..."
                aria-label="Search gallery"
              />
            </SearchBox>
          </GalleryHeader>

          <GalleryToolbar>
            <StyleOption
              type="button"
              $active={!onlyLiked}
              onClick={() => setOnlyLiked(false)}
              style={
                !onlyLiked
                  ? { background: "#0F172A", color: "#FFFFFF", borderColor: "#0F172A" }
                  : undefined
              }
            >
              All
            </StyleOption>
            <StyleOption
              type="button"
              $active={onlyLiked}
              onClick={() => setOnlyLiked(true)}
            >
              Liked ({likedIds.length})
            </StyleOption>
            {STYLES.slice(0, 5).map((st) => (
              <StyleOption
                key={st.id}
                type="button"
                $active={search.toLowerCase() === st.label.toLowerCase()}
                onClick={() =>
                  setSearch(
                    search.toLowerCase() === st.label.toLowerCase()
                      ? ""
                      : st.label
                  )
                }
              >
                {st.label}
              </StyleOption>
            ))}

            <span style={{ flex: 1 }} />

            <IconToolBtn
              type="button"
              $active={shuffleSeed > 0}
              onClick={() =>
                setShuffleSeed((prev) =>
                  prev ? 0 : Math.floor(Date.now() % 100000) + 1
                )
              }
              title={
                shuffleSeed ? "Restore newest-first order" : "Shuffle collage"
              }
              aria-label="Shuffle collage"
            >
              <ShuffleRounded style={{ fontSize: 18 }} />
            </IconToolBtn>

            <IconToolBtn
              type="button"
              onClick={() => fetchPosts(false)}
              title="Refresh live feed now"
              aria-label="Refresh gallery"
            >
              <RefreshRounded style={{ fontSize: 18 }} />
            </IconToolBtn>
          </GalleryToolbar>

          {loading ? (
            <div style={{ padding: 64, textAlign: "center" }}>
              <CircularProgress size={28} style={{ color: "#EA580C" }} />
            </div>
          ) : (
            <CollageGrid aria-label="Live collage gallery">
              {filteredGalleryPosts.map((item, index) => {
                const id = item?._id || item?.photo || index;
                return (
                  <ImageCard
                    key={id}
                    item={item}
                    index={index}
                    collageSpan={getCollageSpan(index)}
                    isLiked={likedIds.includes(id)}
                    onToggleLike={toggleLike}
                    onSelect={setLightboxCard}
                  />
                );
              })}
            </CollageGrid>
          )}
        </SectionWrap>
      )}

      {lightboxCard && (
        <LightboxBackdrop onClick={() => setLightboxCard(null)}>
          <LightboxCard onClick={(e) => e.stopPropagation()}>
            <LightboxMedia>
              <img
                src={lightboxCard.photo}
                alt={lightboxCard.prompt || "AI artwork"}
              />
            </LightboxMedia>
            <LightboxBody>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <BadgeTag $accent>1:1</BadgeTag>
                  <IconToolBtn
                    type="button"
                    onClick={() => setLightboxCard(null)}
                    aria-label="Close preview"
                  >
                    <CloseRounded style={{ fontSize: 18 }} />
                  </IconToolBtn>
                </div>
                <h3 style={{ margin: 0, fontSize: 17, color: "#0F172A" }}>
                  {lightboxCard.name || "ZeroKey Studio"}
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: 13.5,
                    lineHeight: 1.55,
                    color: "#475569",
                  }}
                >
                  {lightboxCard.prompt || "AI Generated Image"}
                </p>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <PrimaryCTA
                  type="button"
                  style={{ flex: 1 }}
                  onClick={() => {
                    if (
                      lightboxCard.prompt &&
                      lightboxCard.prompt !== "AI Generated Image"
                    ) {
                      setPrompt(lightboxCard.prompt);
                    }
                    setActiveHeroPost(lightboxCard);
                    setGeneratedItem(null);
                    setLightboxCard(null);
                    onTabChange?.("studio");
                  }}
                >
                  <AutoAwesomeRounded style={{ fontSize: 16 }} />
                  Open in Studio
                </PrimaryCTA>
                <IconToolBtn
                  type="button"
                  style={{ width: "auto", padding: "0 14px", height: 40, gap: 6 }}
                  onClick={() =>
                    FileSaver.saveAs(lightboxCard.photo, "zerokey-artwork.jpg")
                  }
                >
                  <FileDownloadOutlined style={{ fontSize: 17 }} />
                  Download
                </IconToolBtn>
              </div>
            </LightboxBody>
          </LightboxCard>
        </LightboxBackdrop>
      )}
    </Page>
    </>
  );
};

export default Home;
