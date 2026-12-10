import { prefersReducedMotion } from "./utils.js";

const toastEl = document.getElementById("demo-toast");
let toastTimer = null;

export function hideToast() {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  toastEl.hidden = true;
}

export function showToast(message) {
  if (!toastEl || !message) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  const duration = prefersReducedMotion() ? 4000 : 2800;
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, duration);
}
