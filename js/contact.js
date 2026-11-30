const contactDialog = document.getElementById('contactDialog');
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const formSubmit = contactForm.querySelector('[type="submit"]');
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxEz8_o4q_ItmnobBqhUAlj8LUHkWN8q9koW-PSOcq5FErsYh4wXpH2_I3_6yvv7U8X/exec';
const isEnglish = document.documentElement.lang === 'en';

try {
  if (localStorage.getItem('josh-theme') === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  }
} catch (error) {
  console.warn('Theme preference could not be read from browser storage.', error);
}

document.getElementById('openContact').addEventListener('click', () => contactDialog.showModal());
document.getElementById('closeContact').addEventListener('click', () => contactDialog.close());
contactDialog.addEventListener('click', (event) => {
  if (event.target === contactDialog) contactDialog.close();
});
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  if (!GAS_WEB_APP_URL.startsWith('https://script.google.com/macros/s/')) {
    formStatus.dataset.state = 'error';
    formStatus.textContent = isEnglish
      ? 'The GAS URL is not configured. Please follow the setup guide to deploy it.'
      : '尚未設定 GAS 網址，請依設定指南完成部署。';
    return;
  }

  const formData = new FormData(contactForm);
  const payload = Object.fromEntries(formData.entries());
  formStatus.dataset.state = '';
  formStatus.textContent = isEnglish ? 'Sending your message…' : '訊息傳送中……';
  formSubmit.disabled = true;

  fetch(GAS_WEB_APP_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  }).then(() => {
    formStatus.dataset.state = 'success';
    formStatus.textContent = isEnglish
      ? 'Your message has been submitted. Thank you for getting in touch.'
      : '表單已送出請求，謝謝你的聯繫。';
    contactForm.reset();
  }).catch(() => {
    formStatus.dataset.state = 'error';
    formStatus.textContent = isEnglish
      ? 'Unable to send your message. Check your connection and try again.'
      : '傳送失敗，請檢查網路連線後再試一次。';
  }).finally(() => {
    formSubmit.disabled = false;
  });
});
