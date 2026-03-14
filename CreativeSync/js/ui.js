/**
 * js/ui.js
 * UI utility functions:
 *   showLoading, showLoadingMsg, showToast, drag-and-drop setup
 */

let loadingIdx      = 0;
let loadingInterval = null;

function showLoading(show) {
  const ov = document.getElementById('loadingOverlay');
  if (show) {
    ov.classList.add('active');
    loadingIdx = 0;
    document.getElementById('loadingSubtext').textContent = LOADING_MESSAGES[0];
    loadingInterval = setInterval(() => {
      loadingIdx = (loadingIdx + 1) % LOADING_MESSAGES.length;
      document.getElementById('loadingSubtext').textContent = LOADING_MESSAGES[loadingIdx];
    }, 900);
  } else {
    clearInterval(loadingInterval);
    ov.classList.remove('active');
  }
}

function showLoadingMsg(msg) {
  document.getElementById('loadingSubtext').textContent = msg;
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ── Drag & Drop ── */
document.addEventListener('DOMContentLoaded', () => {
  const uz = document.getElementById('uploadZone');
  uz.addEventListener('dragover',  e => { e.preventDefault(); uz.classList.add('dragover'); });
  uz.addEventListener('dragleave', ()  => uz.classList.remove('dragover'));
  uz.addEventListener('drop', e => {
    e.preventDefault();
    uz.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files)
      .filter(f => f.name.endsWith('.txt') || f.type === 'text/plain');
    if (files.length) handleFileUpload({ target: { files } });
  });
});

/* ── Sakura Particle Generator ── */
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('sakuraContainer');
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'petal';
    p.style.left            = Math.random() * 100 + '%';
    p.style.animationDuration = (6 + Math.random() * 10) + 's';
    p.style.animationDelay    = (Math.random() * 12) + 's';
    p.style.transform         = `rotate(${Math.random() * 360}deg)`;
    const s = 0.5 + Math.random() * 1.2;
    p.style.width   = s * 8 + 'px';
    p.style.height  = s * 8 + 'px';
    p.style.opacity = '0.6';
    container.appendChild(p);
  }
});
