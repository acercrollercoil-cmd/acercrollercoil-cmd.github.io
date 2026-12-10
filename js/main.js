import { initAnnotations } from "./modules/annotations.js";
import { initRoleSwitcher } from "./modules/role-switcher.js";
import { initTabs } from "./modules/tabs.js";
import { initModals } from "./modules/modal.js";
import { initAttendanceTerminal } from "./modules/attendance-terminal.js";
import { initReviewActions } from "./modules/review-actions.js";
import { initQueueCaller } from "./modules/queue.js";
import { initPwa } from "./modules/pwa.js";
import { showToast } from "./modules/toast.js";

initAnnotations();
initRoleSwitcher();
initTabs();
initModals();
initAttendanceTerminal();
initReviewActions();
initQueueCaller();
initPwa();

document.querySelectorAll("[data-print]").forEach((btn) => {
  btn.addEventListener("click", () => {
    window.print();
  });
});

document.querySelectorAll("[data-demo-msg]").forEach((btn) => {
  btn.addEventListener("click", () => {
    showToast(btn.getAttribute("data-demo-msg"));
  });
});
