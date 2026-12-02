/* SHARED UTILITIES — storage keys, CNStore, nav highlight, mobile menu */
const STORAGE_KEYS = {
  PROFILE: 'cn_student_profile',
  SKILLS: 'cn_skill_profile',
  RECOMMENDATION: 'cn_career_recommendation',
  RESUME: 'cn_resume_analysis',
};

const CNStore = {
  get(key) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
    catch (e) { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  },
  clearAll() {
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
  }
};

/* Escape user-typed text before putting it into innerHTML (prevents broken layout / injection). */
function esc(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

document.addEventListener('DOMContentLoaded', () => {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a:not(.nav-cta)').forEach(link => {
    if (link.getAttribute('href') === current) link.classList.add('active');
  });
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) toggle.addEventListener('click', () => links.classList.toggle('nav-links-open'));
});
