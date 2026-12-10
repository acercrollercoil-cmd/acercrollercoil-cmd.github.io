export function initRoleSwitcher() {
  const roleSelect = document.getElementById("role-switcher");
  if (!roleSelect) return;

  roleSelect.addEventListener("change", (event) => {
    const target = event.target.value;
    if (target) {
      window.location.href = target;
    }
  });
}
