# Insert Disk 404 (`FILE 04-C`)

An interactive, minimalist **1988 Amber CRT Field Recovery Workstation** built for the **haX.baby 404 Hackathon (Transmission #002)** under **FILE 04-C — Old computer ("Insert Disk 404")**.

When a visitor hits any missing URL (shallow like `/nope` or deeply nested like `/a/b/c`), the server responds with a real **HTTP 404** document status and boots into the `MODEL 404-X` recovery monitor—where visitors can scan sectors, inspect deterministic fragments hashed from the broken URL, swap between Disk A and Disk B, type commands (or click command chips), play a hidden 1-bit sector patch game, sign the Guestbook of the Lost, switch between 3 languages, or immediately jump safely back to `/` (`Return Home`), `/archive`, or `/manual`.

## World & Design Decisions

- **Palette (`FILE 04-C`)**: `#1a1a16` (CRT charcoal), `#ffcf7b` (Amber phosphor), `#666258` (Bezel ridge), `#9dff7a` (Readable inode), plus WCAG-verified `#d1ae72` muted amber (`8.32:1`) and `#ff7b72` error highlight (`6.92:1`).
- **Minimalist Craft**: Single centered `MODEL 404-X` hardware chassis, generous negative space, crisp 1-bit SVG graphics (zero OS emojis), zero external libraries or fonts, `prefers-reduced-motion` support, and full keyboard navigation (`Tab`, `↑`/`↓`, `Enter`, `S`, `D`, `R`).
- **Silent by Default**: Synthesized Web Audio effects (key clicks, floppy drive stepper motor seeks, scanline chirps, recovery chime) remain muted until the visitor presses `SND: OFF`.

## Implemented Side Quests

1. **It knows the way back**: Levenshtein + token route matcher suggests closest real `200 OK` routes (`/`, `/archive`, `/manual`) for mistyped paths (e.g., `/archve`, `/docs`, `/about`).
2. **The guestbook of the lost**: `RECOVERY.LOG` lets visitors leave persistent NVRAM notes in `localStorage`.
3. **Sound, with a mute**: Zero-dependency Web Audio synthesizer (`SND: OFF` by default).
4. **Works offline**: Network-first Service Worker (`/sw.js`) caches recovery assets for offline visits while never masking real online HTTP `404` responses.
5. **A secret for the curious**: Clicking any damaged red sector 3 times, typing `repair` / `secret`, or entering the Konami code (`↑↑↓↓←→←→BA`) unlocks the playable `TRACK_88` 1-bit Sector Patch mini-game (with an accessible `Auto-Patch` fallback).
6. **Lost in three languages**: Instant `EN` / `HI` / `ES` hardware toggle.

## Project Structure

- `404.html` — Custom HTTP 404 recovery workstation (uses root-relative `/styles.css`, `/app.js`, `/favicon.ico`, `/favicon.svg`)
- `index.html` — Real `200 OK` Volume A root directory (`/`) with 404 route probe
- `archive/index.html` — Real `200 OK` surviving archive (`/archive`)
- `manual/index.html` — Real `200 OK` operator manual & credits (`/manual`)
- `styles.css` & `app.js` — Shared tokenized styles and workstation logic
- `sw.js` & `manifest.webmanifest` — Offline fallback without intercepting online 404s
- `server.mjs` — Zero-dependency Node server returning real HTTP `404` on arbitrary missing routes
- `vercel.json`, `netlify.toml`, `_redirects` — Host routing configurations preserving real `404` status
- `scripts/verify-404.mjs` — Automated HTTP `200` / `404` containment verification script

## Run & Verify Locally

Requires Node.js `>= 18` (zero `npm install` dependencies required):

```bash
# Start local server on http://127.0.0.1:4040
npm start

# Run automated 12-route HTTP 200 / 404 containment test
npm run verify
```

Verify HTTP status codes with `curl`:

```bash
curl -I http://127.0.0.1:4040/
# Expect: HTTP/1.1 200 OK

curl -I http://127.0.0.1:4040/this-does-not-exist
# Expect: HTTP/1.1 404 Not Found

curl -I http://127.0.0.1:4040/deep/nested/missing/route
# Expect: HTTP/1.1 404 Not Found
```

## Deploying with Real HTTP 404

- **Vercel**: Uses `vercel.json` (`"cleanUrls": true` without SPA rewrites) so missing shallow and nested routes serve `/404.html` with `404`.
- **Netlify**: Uses `netlify.toml` (`[[redirects]] from = "/*" to = "/404.html" status = 404`).
- **Cloudflare Pages / GitHub Pages (root/custom domain)**: Automatically serves root `/404.html` with HTTP `404` when no SPA fallback rewrite is present.

## Asset Credits & AI Disclosure

- **Assets**: 100% original HTML, CSS, JavaScript, Web Audio synthesis, and inline SVG / `.ico` icons created during the sprint. No third-party packages, fonts, or audio clips.
- **AI Disclosure**: Built with AI coding assistance (Gemini / Antigravity) for architecture planning, HTTP 404 host routing verification, accessibility hardening, and interactive feature refinement.
