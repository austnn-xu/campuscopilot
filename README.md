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

Content lives in `src/App.tsx` (page sections), `src/components/LoopDemo.tsx` (the Nudge → Try →
Transfer demo) and `src/sources.ts` (citations — every statistic on the page links to one of these).

## Deploy to GitHub Pages

1. Push this repo to GitHub with `main` as the default branch.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds and publishes `dist/`.

Until a custom domain is attached, the site is served at `https://<user>.github.io/<repo>/`; the
workflow sets Vite's base path to `/<repo>/` automatically.

## Custom domain (once you have the exact hostname)

1. Create `public/CNAME` containing only the hostname, e.g. `campuscopilot.org` (no `https://`).
   The workflow then builds with base path `/`.
2. In **Settings → Pages → Custom domain**, enter the same hostname and save.
3. At your DNS provider:
   - **Apex domain** (`campuscopilot.org`): four `A` records to `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153` (optionally `AAAA` to `2606:50c0:8000::153` … `8003::153`).
   - **Subdomain** (`www.campuscopilot.org`): one `CNAME` record pointing to `<user>.github.io`.
4. After DNS resolves and the certificate is issued, tick **Enforce HTTPS**.

## QR code (only for the live URL)

The QR script refuses to run without a real, reachable `https://` URL — it will not encode localhost,
an empty value or a placeholder.

1. Set `publicUrl` in `site.config.json` to the exact live URL (or pass `SITE_URL=...`).
2. `npm run qr` → writes `qr/campus-copilot-qr.svg` and `qr/campus-copilot-qr.png` (1800 px).
3. Scan-test from board distance before printing. Keep it in a small, low-priority “Explore the
   prototype” corner: the board and pitch must work without it. The event bans electronic devices
   during the presentation, so **confirm with the organizer** whether judges may scan it.

## Print / paper fallback

`print/` holds a paper walkthrough PDF and static screenshots. Printing the page also works: the
interactive demo prints as a numbered walkthrough. To regenerate (requires Playwright + Chromium):

```bash
npm run build && npx vite preview --port 4173 &
npm run print-fallback
```

## Licenses

Fonts are self-hosted via Fontsource under the SIL Open Font License: Fraunces, Inter, JetBrains Mono.
All illustrations are custom SVG/CSS in this repo.
