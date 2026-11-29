# Andrei Kocherzhinskii · Portfolio

An Astro portfolio with an interactive Three.js processor, five engineering case studies, a GitHub project index and a downloadable CV.

## Run locally

Requires Node.js 22.23.4 or newer and npm.

```powershell
npm ci
npm run dev
```

Open localhost:4321. Use `npm run check` for Astro and TypeScript diagnostics. For a production preview, run `npm run build` and then `npm run preview`.

## Publish

Set `SITE_URL` to your public origin before running the production build. Astro uses it for canonical links, social metadata and the sitemap. Without it, local builds still work.

```powershell
$env:SITE_URL = 'https://your-domain.example'
npm run build
```

Publish `dist/` to a static host and configure it to serve `404.html` with a 404 status.

## Edit content

- Update cases, profile links, references, technologies and the experiment index in `src/data/site.ts`.
- Replace `public/andrei-kocherzhinskii-cv.pdf` when the résumé changes.
- The [Sensai screenshot](https://github.com/AndreiKocherzhinskiiA/sensai) and [Sonora screenshots and app icon](https://github.com/AndreiKocherzhinskiiA/sonora-ios) come from Andrei's public repositories. [Ultimate Success artwork](https://www.a-a-devs.com/games) comes from A&A Devs. MesaFlow and Zappy use original illustrations. To regenerate the circuit drawing, illustrations and optimized repository assets, install Pillow and run `python scripts/art.py`.
- The interactive processor geometry lives in `src/motion/circuit.ts`. Its GSAP animation and controls are in `src/motion/home.ts`. The three `public/media/processor-*.webp` posters show each route when WebGL or motion is unavailable.

