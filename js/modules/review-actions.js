import { showToast } from "./toast.js";

export function initReviewActions() {
  document.querySelectorAll("[data-review-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-review-action");
      const row = btn.closest("tr");
      const statusCell = row ? row.querySelector("[data-row-status]") : null;
      if (statusCell) {
        if (action === "approve") {
          statusCell.innerHTML = '<span class="badge badge--ok">Approved</span>';
        } else {
          statusCell.innerHTML = '<span class="badge badge--danger">Returned</span>';
        }
      }
      showToast(`Demo: Item marked as ${action === "approve" ? "Approved" : "Returned with Notes"}.`);
    });
  });
}
