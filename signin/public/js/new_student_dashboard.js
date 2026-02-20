const toggleBtn = document.getElementById('toggle-btn');
const sidebar = document.getElementById('sidebar');

if (toggleBtn && sidebar) {
  toggleBtn.addEventListener('click', () => {
    // Mobile: .active shows sidebar; Desktop you may want .collapsed
    sidebar.classList.toggle('active');
    // Also toggle 'collapsed' if you want a compact sidebar on desktop:
    // sidebar.classList.toggle('collapsed');
  });
}
