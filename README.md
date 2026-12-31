# ZeroKey Studio

**ZeroKey Studio** is a free, zero-login, all-in-one AI Playground built as a Vercel-ready monorepo. Users can generate AI artwork, remix uploaded images with FLUX.2 Image-to-Image, enhance prompts with Llama 3.1, and browse a live bento collage gallery—all powered by 100% free-tier AI APIs.

---

## Features

- **Text-to-Image (3 Free Models):** `FLUX.1 Schnell`, `FLUX.2 Klein 4B`, and `Leonardo Lucid Origin` via Cloudflare Workers AI.
- **Image-to-Image Remix:** Upload any PNG/JPEG/WebP reference photo to generate similar or restyled 1:1 artwork (`FLUX.2 Klein 4B`).
- **One-Click Prompt Enhancer:** Expand short ideas into detailed studio prompts with `Llama 3.1 8B`.
- **Live Bento Collage Gallery:** Auto-syncing responsive collage with search, likes, shuffle, lightbox, and full-res downloads.
- **Zero Login, Zero Cold-Sleep:** Deploys both the React frontend and Express API together on a single free **Vercel** project.

---

## Monorepo Architecture

```text
├── api/                 # Vercel serverless entry wrapping server/app.js
├── client/              # React frontend (ZeroKey Studio UI)
├── server/              # Express API, sanitization, rate limiting, AI & Cloudinary controllers
├── package.json         # Root monorepo scripts & serverless dependencies
├── vercel.json          # Routes /api/* -> Vercel Node Function, /* -> React SPA
└── .env.example         # Environment variable template
```

---

## Step-by-Step Guide: Getting Your Free API Keys

### 1. Cloudflare Workers AI (Free: 10,000 Neurons/day, No Credit Card)
1. Sign up or log in at [dash.cloudflare.com](https://dash.cloudflare.com/).
2. In the left sidebar, click **AI → Workers AI**.
3. Copy your **Account ID** (from the right sidebar or URL) → set as `CLOUDFLARE_ACCOUNT_ID`.
4. Click **Use REST API → Create a Workers AI API Token** → copy the token → set as `CLOUDFLARE_API_KEY`.

### 2. Cloudinary (Free Tier — Stores Gallery Images & Metadata)
1. Sign up at [cloudinary.com](https://cloudinary.com/).
2. Open your **Programmable Media Dashboard**.
3. Copy **Cloud Name**, **API Key**, and **API Secret** → set as `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.

### 3. MongoDB Atlas *(Optional)*
- ZeroKey Studio works out of the box using **Cloudinary alone** (storing `name` and `prompt` in Cloudinary context metadata).
- If you also want MongoDB persistence, create a free M0 cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) and set `MONGODB_URI`.

---

## Local Development

```bash
# 1. Copy the environment template and fill in your free keys
cp .env.example server/.env

# 2. Install dependencies
npm run install:all

# 3. Run backend (port 9000) and frontend (port 3000) in separate terminals
npm run dev:server
npm run dev:client
```

## Deploy for Free on Vercel (No Render 15-Minute Sleep)

1. Push this repository to GitHub (make sure `server/.env` is **not** committed).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add your environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Click **Deploy** — Vercel builds `client/` and serves `/api/*` as Node.js Serverless Functions automatically via `vercel.json`.
