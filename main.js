document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const menuBtn = document.getElementById('menuBtn');
  const tabs = document.getElementById('tabs');
  if (menuBtn && tabs) {
    menuBtn.addEventListener('click', () => {
      const open = tabs.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
    });
    tabs.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      tabs.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }));
  }

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
