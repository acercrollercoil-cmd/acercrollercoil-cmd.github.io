/**
 * Accessible ARIA tabs scoped per [data-tabs] container.
 */
export function initTabs() {
  const containers = document.querySelectorAll("[data-tabs]");
  containers.forEach((container) => {
    const tabButtons = Array.from(container.querySelectorAll('[role="tab"]'));
    const tabPanels = Array.from(container.querySelectorAll('[role="tabpanel"]'));
    if (tabButtons.length === 0) return;

    function activateTab(button) {
      const targetId = button.getAttribute("aria-controls");
      tabButtons.forEach((btn) => {
        const selected = btn === button;
        btn.setAttribute("aria-selected", String(selected));
        btn.tabIndex = selected ? 0 : -1;
      });
      tabPanels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    }

    tabButtons.forEach((btn, index) => {
      btn.addEventListener("click", () => activateTab(btn));
      btn.addEventListener("keydown", (e) => {
        let nextIndex = null;
        if (e.key === "ArrowRight") {
          nextIndex = (index + 1) % tabButtons.length;
        } else if (e.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        } else if (e.key === "Home") {
          nextIndex = 0;
        } else if (e.key === "End") {
          nextIndex = tabButtons.length - 1;
        }
        if (nextIndex !== null) {
          e.preventDefault();
          const next = tabButtons[nextIndex];
          next.focus();
          activateTab(next);
        }
      });
    });
  });
}
