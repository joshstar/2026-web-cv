const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const isEnglish = root.lang === 'en';

function updateThemeIcon() {
  const isDark = root.dataset.theme === 'dark';
  themeToggle.innerHTML = `<i class="fa-solid ${isDark ? 'fa-sun' : 'fa-moon'}" aria-hidden="true"></i>`;
  themeToggle.setAttribute('aria-label', isEnglish
    ? (isDark ? 'Switch to light theme' : 'Switch to dark theme')
    : (isDark ? '切換淺色主題' : '切換深色主題'));
}

try {
  if (localStorage.getItem('josh-theme') === 'dark') {
    root.dataset.theme = 'dark';
  }
} catch (error) {
  console.warn('Theme preference could not be read from browser storage.', error);
}

updateThemeIcon();
themeToggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('josh-theme', root.dataset.theme);
  } catch (error) {
    console.warn('Theme preference could not be saved to browser storage.', error);
  }
  updateThemeIcon();
});
