# Project Memory — CIN & LLPIN Checker

## Overview

Client-side **CIN & LLPIN Checker** web app styled as a production tool for `filesure.in`, tailored to **Chartered Accountants, lawyers, and business owners**. Parses, normalizes, and validates Indian 21-character Corporate Identity Numbers (CIN) and 7–8 character LLPINs directly in the browser—no backend, auth, or database.

## Stack Summary

- **Framework:** React 19 + Vite 6 + TypeScript 5.8 (`strict: true`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** `lucide-react`
- **Motion:** `motion` (`motion/react`)
- **Tests:** Vitest 3 (`20` passing unit tests in `src/lib/cinParser.test.ts`)

## Folder Map

```text
cin-checker/
├── index.html                     # Fonts (Inter, JetBrains Mono) & page title
├── package.json                   # Scripts: dev, build, preview, test, test:watch
├── tsconfig.json                  # Strict TS config (noEmit, bundler resolution)
├── vite.config.ts                 # Vite + React + Tailwind v4 plugin
├── agents.md                      # Coding standards, guardrails, and working roles
├── memories.md                    # This file (project context & gotchas)
├── decisions.md                   # Architecture Decision Records (ADRs)
├── workflows.md                   # Dev, test, build, QA, and deploy runbooks
├── references/
│   └── cin-llpin-spec.md          # CIN/LLPIN segment spec & lookup reference
└── src/
    ├── types/
    │   └── identifier.ts          # Discriminated unions & segment error types
    ├── lib/
    │   ├── cinData.ts             # State/UT, company type, NIC division & sample maps
    │   ├── cinParser.ts           # Pure normalization, parsing & validation engine
    │   └── cinParser.test.ts      # Vitest suite (20 tests)
    ├── components/
    │   ├── IdentifierInput.tsx    # Input bar, clear/check buttons, live counter, sample chips
    │   ├── ResultCard.tsx         # Interactive segment strip, decoded cards, copy button
    │   └── ErrorBreakdown.tsx     # Empty prompt, long-input preview & failing segment list
    ├── App.tsx                    # Responsive shell, Recent Checks (localStorage), footer
    ├── index.css                  # Tailwind v4 import, font tokens & overflow-x clip
    └── main.tsx                   # React entry point
```

## Current State

- All core features, segment-level error pinpointing, 2-digit NIC division decoding, approximate company age calculation, interactive segment strip, and `localStorage` **Recent Checks** (key: `filesure_cin_recent_checks_v1`, max 5 valid items) are implemented.
- Latest verification: `npx vitest run` (**20/20 passed**) and `npm run build` (**passed, zero TS errors**).

## Known Gotchas

- **Syntax validation only:** Confirms identifier structure and decoded attributes locally—it does **not** query live MCA21 filing status, active/struck-off state, or company name.
- **`normalized.length` vs. `rawLength`:** Always validate length against `normalized.length` (after `trim().toUpperCase()`). Pasting a valid 21-char CIN with extra leading/trailing spaces must pass cleanly; on `too_long` errors and the live counter, display both counts when they differ.
- **LLPIN separators:** Accepts `AAA-1234`, `AAA1234`, spaces around the hyphen (`AAA - 1234`), and pasted en/em-dashes (`–`, `—`), normalizing all of them to `XXX-XXXX`.
- **Legacy & alternate state codes:** Both primary and legacy/alternate MCA codes are intentionally accepted (`TG`/`TS` Telangana, `CG`/`CT` Chhattisgarh, `OD`/`OR` Odisha, `UT`/`UR` Uttarakhand, plus pre-merger `DN`/`DD` and `LA` Ladakh) so older filings validate accurately.
- **Incorporation year lower bound:** `MIN_INCORPORATION_YEAR = 1850`, corresponding to India's first Joint Stock Companies Act (Act XLIII of 1850).
- **NIC 2-digit mapping:** Only the first 2 digits of the 5-digit NIC code are mapped to a sector name (`NIC_DIVISION_MAP` covering common NIC 2004/2008 divisions); unmapped divisions fall back gracefully to `Division XX`.

## References

- [CIN & LLPIN Format Specification](references/cin-llpin-spec.md)
