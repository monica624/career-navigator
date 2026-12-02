/* ============================================================
   ASSESSMENT FORM LOGIC (Day 2)
   ============================================================ */

const PROGRAMMING_LANGUAGES = ['Java', 'Python', 'C / C++', 'JavaScript', 'SQL'];
const TECHNICAL_SKILLS = ['Web Development', 'Data Structures & Algorithms', 'Machine Learning', 'Cybersecurity', 'Cloud Computing', 'Mobile App Development'];
const INTERESTS = ['Data Analysis', 'AI / Machine Learning', 'Web Development', 'Cybersecurity', 'Cloud Computing', 'Mobile Development', 'UI / UX Design', 'Software Engineering', 'Blockchain', 'IoT'];

const CAREER_LABELS = {
  'data-analyst': 'Data Analyst',
  'software-engineer': 'Software Engineer',
  'ml-engineer': 'Machine Learning Engineer',
  'cybersecurity-analyst': 'Cybersecurity Analyst',
  'cloud-engineer': 'Cloud Engineer',
  'fullstack-developer': 'Full Stack Developer',
  'mobile-developer': 'Mobile App Developer',
  'blockchain-developer': 'Blockchain Developer',
  'undecided': 'Not sure yet'
};

function slugify(str) { return str.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }

function buildSlider(container, name) {
  const id = slugify(name);
  const row = document.createElement('div');
  row.className = 'slider-row';
  row.innerHTML = `
    <div class="slider-label-row">
      <label class="slider-name" for="slider-${id}">${esc(name)}</label>
      <span class="slider-value" id="val-${id}">50%</span>
    </div>
    <input type="range" min="0" max="100" value="50" step="5" id="slider-${id}">
  `;
  container.appendChild(row);
  const input = row.querySelector('input');
  input.addEventListener('input', () => {
    document.getElementById(`val-${id}`).textContent = `${input.value}%`;
  });
}

function buildTag(container, name) {
  const id = slugify(name);
  const wrap = document.createElement('div');
  wrap.className = 'tag-chip';
  wrap.innerHTML = `<input type="checkbox" id="tag-${id}" value="${esc(name)}"><label for="tag-${id}">${esc(name)}</label>`;
  container.appendChild(wrap);
}

function setSlider(name, pct) {
  const slider = document.getElementById(`slider-${slugify(name)}`);
  if (!slider) return;
  slider.value = pct;
  document.getElementById(`val-${slugify(name)}`).textContent = `${pct}%`;
}

document.addEventListener('DOMContentLoaded', () => {
  PROGRAMMING_LANGUAGES.forEach(l => buildSlider(document.getElementById('langSliders'), l));
  TECHNICAL_SKILLS.forEach(s => buildSlider(document.getElementById('skillSliders'), s));
  INTERESTS.forEach(i => buildTag(document.getElementById('interestTags'), i));

  // Pre-fill from an earlier session, if there is one.
  const savedProfile = CNStore.get(STORAGE_KEYS.PROFILE);
  const savedSkills = CNStore.get(STORAGE_KEYS.SKILLS);
  if (savedProfile) {
    document.getElementById('fName').value = savedProfile.name || '';
    document.getElementById('fDept').value = savedProfile.department || '';
    document.getElementById('fYear').value = savedProfile.year || '';
    document.getElementById('fCareer').value = savedProfile.careerPreference || '';
    (savedProfile.interests || []).forEach(i => {
      const box = document.getElementById(`tag-${slugify(i)}`);
      if (box) box.checked = true;
    });
  }
  if (savedSkills) Object.entries(savedSkills).forEach(([name, pct]) => setSlider(name, pct));

  document.getElementById('assessmentForm').addEventListener('submit', handleSubmit);
});

function handleSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('fName').value.trim();
  const department = document.getElementById('fDept').value;
  const year = document.getElementById('fYear').value;
  const careerPreference = document.getElementById('fCareer').value;
  const interests = Array.from(document.querySelectorAll('#interestTags input:checked')).map(el => el.value);

  const basicOk = name && department && year && careerPreference;
  document.getElementById('errBasic').classList.toggle('show', !basicOk);
  document.getElementById('errInterests').classList.toggle('show', interests.length === 0);
  if (!basicOk || interests.length === 0) return;

  const skills = {};
  [...PROGRAMMING_LANGUAGES, ...TECHNICAL_SKILLS].forEach(n => {
    skills[n] = parseInt(document.getElementById(`slider-${slugify(n)}`).value, 10);
  });

  const profile = {
    name, department, year, careerPreference,
    careerPreferenceLabel: CAREER_LABELS[careerPreference] || careerPreference,
    interests,
    completedAt: new Date().toISOString()
  };

  CNStore.set(STORAGE_KEYS.PROFILE, profile);
  CNStore.set(STORAGE_KEYS.SKILLS, skills);
  // Old recommendation / resume results belong to the old profile — drop them so nothing stale is shown.
  localStorage.removeItem(STORAGE_KEYS.RECOMMENDATION);
  localStorage.removeItem(STORAGE_KEYS.RESUME);

  renderResults(profile, skills);
}

function renderResults(profile, skills) {
  document.getElementById('resName').textContent = profile.name;
  document.getElementById('resDept').textContent = profile.department.split(' ')[0];
  document.getElementById('resCareer').textContent = profile.careerPreferenceLabel;

  const values = Object.values(skills);
  document.getElementById('resOverall').textContent = `${Math.round(values.reduce((a, b) => a + b, 0) / values.length)}%`;

  const bars = document.getElementById('resultBars');
  bars.innerHTML = Object.entries(skills).sort((a, b) => b[1] - a[1]).map(([name, pct]) => `
    <div class="skill-bar-row">
      <div class="skill-bar-head"><span class="skill-name">${esc(name)}</span><span class="skill-pct">${pct}%</span></div>
      <div class="skill-bar-track"><div class="skill-bar-fill" style="width:0%" data-target="${pct}"></div></div>
    </div>`).join('');

  const panel = document.getElementById('resultsPanel');
  panel.classList.add('show');
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });

  requestAnimationFrame(() => setTimeout(() => {
    document.querySelectorAll('#resultBars .skill-bar-fill').forEach(f => { f.style.width = `${f.dataset.target}%`; });
  }, 100));
}
