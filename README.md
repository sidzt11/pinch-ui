# PINCH. — Media Compression Studio UI

[![React 18](https://img.shields.io/badge/React-18-141413?logo=react&logoColor=FF4D1C)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-141413?logo=typescript&logoColor=F4EFE6)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-141413?logo=threedotjs&logoColor=D4FF3F)](https://docs.pmnd.rs/react-three-fiber/)
[![Firebase Hosting](https://img.shields.io/badge/Live-Firebase%20Hosting-FF4D1C)](https://pinch-studio-sidzt.web.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-D4FF3F.svg)](./LICENSE)

An **Editorial Swiss Cinema Console** frontend for [Pinch Compression Engine](https://github.com/sidzt11/pinch-compression-engine), crafted in a matte **Warm Obsidian & Signal Vermilion** (`#0E0D0C` / `#171513` / `#FF4D1C` / `#D4FF3F`) palette with shared-element mechanical transitions, a live Three.js 3D hydraulic vise, a built-in media preview deck, and a zero-backend **Browser Web Mode**.

> **Live Demo**: [https://pinch-studio-sidzt.web.app](https://pinch-studio-sidzt.web.app)

---

## Visual Tour

### 1. Minimalist Media Intake
Single-row telemetry bar with live CPU/GPU node status, `Java Engine API` ↔ `Browser Web Mode` switcher, and a 1–20 file drag-and-drop gate.

![Pinch Minimalist Intake](./docs/screenshots/01-intake.png)

### 2. Precision Calibration Workbench & Zero-Decode Packet Probe
Shared-element `layoutId` morphs the intake gate into a split 2-column workbench featuring live `/api/v1/analyze` telemetry (BPP density, I/P-frame motion ratio, recommended strategy), an 18-tick CRF caliper ruler, hardware accelerator detection, and compute resource profiles (`ECO` / `BALANCED` / `TURBO`).

![Pinch Calibration Workbench](./docs/screenshots/02-workbench.png)

### 3. 3D Basalt & Vermilion Hydraulic Vise
Machined basalt monolith with `#FF4D1C` laser edges, tungsten clamping plates, and synchronized 3-phase progress telemetry.

![Pinch 3D Hydraulic Vise](./docs/screenshots/03-hydraulic-vise.png)

### 4. Swiss Release Specification Ticket & Built-In Preview Player
Watch or listen to compressed `.mp4` / `.mp3` / `.opus` artifacts directly in the browser alongside a proportional space-saved bar and engine telemetry ledger.

![Pinch Release Specification Ticket](./docs/screenshots/04-release-ticket.png)

---

## Key Features

- **Dual Execution Architecture**:
  - **Java Engine API Mode**: Connects to any running `pinch-compression-engine` instance (`localhost:8080`, Hugging Face Spaces, or Cloud Run) with runtime URL switching inside the Node Telemetry Inspector.
  - **Browser Web Mode**: Client-side fallback powered by `OfflineAudioContext` and `MediaRecorder` + a zero-dependency TypeScript ZIP packager so the studio stays functional even without a backend.
- **Full Engine Parameter Coverage**:
  - Compute Profiles (`ECO`, `BALANCED`, `TURBO`)
  - Hardware Accelerators (`AUTO`, `CPU`, `NVENC`, `QSV`, `AMF`, `VIDEOTOOLBOX`, `VAAPI`) with live host detection indicators
  - Smart Content-Aware Optimizer toggle, 18-tick CRF caliper (`18–35`), resolution cap (`1080p`, `720p`, `Original`), audio bitrate (`64k–320k`), and codec selector (`MP3`, `AAC`, `OPUS`)
  - Parallel Bulk ZIP batch queue (up to 20 mixed video & audio files)
- **Frictionless Showcase Auth**: Instant Guest Showcase access plus optional Google OAuth (`@react-oauth/google`).

---

## Tech Stack

- **React 18 + TypeScript + Vite 5**
- **Tailwind CSS** (custom Warm Obsidian & Signal Vermilion design tokens)
- **Framer Motion** (`<LayoutGroup>` shared-element transitions & sliding switches)
- **Three.js** (`@react-three/fiber` + `@react-three/drei`)
- **Zustand + Axios + React Dropzone**

---

## Quick Start

### 1. Local Development
```bash
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`. By default, `VITE_API_URL` points to `http://localhost:8080` (or toggle **Browser Web Mode** in the top bar for standalone client-side compression).

### 2. Production Build & Firebase Hosting Deploy
```bash
npm run build
npx -y firebase-tools@latest deploy --only hosting
```

### 3. Docker (Nginx)
```bash
docker build \
  --build-arg VITE_API_URL=https://your-backend-url \
  -t pinch-ui .
docker run -p 7860:7860 pinch-ui
```

---

## Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:8080` | Base URL for `pinch-compression-engine` |
| `VITE_DEFAULT_EXEC_MODE` | `api` | Default engine mode (`api` or `web`) |
| `VITE_GOOGLE_CLIENT_ID` | *(empty)* | Optional Google OAuth 2.0 Client ID |

---

## License

MIT License — see [LICENSE](./LICENSE).
