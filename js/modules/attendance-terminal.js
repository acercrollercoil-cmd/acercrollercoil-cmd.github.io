import { showToast } from "./toast.js";
import { escapeHtml } from "./utils.js";

const MOCK_STUDENTS = [
  "Ace Arorong (2024-01842)",
  "Juan Dela Cruz (2024-01105)",
  "Maria Santos (2024-01488)",
  "Rina Papasin (2024-01621)",
  "Vence Joshua Latigay (2024-01904)"
];

export function initAttendanceTerminal() {
  const offlineToggle = document.getElementById("offline-toggle");
  const offlineBadge = document.getElementById("offline-status-badge");
  let isOffline = false;

  if (offlineToggle && offlineBadge) {
    offlineToggle.addEventListener("click", () => {
      isOffline = !isOffline;
      if (isOffline) {
        offlineBadge.textContent = "Offline Mode (Local Cache Active)";
        offlineBadge.className = "badge badge--pending";
        offlineToggle.textContent = "Switch to Online";
      } else {
        offlineBadge.textContent = "Online (Synced)";
        offlineBadge.className = "badge badge--ok";
        offlineToggle.textContent = "Simulate Offline";
      }
      showToast(isOffline ? "Offline cache enabled for USB scans." : "Connection restored. Cached scans synced.");
    });
  }

  const simulateScanBtn = document.getElementById("simulate-scan-btn");
  const scannerInput = document.getElementById("qr-scanner-input");
  const scanLogBody = document.getElementById("scan-log-body");
  let scanIndex = 0;

  if (simulateScanBtn && scanLogBody) {
    simulateScanBtn.addEventListener("click", () => {
      const typed = scannerInput ? scannerInput.value.trim() : "";
      const studentLabel = typed || MOCK_STUDENTS[scanIndex % MOCK_STUDENTS.length];
      scanIndex += 1;

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const statusText = isOffline ? "Cached Offline" : "Recorded";
      const badgeClass = isOffline ? "badge badge--pending" : "badge badge--ok";

      const row = document.createElement("tr");
      row.innerHTML = `
        <td data-label="Student">${escapeHtml(studentLabel)}</td>
        <td data-label="Time In">${escapeHtml(timeStr)}</td>
        <td data-label="Time Out">—</td>
        <td data-label="Status"><span class="${badgeClass}">${statusText}</span></td>
      `;
      scanLogBody.prepend(row);
      if (scannerInput) scannerInput.value = "";
      showToast(`Scan logged for ${studentLabel}.`);
    });
  }

  document.querySelectorAll("[data-settle-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest("tr");
      if (!row) return;
      const statusCell = row.querySelector("[data-fine-status]");
      if (statusCell) {
        statusCell.innerHTML = '<span class="badge badge--ok">Cleared / Paid</span>';
      }
      btn.disabled = true;
      btn.textContent = "Settled";
      showToast("Demo: Fine marked as Cleared / Paid.");
    });
  });
}
