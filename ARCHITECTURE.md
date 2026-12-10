# OnePass Architecture & Decision Records

## ADR-001: Native ES Modules over Single IIFE
- **Context:** `script.js` grew to 334 lines handling 9 unrelated UI concerns (tabs, modals, PWA, queue, scanner, review actions).
- **Decision:** Split `script.js` into `js/main.js` and focused `js/modules/*.js` files loaded via `<script type="module">`.
- **Consequences:** Clearer ownership per feature and easier maintenance with zero bundler; requires serving over `http://` locally rather than `file://`.

## ADR-002: Native `<dialog>` + `showModal()` over `div` Modals
- **Context:** Custom `<div class="modal-backdrop" role="dialog" hidden>` lacked a keyboard focus trap, allowing Tab to escape behind the backdrop.
- **Decision:** Migrate `appeal-modal` and `receipt-modal` to native `<dialog>` using `showModal()`, with a `hidden` fallback for legacy environments.
- **Consequences:** Native top-layer rendering, built-in focus trapping, and Escape key handling with minimal JS.

## ADR-003: Standardized Shared Header/Footer Markup over JS Includes
- **Context:** Header and footer are repeated across 5 HTML pages.
- **Decision:** Keep static HTML in each page marked with `<!-- SHARED:HEADER -->` and `<!-- SHARED:FOOTER -->`, verified by `scripts/check-shared-markup.mjs`.
- **Consequences:** Zero layout shift, works without JS, and avoids runtime fetch latency on GitHub Pages.

## ADR-004: No Build Step / Zero Runtime Dependencies
- **Context:** Project is an academic GEC 003 prototype hosted on GitHub Pages.
- **Decision:** Author raw HTML5, layered CSS3 (`@layer`), and native ES modules with `.nojekyll` at the repo root.
- **Consequences:** Instant deployment from `main`/`gh-pages` with zero supply-chain or build-tooling overhead.

## ADR-005: Toggleable Demo Annotations Layer
- **Context:** Presenters need both the academic `[WIREFRAME]` / `[METRIC]` / `[TABLE]` callouts and a clean prototype view.
- **Decision:** Add `#annotations-toggle` persisted in `localStorage` (`data-annotations="on|off"` on `<html>`), defaulting to `on`.
- **Consequences:** One codebase serves both wireframe critique and stakeholder prototype walkthroughs.
