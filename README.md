# SnapChef AI — Fridge-to-Meal AI Planner

A zero-friction, mobile-first Single-Purpose AI Utility web app (PWA) that turns a photo of your fridge into macro-balanced recipes and a 1-tap grocery checklist.

## Features

- **Zero-Friction Launch**: Opens directly into the Fridge Scanner with camera capture, gallery upload, and a **Try Sample Photo** instant demo flow.
- **Multimodal Gemini Vision (`gemini-2.5-flash`)**: Detects visible ingredients and generates 3 tailored recipes using structured JSON output (`responseSchema`).
- **Graceful Offline Demo Mode**: Works 100% out of the box with realistic ingredient detection and adaptive recipe generation even before setting an API key.
- **Ingredient Verification Drawer**: Edit detected pill tags inline, remove items, or add pantry staples before generating recipes.
- **Recipe Detail & Cooking Mode**: Step-by-step interactive checklist with built-in per-step countdown timers and 1-tap Favorites.
- **Offline Persistence & Grocery Checklist**: Saved recipes, recent scan history, and missing-item grocery checklist persist in `localStorage` with Copy & WhatsApp sharing.

## Quick Start

```bash
npm install
cp .env.example .env   # Optional: add your GEMINI_API_KEY
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
