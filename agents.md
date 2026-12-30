# Agent Guidelines — CIN & LLPIN Checker

Lightweight coding, quality, and ownership rules for working on `cin-checker` (`filesure.in`).

## Architecture & Coding Standards

- **Strict domain isolation:** Keep all normalization, parsing, validation, and lookup maps strictly inside `src/types/` and `src/lib/`. React components must never implement regexes or validation logic directly.
- **Pure domain functions:** `parseIdentifier(raw, referenceYear)` and `normalizeInput(raw)` must remain side-effect free and deterministic (accept `referenceYear` as an optional parameter for repeatable tests).
- **Discriminated unions:** Model parser output with strict TypeScript discriminated unions (`valid_cin` | `valid_llpin` | `invalid`) in `src/types/identifier.ts`. Avoid loose optional bags or `any`.
- **Client-side only:** Do not introduce backends, databases, authentication, or external API calls unless explicitly requested.
- **Typography & styling:** Use Tailwind CSS v4 utilities with the light enterprise-trust palette (`#FAFAFA` / `#FFFFFF`, neutral slate borders, restrained indigo accent, emerald for valid badge, rose/amber for errors and length warnings). Reserve monospace (`JetBrains Mono`) strictly for identifier inputs and segmented code displays.

## Quality Guardrails

- **Accessibility (WCAG 2.1 AA):**
  - Use semantic HTML (`<header>`, `<main>`, `<footer>`, `<form>`, `<button type="button">`, `<section aria-live="polite">`).
  - Maintain full keyboard navigation, visible `focus-visible` outlines, and explicit `aria-label` / `aria-pressed` attributes on icon-only and interactive segment controls.
  - Respect `prefers-reduced-motion` when adjusting or adding `motion/react` animations.
- **Safe input handling:**
  - Never use `dangerouslySetInnerHTML`, `innerHTML`, or dynamic code execution.
  - Always normalize via `trim().toUpperCase()` and compare length against `normalized.length` (while reporting `rawLength` alongside it when they differ).
  - Bound very long inputs (50–200+ chars) with `break-all` and scrollable preview containers so the page never overflows horizontally at **375px** width.
- **Storage safety:** Wrap all `localStorage` access (e.g., Recent Checks) in `try/catch` so private-browsing or restricted contexts never throw.
- **Verification before finishing:** Always run both `npx vitest run` and `npm run build` (`tsc --noEmit && vite build`) after making changes.

## Working Roles

### Domain / Architecture
- **Owns:** `src/types/`, `src/lib/` (`cinData.ts`, `cinParser.ts`, `cinParser.test.ts`), and `references/cin-llpin-spec.md`.
- **Focus:** Accurate MCA segment rules, State/UT & legacy codes, company type codes, 2-digit NIC division decoding, company age math, and deterministic Vitest coverage.

### UI / QA
- **Owns:** `src/components/` (`IdentifierInput.tsx`, `ResultCard.tsx`, `ErrorBreakdown.tsx`), `src/App.tsx`, and `src/index.css`.
- **Focus:** First-visit clarity, interactive segment inspection, Recent Checks UX, light authoritative design, accessibility, and zero horizontal overflow down to 375px.
