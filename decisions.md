# Architecture Decision Records — CIN & LLPIN Checker

## ADR-001: Client-Side TypeScript Parser (No Backend or Auth)
- **Date:** December 30, 2026
- **Status:** Accepted
- **Context:** The tool validates Indian CIN/LLPIN syntax and decodes embedded attributes for CAs, lawyers, and founders without requiring live MCA21 registry access.
- **Decision:** Implement all parsing, normalization, and lookup tables as pure client-side TypeScript modules with no backend, database, API calls, or authentication.
- **Trade-offs:**
  - *Pros:* Zero hosting/API cost, instant response, full user privacy (no identifiers leave the browser), simple static deployment.
  - *Cons:* Cannot verify live MCA21 filing status, legal entity name, or strike-off status. Clear UI disclaimers mitigate this expectation.

## ADR-002: React + Vite + TypeScript + Tailwind v4 + Vitest Stack
- **Date:** December 30, 2026
- **Status:** Accepted
- **Context:** Needed a fast, lightweight, strictly typed SPA with minimal tooling overhead and reliable unit testing for domain logic.
- **Decision:** Use React 19, Vite 6, TypeScript 5.8 (`strict: true`), Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `motion`, and Vitest 3.
- **Trade-offs:**
  - *Pros:* Fast dev/build cycle, clean utility-first styling, zero-config Vitest integration with Vite, strong compile-time guarantees.
  - *Cons:* Pure SPA bundle (no SSR), which is appropriate for an interactive client-side utility.

## ADR-003: Discriminated Union Return Types with Segment-Level Errors
- **Date:** December 30, 2026
- **Status:** Accepted
- **Context:** Callers need to render three distinct states (valid CIN, valid LLPIN, invalid input) with exact segment-level pinpointing when multiple CIN segments fail simultaneously.
- **Decision:** Return a strict discriminated union (`ValidCinResult | ValidLlpinResult | InvalidResult`) from `parseIdentifier()`, where `InvalidResult` classifies `kind` (`empty`, `too_long`, `too_short`, `cin_segment_error`, `llpin_format_error`, `unrecognized_format`) and reports **all** failing segments in `errors[]` alongside `segments[]`.
- **Trade-offs:**
  - *Pros:* Exhaustive TypeScript narrowing in UI components, clean multi-error rendering, straightforward unit testing.
  - *Cons:* Slightly more explicit type definitions upfront, outweighed by maintainability and zero invalid UI states.

## ADR-004: Explicit Submit Validation & Enterprise-Trust Light UI
- **Date:** December 30, 2026
- **Status:** Accepted
- **Context:** Primary users are CAs, lawyers, and business owners pasting identifiers from PDFs, emails, and MCA filings. Mid-keystroke error banners feel noisy and distracting.
- **Decision:** Run validation explicitly on **Check Code** button click, **Enter**, sample chip click, or Recent Check click. Keep a live trimmed/raw character counter active while typing and clear stale results on edit. Use a calm, light enterprise-trust aesthetic (`#FAFAFA` / `#FFFFFF`, neutral slate borders, monospace for codes only, restrained indigo accent, compact emerald/rose/amber status badges).
- **Trade-offs:**
  - *Pros:* Zero visual noise while typing, calm empty state, high readability and professional trust on desktop and 375px mobile viewports.
  - *Cons:* Requires one deliberate action (click/Enter) to validate after manual typing, mitigated by one-click sample chips and instant re-check on Recent items.
