# Coffee Guard — Coffee Disease Prediction System

A farmer-facing web app for early detection and monitoring of coffee leaf rust risk. Built with Next.js, TypeScript, and TailwindCSS.

## Features

- **Multi-field management** — Add, monitor, and delete multiple coffee fields
- **Real-time risk scoring** — 0–100 risk score powered by live weather data from Open-Meteo
- **Risk trend tracking** — Tracks risk history per field to show increasing/stable/decreasing trends
- **AI-style explanations** — Human-readable breakdown of what's driving the risk score
- **Actionable recommendations** — Field-size-aware treatment and prevention advice
- **Map view** — Leaflet map showing all fields color-coded by risk level

## Tech Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [TailwindCSS](https://tailwindcss.com) for styling
- [Open-Meteo](https://open-meteo.com) for free weather data (no API key required)
- [Leaflet](https://leafletjs.com) + [react-leaflet](https://react-leaflet.js.org) for maps

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No environment variables are required — weather data is fetched from the public Open-Meteo API.

## Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Production build
npm run lint      # Run ESLint + Prettier checks
npx tsc --noEmit  # TypeScript type check
```

## Project Structure

```
app/
  setup/        # Field onboarding form
  dashboard/    # Multi-field risk dashboard
  map/          # Leaflet map view
  test/         # Developer test page (uses single stored profile)
  api/predict/  # POST endpoint: lat + lon + fieldSize → risk + recommendations
components/
  FieldMap.tsx  # Leaflet map component (SSR-safe)
  TrendBadge.tsx
lib/
  prediction.ts         # Two-model disease risk engine
  recommendationEngine.ts
  trendEngine.ts        # Per-field risk history in localStorage
  farmStorage.ts        # Multi-field CRUD with localStorage migration
services/
  weather.ts    # Open-Meteo API client
types/
  farm.ts
  weather.ts
  disease.ts
```

## Deploying to Vercel

1. Push the project to a GitHub repository
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Vercel will auto-detect Next.js — no configuration needed
4. Click **Deploy**

No environment variables need to be set.
