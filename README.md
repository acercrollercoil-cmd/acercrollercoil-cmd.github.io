# OnePass — SKSU Isulan Campus (Static Prototype)

A zero-dependency, static HTML5 + CSS3 + vanilla ES module + PWA prototype for **GEC 003 (Science, Technology, and Society) — Community Tech Challenge** at **Sultan Kudarat State University – Isulan Campus**.

> **Scope & Constraints:** No backend, no database, no real authentication, no API calls, and no build step. Hosted directly on GitHub Pages.

## Running Locally

Because OnePass uses native ES modules (`<script type="module" src="./js/main.js">`) and a Service Worker (`./sw.js`), browsers require an HTTP server (ES modules do not load over `file://`):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Architecture Map

| File / Folder | Responsibility |
| --- | --- |
| `index.html` | Landing gate with campus seal, Demo Mode badge, primary CTA, and PWA install trigger |
| `overview.html` | Project summary, 3 core modules, stakeholder cards, hardware reuse, RA 10173 safeguards |
| `student.html` | Tabbed student portal (Enrollment Queue, Printable QR Pass, Events, Organization Clearance) + `<dialog>` modals |
| `registrar.html` | Registrar metrics, asynchronous document review inbox, live lobby queue caller, throughput bars, audit log |
| `organization.html` | Event setup, USB HID QR attendance terminal with offline toggle, excuse queue, fine ledger + receipt `<dialog>` |
| `styleguide.html` | Interactive showcase of design tokens, buttons, badges, and native `<dialog>` |
| `offline.html` | Offline fallback page served by the Service Worker for uncached navigations |
| `styles.css` | Layered CSS (`@layer tokens, base, layout, components, pages, utilities, print`) with WCAG 2.2 AA focus rings and `prefers-reduced-motion` |
| `js/main.js` | ES module bootstrapper |
| `js/modules/*.js` | Modular demo behaviors (`annotations`, `role-switcher`, `tabs`, `modal`, `toast`, `attendance-terminal`, `queue`, `review-actions`, `pwa`, `utils`) |
| `sw.js` | Service Worker (`onepass-prototype-v6`) — stale-while-revalidate for HTML, cache-first for static assets |
| `manifest.webmanifest` | PWA manifest with 192px, 512px, maskable 512px icons, and role shortcuts |
| `scripts/check-shared-markup.mjs` | Dev-only parity check for shared header/footer markup and `APP_SHELL` completeness |

## Demo Annotations Toggle

The header includes an **Annotations: ON / OFF** toggle (`#annotations-toggle`, persisted in `localStorage` under `onepass-demo-annotations`):
- **ON (default):** Displays `[WIREFRAME]`, `[METRIC]`, and `[TABLE]` labels and dashed wireframe borders for GEC 003 academic presentation.
- **OFF:** Hides annotation labels and switches dashed wireframe containers to solid borders for a clean, high-fidelity prototype view.

## RA 10173 Privacy & Digital Inclusivity Narrative

- **Zero-Exclusion Policy:** Printable QR passes (`window.print()`) and assisted campus kiosks support students without smartphones or mobile data.
- **RA 10173 Data Minimization & RBAC:** Organization officers and treasurers only view records scoped to their own organization; excuse appeals and human review occur before fine lock.

## v2 Prototype Upgrade Highlights

- Refactored monolithic `styles.css` into `@layer` blocks with modular spacing/type/semantic color tokens, dual-ring `:focus-visible` (WCAG 2.2 AA), and `prefers-reduced-motion`.
- Refactored monolithic `script.js` IIFE into 10 ES modules under `js/modules/`.
- Migrated modals to native `<dialog>` + `showModal()` for built-in focus trapping and Escape/backdrop dismissal.
- Restored mobile role-switcher access below `640px`.
- Optimized `onepass-logo.png` (1.29 MB → 367 KB PNG / 60 KB WebP), added WebP `<picture>` fallbacks, generated `icon-512-maskable.png`, and added `offline.html` + stale-while-revalidate caching in `sw.js`.
