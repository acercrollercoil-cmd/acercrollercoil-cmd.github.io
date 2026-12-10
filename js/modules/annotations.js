const STORAGE_KEY = "onepass-demo-annotations";

/**
 * Toggleable "Demo Annotations" layer ([WIREFRAME], [METRIC], [TABLE]).
 * Defaults to ON to preserve the GEC 003 academic wireframe presentation.
 */
export function initAnnotations() {
  let saved = "on";
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "off" || stored === "on") {
      saved = stored;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  applyState(saved);

  const toggleBtn = document.getElementById("annotations-toggle");
  if (!toggleBtn) return;

  updateButton(toggleBtn, saved);

  toggleBtn.addEventListener("click", () => {
    const current = document.documentElement.dataset.annotations === "off" ? "off" : "on";
    const next = current === "on" ? "off" : "on";
    applyState(next);
    updateButton(toggleBtn, next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  });
}

function applyState(state) {
  document.documentElement.dataset.annotations = state;
}

function updateButton(btn, state) {
  const isOn = state === "on";
  btn.setAttribute("aria-pressed", String(isOn));
  btn.textContent = isOn ? "Annotations: ON" : "Annotations: OFF";
}
