import { showToast } from "./toast.js";

export function initQueueCaller() {
  const callNextBtn = document.getElementById("call-next-btn");
  const liveQueueBody = document.getElementById("live-queue-body");
  if (!callNextBtn || !liveQueueBody) return;

  callNextBtn.addEventListener("click", () => {
    const waitingRow = liveQueueBody.querySelector('[data-queue-state="waiting"]');
    const servingRow = liveQueueBody.querySelector('[data-queue-state="serving"]');
    if (servingRow) {
      servingRow.setAttribute("data-queue-state", "done");
      const badge = servingRow.querySelector(".badge");
      if (badge) {
        badge.className = "badge";
        badge.textContent = "Served";
      }
    }
    if (waitingRow) {
      waitingRow.setAttribute("data-queue-state", "serving");
      const badge = waitingRow.querySelector(".badge");
      if (badge) {
        badge.className = "badge badge--ok";
        badge.textContent = "Now Serving";
      }
      showToast("Called next student in queue.");
    } else {
      showToast("Demo: No more waiting tickets in sample queue.");
    }
  });
}
