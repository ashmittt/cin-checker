# Workflows — CIN & LLPIN Checker

Short operational runbooks for local development, testing, QA, and deployment.

## 1. Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

## 2. Unit Tests (Vitest)

Run the full parser suite once:

```bash
npx vitest run
```

Run in watch mode during domain edits:

```bash
npm run test:watch
```

All tests live in `src/lib/cinParser.test.ts` and cover valid CIN/LLPIN parsing, whitespace/case normalization, LLPIN separators/dashes, legacy state codes, official company types, NIC 2-digit divisions, company age math, empty input, single/multi-segment errors, and 60+/200+ character inputs.

## 3. Type-Check & Production Build

```bash
npm run build
```

This runs `tsc --noEmit && vite build` and outputs static assets to `dist/`. Preview the production bundle locally with:

```bash
npm run preview
```

## 4. Manual 375px Mobile & Edge-Case QA Checklist

Before shipping changes, check the app at both desktop width and **375px** mobile width:

- **Empty submit:** Shows calm neutral prompt (not an aggressive red error).
- **Sample chips:** Click all 4 chips (`Valid Listed CIN`, `Valid Unlisted CIN`, `Valid LLPIN`, `Wrong State Code`).
- **Interactive segments:** Hover/tap/focus CIN segments and verify the matching detail card highlights.
- **Whitespace & casing:** Paste `  u72900ka2015ptc082345  ` and `  aaa – 1234  ` — both must normalize and validate cleanly.
- **Long input (200+ chars):** Paste a 200+ char string and confirm trimmed vs. raw char counts, scrollable `break-all` preview, and **zero horizontal page overflow** (`document.documentElement.scrollWidth <= document.documentElement.clientWidth`).
- **Copy & Recent Checks:** Click **Copy Code** (verifies `"Copied"` feedback), verify Recent Checks persists across reload (max 5 items), and test **Clear**.

## 5. Deployment (Static Hosting)

Because the app is 100% client-side static files:

- **Vercel:** Connect the repo with Framework Preset `Vite`, Build Command `npm run build`, Output Directory `dist`.
- **Cloudflare Pages:** Connect the repo with Build Command `npm run build`, Build Output Directory `dist`.
- No environment variables or backend secrets are required.
