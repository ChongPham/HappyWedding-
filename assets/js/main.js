// Config: Điền link Apps Script và link Google Sheet nếu có
const CONFIG = {
  appsScriptEndpoint: 'YOUR_GOOGLE_APPS_SCRIPT_WEBAPP_URL',
  sheetViewUrl: 'YOUR_GOOGLE_SHEET_VIEW_URL'
};

// Smooth reveal on scroll using IntersectionObserver
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  },
  { rootMargin: '0px 0px -10% 0px', threshold: 0.15 }
);

document.querySelectorAll('.animate-on-scroll').forEach((el) => observer.observe(el));

// Music control with autoplay attempt on first user interaction
const music = document.getElementById('bg-music');
const toggleBtn = document.getElementById('music-toggle');
let isPlaying = false;

function updateToggleUI() {
  toggleBtn.classList.toggle('active', isPlaying);
}

function playMusic() {
  music
    .play()
    .then(() => {
      isPlaying = true;
      updateToggleUI();
    })
    .catch(() => {
      // Autoplay có thể bị chặn, chờ người dùng bấm
    });
}

toggleBtn.addEventListener('click', () => {
  if (isPlaying) {
    music.pause();
    isPlaying = false;
  } else {
    playMusic();
  }
  updateToggleUI();
});

// Nỗ lực phát nhạc khi có thao tác đầu tiên (tap/scroll)
['click', 'touchstart', 'scroll'].forEach((evt) => {
  window.addEventListener(
    evt,
    () => {
      if (!isPlaying) {
        playMusic();
      }
    },
    { once: true, passive: true }
  );
});

// Wishes form submit
const form = document.getElementById('wish-form');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');
const sheetLinkEl = document.getElementById('sheetLink');

if (CONFIG.sheetViewUrl && CONFIG.sheetViewUrl !== 'YOUR_GOOGLE_SHEET_VIEW_URL') {
  sheetLinkEl.href = CONFIG.sheetViewUrl;
  sheetLinkEl.textContent = 'Mở bảng lời chúc';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = '';
  submitBtn.disabled = true;

  const formData = new FormData(form);
  const payload = {
    guestName: String(formData.get('guestName') || '').trim(),
    message: String(formData.get('message') || '').trim(),
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent
  };

  if (!payload.guestName || !payload.message) {
    statusEl.textContent = 'Vui lòng nhập đầy đủ tên và lời chúc.';
    submitBtn.disabled = false;
    return;
  }

  try {
    if (!CONFIG.appsScriptEndpoint || CONFIG.appsScriptEndpoint === 'YOUR_GOOGLE_APPS_SCRIPT_WEBAPP_URL') {
      throw new Error('Chưa cấu hình Apps Script endpoint.');
    }

    const res = await fetch(CONFIG.appsScriptEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Lỗi mạng: ${res.status}`);
    }
    const data = await res.json().catch(() => ({}));
    if (data && data.success) {
      statusEl.textContent = 'Đã gửi lời chúc, xin cảm ơn!';
      form.reset();
    } else {
      statusEl.textContent = 'Đã gửi, nhưng không nhận được phản hồi chuẩn. Vui lòng kiểm tra bảng.';
    }
  } catch (err) {
    statusEl.textContent = 'Không thể gửi lời chúc. Vui lòng thử lại sau.';
    console.error(err);
  } finally {
    submitBtn.disabled = false;
  }
});



