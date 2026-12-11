const CONTACT_API_URL = 'https://kaapi-kalam-api.onrender.com/api/contact';

// Mobile menu toggle
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
if (burger) {
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
}
// Contact form validation & backend API submission
const form = document.getElementById('contact-form');
if (form) {
  const okBanner = document.getElementById('ok');
  const formErr = document.getElementById('form-err');
  const submitBtn = form.querySelector('button[type="submit"]');
  const defaultBtnText = submitBtn ? submitBtn.textContent : 'Send message';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (okBanner) okBanner.style.display = 'none';
    if (formErr) {
      formErr.textContent = '';
      formErr.style.display = 'none';
    }

    let valid = true;
    const set = (id, msg) => {
      document.getElementById(id + '-err').textContent = msg;
      if (msg) valid = false;
    };
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const reason = form.reason.value;
    const message = form.message.value.trim();
    set('name', name.length < 2 ? 'Please enter your name.' : '');
    set('email', /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? '' : 'Enter a valid email address.');
    set('message', message.length < 10 ? 'Message must be at least 10 characters.' : '');

    if (!valid) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    try {
      const response = await fetch(CONTACT_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, reason, message }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      form.reset();
      if (okBanner) {
        okBanner.textContent = 'Thank you! Your message has been sent.';
        okBanner.style.display = 'block';
      }
    } catch (err) {
      console.error('Failed to submit contact form:', err);
      if (formErr) {
        formErr.textContent = 'Something went wrong. Please try again.';
        formErr.style.display = 'block';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultBtnText;
      }
    }
  });
}
// Photo gallery lightbox
const galleryButtons = Array.from(document.querySelectorAll('.gallery-btn'));
const lightbox = document.getElementById('lightbox');
if (galleryButtons.length && lightbox) {
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbSub = document.getElementById('lightbox-sub');
  const lbCount = document.getElementById('lightbox-count');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');
  let activeIndex = 0;
  let lastTrigger = null;
  let touchStartX = 0;

  const showPhoto = (index) => {
    activeIndex = (index + galleryButtons.length) % galleryButtons.length;
    const btn = galleryButtons[activeIndex];
    const img = btn.querySelector('img');
    const title = btn.querySelector('figcaption strong');
    const sub = btn.querySelector('figcaption span');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbTitle.textContent = title ? title.textContent : '';
    lbSub.textContent = sub ? sub.textContent : '';
    lbCount.textContent = `${activeIndex + 1} / ${galleryButtons.length}`;
  };

  const openLightbox = (index, trigger) => {
    lastTrigger = trigger;
    showPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  galleryButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => openLightbox(idx, btn));
  });

  lbClose.addEventListener('click', closeLightbox);
  lightbox.querySelector('[data-close]').addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => showPhoto(activeIndex - 1));
  lbNext.addEventListener('click', () => showPhoto(activeIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(activeIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(activeIndex + 1);
  });

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) {
      showPhoto(delta > 0 ? activeIndex - 1 : activeIndex + 1);
    }
  }, { passive: true });
}
// ===== Backend connection =====
const API_URL = "https://kaapi-kalam-backend.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
  const status = document.createElement("p");
  status.id = "server-status";
  status.style.cssText = "text-align:center;padding:10px;font-size:14px;";
  status.textContent = "Checking server...";
  document.body.appendChild(status);

  fetch(`${API_URL}/api/health`)
    .then(res => res.json())
    .then(data => {
      status.textContent = "Backend says: " + data.message;
    })
    .catch(() => {
      status.textContent = "Backend not reachable";
    });
});

