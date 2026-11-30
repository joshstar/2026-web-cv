const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const isEnglish = root.lang === 'en';

function initializeTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('josh-theme');
  } catch (error) {
    console.warn('Theme preference could not be read from browser storage.', error);
  }

  if (savedTheme === 'dark') {
    root.dataset.theme = 'dark';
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
}

function updateThemeIcon() {
  const iconClass = root.dataset.theme === 'dark' ? 'fa-sun' : 'fa-moon';
  themeToggle.innerHTML = `<i class="fa-solid ${iconClass}"></i>`;
}

function initializeNavigation() {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', isOpen);
    menuToggle.innerHTML = isOpen
      ? '<i class="fa-solid fa-xmark"></i>'
      : '<i class="fa-solid fa-bars"></i>';
  });

  navLinks.addEventListener('click', (event) => {
    if (event.target.tagName !== 'A') {
      return;
    }

    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  });

  const sections = document.querySelectorAll('main section[id]');
  const links = document.querySelectorAll('.nav-links a');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      links.forEach((link) => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${entry.target.id}`,
        );
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px' });

  sections.forEach((section) => observer.observe(section));
}

function initializeVisitorCounter() {
  const visitorToday = document.getElementById('visitorToday');
  const visitorTotal = document.getElementById('visitorTotal');
  const visitorCounterUrl = 'https://script.google.com/macros/s/AKfycbwZ6ralOPdCPcUDXS7SEgzdXpQch8Vv-8vvOOtZTj6BHMGdH5N9zUgfVJLSu3a_hSbYAA/exec';
  if (visitorCounterUrl === 'YOUR_GAS_WEB_APP_URL') {
    return;
  }

  visitorToday.textContent = isEnglish ? 'Loading…' : '載入中…';
  visitorTotal.textContent = isEnglish ? 'Loading…' : '載入中…';

  const callbackName = `visitorCounterCallback_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const script = document.createElement('script');
  const timeout = window.setTimeout(() => {
    clearRequest();
    showVisitorCounterStatus(isEnglish ? 'Timed out' : '讀取逾時');
  }, 10000);

  function clearRequest() {
    window.clearTimeout(timeout);
    script.remove();
    delete window[callbackName];
  }

  function showVisitorCounterStatus(status) {
    visitorToday.textContent = status;
    visitorTotal.textContent = status;
  }

  window[callbackName] = (result) => {
    clearRequest();
    if (
      !result
      || !result.ok
      || !Number.isFinite(Number(result.today))
      || !Number.isFinite(Number(result.total))
    ) {
      showVisitorCounterStatus(isEnglish ? 'Failed to load' : '讀取失敗');
      return;
    }

    const locale = isEnglish ? 'en-US' : 'zh-TW';
    visitorToday.textContent = Number(result.today).toLocaleString(locale);
    visitorTotal.textContent = Number(result.total).toLocaleString(locale);
  };
  script.onerror = () => {
    clearRequest();
    showVisitorCounterStatus(isEnglish ? 'Failed to load' : '讀取失敗');
  };

  const endpoint = new URL(visitorCounterUrl);
  endpoint.searchParams.set('callback', callbackName);
  endpoint.searchParams.set('page', window.location.hostname + window.location.pathname);

  try {
    const uidStorageKey = 'josh-visitor-id';
    let uid = localStorage.getItem(uidStorageKey);
    if (!uid || !/^[A-Za-z0-9_-]{16,64}$/.test(uid)) {
      uid = Array.from(
        crypto.getRandomValues(new Uint8Array(16)),
        (value) => value.toString(16).padStart(2, '0'),
      ).join('');
      localStorage.setItem(uidStorageKey, uid);
    }
    endpoint.searchParams.set('uid', uid);
  } catch (error) {
    clearRequest();
    showVisitorCounterStatus(isEnglish ? 'Browser storage unavailable' : '瀏覽器儲存不可用');
    return;
  }

  script.src = endpoint.toString();
  document.head.appendChild(script);
}

function initializeFloatingContact() {
  const floatingContact = document.getElementById('floatingContact');
  if (!floatingContact) {
    return;
  }

  let scheduled = false;
  const updateVisibility = () => {
    const shouldShow = window.scrollY >= 360;
    floatingContact.classList.toggle('visible', shouldShow);
    scheduled = false;
  };

  window.addEventListener('scroll', () => {
    if (scheduled) {
      return;
    }
    scheduled = true;
    window.requestAnimationFrame(updateVisibility);
  }, { passive: true });

  updateVisibility();
}

initializeTheme();
initializeNavigation();
initializeVisitorCounter();
initializeFloatingContact();
