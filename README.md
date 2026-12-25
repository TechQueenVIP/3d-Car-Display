# ApexDrive 3D — Interactive Automotive Showroom & Configurator

Real-time WebGL configurator for the **Apex GT Coupé** (`apex-gt-2026`): editorial dark showroom hero, orbitable 3D stage with a Draco-compressed GLB, glassmorphic configurator, live price/build code, and a Request Quote / Book Test Drive flow that captures the exact build.

## Quick start

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

Production build and local preview:

```bash
npm run build      # tsc -b && vite build  → dist/
npm run preview    # http://127.0.0.1:4173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with the inquiry API middleware (writes `.data/inquiries.json`) |
| `npm run build` | Type-checks and builds the static bundle to `dist/` |
| `npm run preview` | Serves `dist/` on port 4173 |
| `npm run typecheck` | `tsc -b --pretty false` |
| `npm run smoke` | End-to-end browser test (Playwright + local Chrome, see below) |
| `npm run posters` | Regenerates `public/poster.webp` / `public/poster-day.webp` (needs `npm run dev` running) |

## What's implemented

- **Hero → stage** — full-bleed static poster hero (`public/poster.webp`) with branded loader; the 3D scene mounts behind it and a double-rAF ready signal reveals interactivity in well under 3.5 s on broadband. A poster `<img>` also shows while the GLB streams in and stays as fallback if WebGL is unavailable or the canvas throws.
- **3D stage** (`src/components/scene/`)
  - `apex-gt.glb` (1.68 MB, Draco) + baked AO map (`apex-gt-ao.png`, MultiplyBlending) + drei `MeshReflectorMaterial` floor with turntable rings. drei `ContactShadows` was intentionally removed: its depth-pass override material also rendered the floor circle and produced a halo artifact.
  - Orbit drag (pan locked, zoom clamped 3.1 → max distance), gentle ±16° hero sway that pauses on drag, camera presets **Hero / Front / Side / Rear / Wheel** with damped transitions (`maath` easing).
  - Aspect-aware framing in `src/lib/layout.ts`; `camera.setViewOffset` acts as a lens shift so the car clears the right desktop panel, the mobile bottom sheet, and the tablet hero copy.
- **Configurator** (`src/components/ConfiguratorPanel.tsx`, `src/components/panel/`)
  - 6 PBR paints (metalness / roughness / clearcoat / clearcoatRoughness): Metallic Black, Pearl White, Racing Red, Matte Slate, Deep Blue, Liquid Titanium.
  - 2 wheel styles: 19" Sport Multi-Spoke (included) and 20" Forged Aero (+$2,400), with procedural caliper/wheel visuals.
  - Dark Studio / Daylight lighting switch (background, fog, env, floor, reflections all react).
  - Live total, specs (3.0 s · 661 hp · RWD mid-engine · 325 km/h), build code (`APX-<paint>-<wheel>`, e.g. `APX-MS-F20`), copy-to-clipboard. Defaults: Matte Slate + 20" Forged Aero = **$72,100** / `APX-MS-F20`.
  - Desktop panel pinned to the right edge; mobile/tablet bottom sheet with a collapsed peek bar so the canvas keeps ≥60% of the screen. Swatches are a keyboard-accessible radio group; keyboard shortcuts are wired in `PanelContent.tsx`.
- **Lead flow** (`src/components/InquiryModal.tsx`) — Request Quote / Book Test Drive modal with intent switch, Name / Email / Phone / Preferred Date, inline validation with focus management, honeypot field, and instant confirmation with reference number and copyable build code. The submitted build JSON, total, and build code are stored with the lead.
- **URL state** — `?paint=…&wheels=…&light=…&view=…` stays in sync with the store, so any build is shareable/reloadable.
- **Accessibility & motion** — `prefers-reduced-motion` disables sway/auto-rotate and makes preset changes instant; visible focus rings; `aria-pressed` on camera presets; high-contrast labels in both lighting modes.

## Inquiry API

- **Vercel** (`api/inquiries.ts` + shared `api/_lib/inquiry.ts`): `POST /api/inquiries` validates the payload, returns `400` with `fields` on errors, `405` on non-POST, `201 { ok, reference, persisted }`. Honeypot hits get `201` with `persisted: false` and are never stored.
  - If `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_ANON_KEY`) are set, the row is inserted into `public.inquiries` via the Supabase REST API; insert failures return `502`.
  - Without env vars the API still returns `201` with `persisted: false` and logs a warning — configure Supabase before going live.
- **Dev** (`vite.config.ts` middleware): same validation, appends records to `.data/inquiries.json` (gitignored).
- **Supabase**: run `supabase/schema.sql` in the SQL editor. RLS is enabled with no public policies; the API writes with the service-role key.

## Deployment (Vercel)

1. Import the repo; framework preset **Vite** (`npm run build`, output `dist`).
2. Add env vars `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server-side only — do not use a `VITE_` prefix).
3. `api/inquiries.ts` is picked up automatically as a serverless function.
4. Static assets served from `dist/`, including `public/models/apex-gt.glb`, `public/models/apex-gt-ao.png`, `public/draco/*` (Draco decoder for `useGLTF`), and the hero posters. Set long-lived cache headers for `/models/*` and `/draco/*` if desired.

`vercel.json` is not required; defaults work.

## Assets & regeneration

| Asset | Source |
| --- | --- |
| `public/models/apex-gt.glb` | Draco-compressed, 1.68 MB, ≤2048 textures. Base mesh: three.js examples `ferrari.glb` (Ferrari 458 by vicent091036 on Sketchfab, CC BY 4.0). **Placeholder** — it is a convertible with third-party badges; swap in a licensed coupé mesh (same node names for paint/wheel/caliper groups, see `CarModel.tsx`) before production. |
| `public/models/apex-gt-ao.png` | Baked contact-shadow/AO blob plane under the car. |
| `public/poster.webp`, `public/poster-day.webp` | `npm run posters` → `scripts/posters.mjs` (1920×1080, dark matte-slate / daylight pearl-white). |
| `public/draco/` | Draco decoder from three.js (`node_modules/three/examples/jsm/libs/draco/`). |

## Smoke test

`npm run smoke` drives a real headless Chrome via `playwright-core` against the dev server:

```bash
npm run dev            # terminal 1
npm run smoke          # terminal 2
```

Env overrides: `CHROME_PATH` (default `C:\Program Files\Google\Chrome\Application\chrome.exe`) and `BASE_URL` (default `http://127.0.0.1:5173`). It covers desktop configurator + URL sync + camera presets + drag/zoom + keyboard swatch + copy + modal validation/submit/persistence + API edge cases + delayed-GLB poster + reduced motion + mobile flow, and writes screenshots to `shots/` (gitignored). Expects a clean `.data/inquiries.json` state (it only appends and checks the latest records).

## Architecture notes

- **Stack**: React 19 + TypeScript + Vite 7, Tailwind CSS v4, Three.js 0.188 + React Three Fiber 9 + drei 10, Zustand 5, Framer Motion 15, maath.
- **State**: `src/store/useConfigurator.ts` is the single source of truth (paint, wheels, lighting, camera preset/request, autoRotate, sceneReady, pulse flash, toast, modal). Derived price/specs/build code come from `src/data/vehicle.ts`.
- **Chunking** (`vite.config.ts`): `three-vendor` / `react-vendor` / `vendor` manual chunks. All non-three `node_modules` (including `use-sync-external-store`) must stay in `react-vendor` — splitting them out created a circular chunk import that crashed the production build when WebGL was absent.
- **Error handling**: `Stage.tsx` checks WebGL support up front, wraps the canvas in an error boundary, and always marks the scene ready so the poster fallback and configurator remain usable.

## Known limitations / next steps

- Placeholder vehicle mesh and third-party badges (see Assets table).
- No rate limiting or CAPTCHA on `POST /api/inquiries` (honeypot only).
- Quote/test-drive persistence requires Supabase env vars in production.
- Bookings are stored, not emailed; no CRM/inventory/payments (out of MVP scope).
