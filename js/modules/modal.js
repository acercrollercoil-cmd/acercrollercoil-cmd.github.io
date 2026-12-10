import { hideToast, showToast } from "./toast.js";

/**
 * Native <dialog> modal system with focus return, backdrop close, and
 * dynamic receipt population.
 */
export function initModals() {
  let lastFocusedEl = null;

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    hideToast();
    lastFocusedEl = document.activeElement;

    if (typeof modal.showModal === "function") {
      if (!modal.open) {
        modal.showModal();
      }
    } else {
      modal.hidden = false;
    }

    const focusTarget = modal.querySelector("button, input, select, textarea");
    if (focusTarget) focusTarget.focus();
  }

  function closeModal(modal) {
    if (!modal) return;
    if (typeof modal.close === "function" && modal.open) {
      modal.close();
    } else {
      modal.hidden = true;
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const modalId = trigger.getAttribute("data-open-modal");
      if (modalId === "receipt-modal") {
        const orgEl = document.getElementById("receipt-org");
        const studentEl = document.getElementById("receipt-student");
        const amountEl = document.getElementById("receipt-amount");
        const refEl = document.getElementById("receipt-ref");
        if (orgEl && trigger.dataset.org) orgEl.textContent = trigger.dataset.org;
        if (studentEl && trigger.dataset.student) studentEl.textContent = trigger.dataset.student;
        if (amountEl && trigger.dataset.amount) amountEl.textContent = trigger.dataset.amount;
        if (refEl && trigger.dataset.ref) refEl.textContent = trigger.dataset.ref;
      }
      openModal(modalId);
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeModal(btn.closest("dialog, .modal-dialog"));
    });
  });

  document.querySelectorAll("dialog.modal-dialog").forEach((dialog) => {
    // Backdrop click closes native <dialog>
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) {
        closeModal(dialog);
      }
    });

    // Return focus when closed via native Escape key
    dialog.addEventListener("close", () => {
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
        lastFocusedEl = null;
      }
    });
  });

  const appealForm = document.getElementById("appeal-form");
  if (appealForm) {
    appealForm.addEventListener("submit", (e) => {
      e.preventDefault();
      closeModal(appealForm.closest("dialog, .modal-dialog"));
      appealForm.reset();
      showToast("Demo: Excuse appeal queued for organization review.");
    });
  }
}
