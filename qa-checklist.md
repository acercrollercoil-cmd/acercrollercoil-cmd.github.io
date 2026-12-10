# OnePass QA & Verification Checklist

## 1. Automated Parity & Asset Checks
- [ ] Run `node scripts/check-shared-markup.mjs` — verifies header/footer parity and `sw.js` `APP_SHELL` completeness.
- [ ] Confirm `.nojekyll` exists at repo root.
- [ ] Confirm zero external CDN requests or runtime npm dependencies.

## 2. Responsive & Viewport Matrix
- [ ] **Mobile (320px / 375px):** No horizontal overflow; role switcher is visible and usable in header; tables render in card-table layout; tabs render in 2×2 grid on `student.html`.
- [ ] **Tablet (768px):** 2-column and 3-column grids align cleanly.
- [ ] **Desktop (1280px):** 4-column metric/stakeholder grids align cleanly; max-width container centered.

## 3. Interactive Demo Flows (Click-Path Audit)
- [ ] **Landing (`index.html`):** Click "Enter Prototype" → navigates to `overview.html`.
- [ ] **Annotations Toggle:** Click "Annotations: ON" → switches to "OFF", hides `.wire-label` tags, persists across page reload.
- [ ] **Role Switcher:** Switch between Overview, Student, Registrar, Organization on both desktop and mobile (`375px`).
- [ ] **Student Portal (`student.html`):**
  - [ ] Arrow-key roving (`ArrowLeft`, `ArrowRight`, `Home`, `End`) switches tabs.
  - [ ] Tab 1 & Tab 2 `Print Ticket` / `Print QR Pass` triggers `window.print()`.
  - [ ] Tab 4 `View Receipt` opens `<dialog id="receipt-modal">` with dynamic `data-org` / `data-student` / `data-amount` / `data-ref`.
  - [ ] Tab 4 `Submit Excuse Appeal` opens `<dialog id="appeal-modal">`; submitting closes dialog and shows toast.
- [ ] **Registrar (`registrar.html`):**
  - [ ] `Approve` / `Return with Notes` updates row status badge and shows toast.
  - [ ] `Call Next Student` transitions `serving` → `Served` and `waiting` → `Now Serving`.
- [ ] **Organization (`organization.html`):**
  - [ ] `Simulate Offline` toggles badge to `Offline Mode (Local Cache Active)` and shows toast.
  - [ ] `Simulate Scan` prepends row to `#scan-log-body` (`Cached Offline` when offline, `Recorded` when online).
  - [ ] `Confirm Settlement` updates status to `Cleared / Paid` and disables button to `Settled`.
  - [ ] `Issue Digital Receipt` opens `<dialog id="receipt-modal">` with row data.

## 4. Accessibility (WCAG 2.2 AA) & Print & Offline
- [ ] **Keyboard-only:** Skip link works; dual-ring `:focus-visible` is clearly visible on all buttons, links, inputs, tabs, and selects.
- [ ] **Dialogs:** `<dialog>` traps focus; Escape and backdrop click close it and return focus to trigger.
- [ ] **Reduced Motion:** `prefers-reduced-motion: reduce` disables transitions.
- [ ] **Print:** Header, footer, tabs, buttons, toast, and `.wire-label` are hidden in print preview.
- [ ] **Offline / PWA:** Service worker caches `APP_SHELL`; uncached navigation serves `offline.html`; `manifest.webmanifest` includes 192, 512, and 512 maskable icons.
