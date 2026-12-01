# Campus Copilot — concept microsite

**The tutor that knows when to step back.** An optional companion site for Austin Xu and Aidan Shu's
Ready. Set. Lead. 2026 Technology Division presentation (December 2, 2026).

This is a **student proposal with a simulated prototype**. It is not a live school service, not a real
AI tutor, and not endorsed by any school, SJNY, vendor or cited organization. The demo runs on fixed,
local content: no LLM/API calls, backend, analytics, cookies or tracking.

## Local preview

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/ at http://localhost:4173
```

Content lives in `src/App.tsx` (page sections), `src/components/LoopDemo.tsx` (the LEARN demo:
Lead, Explain, Attempt, Review, Nail), `src/components/Learn.tsx` (the pinned LEARN section) and `src/sources.ts` (citations — every statistic on the page links to one of these).

## Deploy to GitHub Pages

1. Push this repo to GitHub with `main` as the default branch.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds and publishes `dist/`.

Until a custom domain is attached, the site is served at `https://<user>.github.io/<repo>/`; the
workflow sets Vite's base path to `/<repo>/` automatically.

## Custom domain: campuscopilot.live

`public/CNAME` contains `campuscopilot.live`, so the workflow builds with base path `/` and GitHub
Pages serves the site at the domain root.

1. In the repo: **Settings → Pages → Custom domain** → `campuscopilot.live` → Save.
2. At the registrar's DNS settings for `campuscopilot.live`:

   | Type  | Host / Name | Value                 |
   |-------|-------------|-----------------------|
   | A     | `@`         | `185.199.108.153`     |
   | A     | `@`         | `185.199.109.153`     |
   | A     | `@`         | `185.199.110.153`     |
   | A     | `@`         | `185.199.111.153`     |
   | AAAA  | `@`         | `2606:50c0:8000::153` |
   | AAAA  | `@`         | `2606:50c0:8001::153` |
   | AAAA  | `@`         | `2606:50c0:8002::153` |
   | AAAA  | `@`         | `2606:50c0:8003::153` |
   | CNAME | `www`       | `austnn-xu.github.io` |

   Remove any existing parking-page `A`, `ALIAS` or `CNAME` records on `@` first.
3. Once DNS resolves and GitHub issues the certificate (minutes to a few hours), tick **Enforce HTTPS**.

## Print / paper fallback

`print/` holds a paper walkthrough PDF and JPEG screenshots. Printing the page also works: the
interactive demo prints as a numbered walkthrough. To regenerate (requires Playwright + Chromium):

```bash
npm run build && npx vite preview --port 4173 &
npm run print-fallback
```

## Licenses

Fonts are self-hosted via Fontsource under the SIL Open Font License: Fraunces, Inter, JetBrains Mono.
All illustrations are custom SVG/CSS in this repo.
