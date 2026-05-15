# 🌀 Spirograph Studio

[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-ff0055?style=flat-square&logo=framer)](https://www.framer.com/motion/)
[![Zustand](https://img.shields.io/badge/Zustand-5-orange?style=flat-square)](https://zustand-demo.pmnd.rs/)
[![Tests](https://img.shields.io/badge/Tests-52_passing-brightgreen?style=flat-square)](./src/test/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ed?style=flat-square&logo=docker)](./Dockerfile)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

> **Interactive geometric curve art studio** — draw hypotrochoids, epitrochoids, Lissajous figures, and rose curves with animated gears, layering, and one-click export.

---

## Problem Statement

Mathematical curves like hypotrochoids and epitrochoids are among the most beautiful objects in geometry — the kinds of shapes that made the physical Spirograph toy iconic for over 50 years. Yet creating them digitally usually means either using a physical toy, writing raw math code, or navigating clunky desktop software.

Spirograph Studio brings this mathematical art form to the browser with a fully interactive, layer-based creative tool. You can tweak gear ratios in real time, stack multiple overlapping curves using canvas blend modes, choose from six colour schemes, and export the final result as a high-resolution PNG or vector SVG — all without leaving your browser.

The studio also serves as a hands-on introduction to parametric geometry. Every slider maps directly to a real variable in the curve equations, so students and curious minds can see in real time how changing `R`, `r`, and `d` transforms the output from a circle to a five-pointed star to a galaxy spiral.

---

## Features

- **4 curve types** — Hypotrochoid, Epitrochoid, Lissajous, and Rose Curve (rhodonea), each with dedicated parameter sliders
- **Animated drawing** — watch the pen trace the curve in real time with configurable speed (1–10×)
- **Gear visualisation** — optional overlay showing the rolling circles as they generate the curve
- **Layer system** — stack unlimited layers, each with independent parameters, colour, and blend mode
- **6 colour schemes** — Solid, Rainbow, Gradient, Hue-Shift, Neon Glow, and Pastel
- **Canvas blend modes** — Normal, Screen, Overlay, Multiply, Lighten, Darken
- **18 presets** — curated library spanning Stars, Flowers, Spirals, Lissajous, Classic, and Abstract categories
- **Export** — one-click PNG (1200×1200) and SVG export with correct layer ordering
- **Dark / light toggle** — black canvas for neon glow art, white for pastel illustration
- **Zoom** — mouse-wheel zoom on the canvas
- **Glassmorphism UI** — frosted-glass panels, gradient accents, micro-interaction animations
- **Fully keyboard-accessible** — all controls reachable without a mouse

---

## Tech Stack

| Technology | Purpose | Why chosen |
|---|---|---|
| **React 19** | Component framework | Concurrent rendering, hooks ecosystem |
| **TypeScript 5.6 (strict)** | Type safety | Compile-time correctness across all curve math and state |
| **Vite 8** | Build tool | Sub-second HMR, lightning-fast production builds |
| **Tailwind CSS 3** | Utility styling | Consistent design tokens, tree-shakeable |
| **Framer Motion 12** | UI animations | Declarative spring/tween animations, AnimatePresence |
| **Zustand 5 + Immer** | Global state | Minimal boilerplate, mutable-style updates, no context wrapping |
| **Canvas 2D API** | Curve rendering | Direct pixel manipulation for smooth curve drawing |
| **Vitest 4** | Unit tests | Native Vite plugin, ESM-first, fast parallel runs |
| **@testing-library/react** | Component tests | User-centric testing philosophy |
| **Nginx (Alpine)** | Production server | Tiny footprint, gzip, cache headers, SPA routing |
| **Docker multi-stage** | Containerisation | Separate deps/build/run layers for minimal image size |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                    React App                           │ │
│  │  ┌──────────┐  ┌──────────────────────────────────┐   │ │
│  │  │ Toolbar  │  │         Zustand Store             │   │ │
│  │  └──────────┘  │  layers[] + canvasSettings +      │   │ │
│  │  ┌──────────┐  │  isAnimating + darkMode           │   │ │
│  │  │ Presets  │  └──────────────────────────────────┘   │ │
│  │  │ Gallery  │           │ subscribe                    │ │
│  │  └──────────┘           ▼                              │ │
│  │  ┌──────────┐  ┌──────────────────┐  ┌─────────────┐  │ │
│  │  │ Control  │  │ SpirographCanvas │  │  Layer      │  │ │
│  │  │  Panel   │  │  (canvas elem)   │  │  Panel      │  │ │
│  │  └──────────┘  └────────┬─────────┘  └─────────────┘  │ │
│  │                         │ requestAnimationFrame loop    │ │
│  │  ┌──────────────────────┴───────────────────────────┐  │ │
│  │  │         useSpirographAnimation hook               │  │ │
│  │  │  computePoint() → points[] → Canvas 2D draw      │  │ │
│  │  └──────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

Curve Math (lib/curves.ts)
  hypotrochoidPoint(R, r, d, t)
  epitrochoidPoint(R, r, d, t)
  lissajousPoint(A, B, a, b, delta, t)
  rosePoint(k, kDenominator, t)

State (store/useStore.ts — Zustand + Immer)
  └─ layers: Layer[]
      ├─ params: CurveParams
      ├─ color: ColorConfig
      ├─ blendMode: BlendMode
      └─ points: Point[] (accumulated during animation)
```

---

## Project Structure

```
spirograph-studio/
├── src/
│   ├── components/
│   │   ├── SpirographCanvas.tsx   # Canvas element, resize observer, wheel zoom
│   │   ├── Toolbar.tsx            # Play/pause, reset, speed, export, toggles
│   │   ├── ControlPanel.tsx       # Curve & color parameter sliders (right sidebar)
│   │   ├── LayerPanel.tsx         # Layer list with vis/lock/duplicate/delete (bottom)
│   │   ├── PresetGallery.tsx      # Preset grid with category filter (left sidebar)
│   │   └── StatusBar.tsx          # Progress bar, zoom, frame counter (footer)
│   ├── hooks/
│   │   └── useSpirographAnimation.ts  # RAF loop, curve sampling, gear overlay
│   ├── lib/
│   │   ├── curves.ts              # Parametric math for all 4 curve types + bbox
│   │   ├── colors.ts              # Stroke style computation for 6 colour schemes
│   │   ├── presets.ts             # 18 curated presets with params & colour configs
│   │   └── export.ts              # PNG download via canvas + SVG path generation
│   ├── store/
│   │   └── useStore.ts            # Zustand store with Immer — full app state
│   ├── test/
│   │   ├── setup.ts               # @testing-library/jest-dom setup
│   │   ├── curves.test.ts         # Math unit tests (22 tests)
│   │   ├── colors.test.ts         # Colour scheme unit tests (12 tests)
│   │   ├── presets.test.ts        # Preset data integrity tests (7 tests)
│   │   ├── store.test.ts          # Zustand store integration tests (9 tests)
│   │   └── export.test.ts         # Export utility tests (4 tests)
│   ├── types/
│   │   └── index.ts               # All TypeScript interfaces and type aliases
│   ├── App.tsx                    # Root layout composition
│   ├── main.tsx                   # React entry point
│   └── index.css                  # Tailwind directives + global resets
├── public/
├── Dockerfile                     # Multi-stage: deps → build → nginx:alpine
├── Dockerfile.dev                 # Node dev server with hot reload
├── docker-compose.yml             # Production stack (port 8080)
├── docker-compose.dev.yml         # Dev stack with volume mounts (port 5173)
├── nginx.conf                     # SPA routing + gzip + cache headers
├── tailwind.config.js             # Theme extensions
├── postcss.config.js              # Tailwind + autoprefixer
├── vite.config.ts                 # Vite + Vitest config
├── tsconfig.app.json              # Strict TS config for src/
├── .env.example                   # Documented env vars
└── .gitignore
```

---

## Quick Start (Docker)

```bash
git clone https://github.com/AgastyaTeja1/project-2026-05-15-spirograph-studio.git
cd project-2026-05-15-spirograph-studio

cp .env.example .env

docker-compose up -d
# Open http://localhost:8080
```

---

## Local Dev Setup

### Prerequisites

- Node.js 20+
- npm 10+

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (hot reload on :5173)
npm run dev

# 3. Run all tests
npm test

# 4. Build for production
npm run build

# 5. Preview production build locally
npm run preview
```

### Type checking

```bash
npm run type-check
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `VITE_APP_TITLE` | No | `Spirograph Studio` | Browser tab title | `My Spirograph` |
| `VITE_APP_VERSION` | No | `1.0.0` | Displayed version string | `2.0.0` |

All variables prefixed `VITE_` are compiled into the client bundle. Never put secrets in Vite env vars.

---

## Curve Mathematics

### Hypotrochoid

A small circle of radius **r** rolls *inside* a larger circle of radius **R**. A pen at distance **d** from the center of the small circle traces:

```
x(t) = (R - r)·cos(t) + d·cos((R-r)/r · t)
y(t) = (R - r)·sin(t) - d·sin((R-r)/r · t)
```

The curve closes after `lcm(R, r) / r` full rotations.

### Epitrochoid

The inner circle rolls *outside* the fixed circle:

```
x(t) = (R + r)·cos(t) - d·cos((R+r)/r · t)
y(t) = (R + r)·sin(t) - d·sin((R+r)/r · t)
```

### Lissajous Figure

```
x(t) = A·sin(a·t + delta)
y(t) = B·sin(b·t)
```

Ratio `a:b` and phase `delta` control the figure shape.

### Rose Curve (Rhodonea)

```
r(t) = cos(k·t)   where k = n/d
x(t) = r·cos(t)
y(t) = r·sin(t)
```

Odd `k` → `k` petals. Even `k` → `2k` petals.

---

## Preset Library

| Preset | Type | Category | Description |
|---|---|---|---|
| Classic Spirograph | Hypotrochoid | Classic | The iconic Spirograph toy pattern |
| 5-Pointed Star | Hypotrochoid | Stars | Five-pointed star spiral |
| 7-Pointed Star | Hypotrochoid | Stars | Mystical seven-pointed star |
| Star Burst | Epitrochoid | Stars | Radiant star burst |
| 3-Petal Rose | Rose | Flowers | Classic three-petal rose |
| 5-Petal Rose | Rose | Flowers | Elegant five-petal flower |
| Seven-Two Rose | Rose | Flowers | Complex 7/2 rational rose |
| Daisy | Rose | Flowers | Four-petal daisy |
| Inner Wheel | Hypotrochoid | Spirals | Rolling inner circle |
| Outer Ring | Epitrochoid | Spirals | Epitrochoid outer circle |
| Mandala | Hypotrochoid | Abstract | Circular mandala |
| Galaxy | Hypotrochoid | Abstract | Spiral galaxy |
| Electric | Epitrochoid | Abstract | Lightning bolt pattern |
| Snowflake | Hypotrochoid | Abstract | Six-sided snowflake |
| Lissajous 2:1 | Lissajous | Lissajous | Figure-eight parabola |
| Lissajous 3:2 | Lissajous | Lissajous | Classic 3:2 figure |
| Lissajous 4:3 | Lissajous | Lissajous | Knotted 4:3 curve |
| Lissajous 5:4 | Lissajous | Lissajous | Complex 5:4 harmonic |

---

## Design System

### Color Palette

| Role | Value | Usage |
|---|---|---|
| Background (dark) | `#070710` | Main canvas backdrop |
| Background (light) | `#f0f0f8` | Light mode backdrop |
| Panel | `rgba(10,10,20,0.8)` | Sidebar panels with blur |
| Primary accent | `#8b5cf6` (Violet 500) | Active states, buttons |
| Secondary accent | `#06b6d4` (Cyan 500) | Layer panel, secondary actions |
| Border | `rgba(255,255,255,0.1)` | Subtle separators |
| Text primary | `#e2e8f0` | Labels |
| Text muted | `#94a3b8` | Hints, secondary labels |

### Design Trends Implemented

1. **Glassmorphism** — sidebar panels use `backdrop-blur(12px)` with `bg-black/40`, `border border-white/10`
2. **Gradient accents** — gradient text logo, gradient progress bar, shimmer preset cards
3. **Motion UI** — Framer Motion `AnimatePresence` for preset gallery slide-in, layer list `height: 0 → auto`
4. **Micro-interactions** — `whileHover={{ scale: 1.05 }}`, `whileTap={{ scale: 0.95 }}` on all buttons
5. **Dark mode** — full dark/light toggle with `#070710` dark canvas vs `#f0f0f8` light background
6. **Neubrutalism elements** — high-contrast active state borders (`border-violet-500/50`), bold status indicators

---

## Performance

- **RAF loop** — single `requestAnimationFrame` loop per session; paused when not animating
- **Incremental drawing** — points are accumulated one frame at a time rather than recomputed each frame
- **Steps per frame** — configurable via speed slider (1–10x, maps to 5–50 new points per frame)
- **Step capping** — `computeTotalSteps` caps at 50 000 to prevent runaway loops for extreme gear ratios
- **Tree-shaking** — Tailwind's JIT purges unused classes; Vite rolls up only imported modules
- **Production build** — 363 KB JS / 113 KB gzipped; 14 KB CSS / 3.9 KB gzipped
- **Canvas composite ops** — blend modes are handled by the GPU via `globalCompositeOperation`

---

## Security

- **No user-generated HTML** — all UI is React-rendered, no `dangerouslySetInnerHTML`
- **No server** — purely a static SPA; zero attack surface for injection, auth bypass, or data leaks
- **Nginx headers** — `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`
- **Immutable asset caching** — `Cache-Control: public, immutable` on hashed JS/CSS assets
- **No secrets** — all env vars are client-side `VITE_*`; no tokens or API keys in the repo

---

## Known Limitations

- **Canvas rendering only** — curves are rasterised, not vector-native; very high zoom reveals pixelation
- **SVG export approximation** — SVG paths are computed from sampled points, not exact analytical paths
- **No undo/redo** — clearing or changing a preset immediately discards the previous state
- **No GIF export** — recording animated drawing requires a native API (not available in Safari) or a library like `gif.js`
- **Mobile UX** — fully responsive but sliders are small on phones; a dedicated mobile layout is not yet implemented
- **LCM cap** — curves with very large, co-prime `R`/`r` values are capped at 50 000 steps, which may not fully close the curve

---

## Deployment

### Railway

```bash
railway login
railway init
railway up
```

### Fly.io

```bash
fly launch --dockerfile Dockerfile
fly deploy
```

### DigitalOcean App Platform

Push to GitHub, connect repo in the App Platform dashboard, select Docker build.

### Self-hosted VPS

```bash
docker build -t spirograph-studio .
docker run -d -p 80:80 --restart unless-stopped spirograph-studio
```

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Write code following the existing TypeScript strict style
4. Add tests for new curve math, color logic, or store actions
5. Run `npm test` and `npm run build` — both must pass
6. Open a PR with a clear description

**Coding standards:**
- Strict TypeScript — no `any` types
- Functional React components with hooks
- Zustand + Immer for all state mutations
- Vitest unit tests for all pure functions
- Tailwind utilities only — no inline styles except dynamic values

---

## License

MIT © 2026 — free to use, modify, and distribute.
