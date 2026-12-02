/* ============================================================
   RESUME ANALYZER (Day 4)
   Rule-based text analysis, score out of 100 across 6 categories.
   Suggestions are generated from whatever actually scored low.
   ============================================================ */

const ACTION_VERBS = ['developed', 'built', 'implemented', 'led', 'designed', 'managed', 'created', 'analyzed', 'automated', 'optimized', 'launched', 'deployed', 'improved', 'reduced', 'increased', 'collaborated', 'presented', 'organized'];

/* Whole-word match so "java" does not match "javascript" and "led" does not match "installed". */
function hasWord(text, keyword) {
  const kw = keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![a-z0-9])${kw}(?![a-z0-9])`, 'i').test(text);
}

function analyzeResume(rawText, career) {
  const text = rawText.toLowerCase();
  const wordCount = rawText.trim().split(/\s+/).filter(Boolean).length;

  // Contact (10)
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(rawText);
  const hasPhone = /(\+?\d[\d\-\s]{8,}\d)/.test(rawText);
  const contactPts = (hasEmail ? 5 : 0) + (hasPhone ? 5 : 0);

  // Education (10)
  const educationPts = /education|b\.?tech|university|college|cgpa|gpa|degree/i.test(text) ? 10 : 0;

  // Projects / experience (20)
  const projectsPts = /project|experience|internship/i.test(text) ? 20 : 0;

  // Skill coverage for the target career (30)
  const requiredSkills = Object.keys(career.requiredSkills);
  const matchedSkills = requiredSkills.filter(skill => (SKILL_KEYWORDS[skill] || [skill.toLowerCase()]).some(kw => hasWord(text, kw)));
  const skillCoveragePts = requiredSkills.length ? Math.round((matchedSkills.length / requiredSkills.length) * 30) : 0;
  const missingSkills = requiredSkills.filter(s => !matchedSkills.includes(s));

  // Action verbs (15)
  const verbHits = ACTION_VERBS.filter(v => hasWord(text, v)).length;
  const actionPts = Math.min(verbHits, 5) * 3;

  // Numbers / impact (15)
  const quantHits = (text.match(/\d+\s?%|\d+\s?\+|[$₹]\s?\d+|\d+x\b/g) || []).length;
  const quantPts = Math.min(quantHits, 5) * 3;

  const score = contactPts + educationPts + projectsPts + skillCoveragePts + actionPts + quantPts;

  const breakdown = [
    { label: 'Contact Information', pts: contactPts, max: 10 },
    { label: 'Education Section', pts: educationPts, max: 10 },
    { label: 'Projects / Experience', pts: projectsPts, max: 20 },
    { label: `Skill Coverage (${career.name})`, pts: skillCoveragePts, max: 30 },
    { label: 'Action / Impact Language', pts: actionPts, max: 15 },
    { label: 'Quantifiable Results', pts: quantPts, max: 15 },
  ];

  const strengths = [], weaknesses = [], suggestions = [];

  if (contactPts === 10) strengths.push('Contact details (email + phone) are present and easy to find.');
  else { weaknesses.push('Contact information is incomplete — missing an email or phone number.'); suggestions.push('Add a clear email and phone number at the top of your resume.'); }

  if (educationPts) strengths.push('Education section is clearly present.');
  else { weaknesses.push('No clear education section detected.'); suggestions.push('Add a dedicated Education section with degree, institution, and year.'); }

  if (projectsPts) strengths.push('Projects or experience are documented — recruiters scan for this first.');
  else { weaknesses.push('No projects, internships, or experience section detected.'); suggestions.push('Add at least 2-3 projects with a one-line outcome for each.'); }

  if (skillCoveragePts >= 20) strengths.push(`Strong keyword coverage for ${career.name} — ${matchedSkills.length}/${requiredSkills.length} required skills are visible.`);
  else weaknesses.push(`Low keyword coverage for ${career.name} — only ${matchedSkills.length}/${requiredSkills.length} required skills appear.`);
  if (missingSkills.length) suggestions.push(`Explicitly mention: ${missingSkills.join(', ')} — even a project that used them counts.`);

  if (actionPts >= 9) strengths.push('Uses strong action verbs (built, developed, analyzed) instead of passive phrasing.');
  else { weaknesses.push('Reads passively — few action verbs like "built", "developed", or "led".'); suggestions.push('Start each bullet with an action verb: "Developed", "Built", "Led", "Automated".'); }

  if (quantPts >= 9) strengths.push('Includes quantifiable results (%, numbers) that make impact concrete.');
  else { weaknesses.push('Few or no quantifiable results — achievements are described without numbers.'); suggestions.push('Add numbers where possible: "improved accuracy by 15%", "reduced load time by 2x".'); }

  if (wordCount < 120) { weaknesses.push('Content is quite short — may be missing detail recruiters look for.'); suggestions.push('Expand with more specifics on your top 2-3 projects.'); }

  return { score, breakdown, strengths, weaknesses, suggestions, missingSkills, wordCount };
}

/* ---------- PAGE WIRING ---------- */

document.addEventListener('DOMContentLoaded', () => {
  const select = document.getElementById('targetCareer');
  CAREER_DB.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.icon} ${c.name}`;
    select.appendChild(opt);
  });

  // Default: AI-recommended career, else stated preference, else first in list.
  const rec = CNStore.get(STORAGE_KEYS.RECOMMENDATION);
  const profile = CNStore.get(STORAGE_KEYS.PROFILE);
  if (rec && CAREER_DB.some(c => c.id === rec.topCareerId)) select.value = rec.topCareerId;
  else if (profile && CAREER_DB.some(c => c.id === profile.careerPreference)) select.value = profile.careerPreference;

    document.getElementById('resumeFile').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    document.getElementById('fileName').textContent = file.name;
    const reader = new FileReader();
    reader.onload = ev => { document.getElementById('resumeText').value = ev.target.result; };
    reader.readAsText(file);
  });  

  document.getElementById('resumeForm').addEventListener('submit', handleResumeSubmit);
});

function handleResumeSubmit(e) {
  e.preventDefault();

  const text = document.getElementById('resumeText').value.trim();
  const career = CAREER_DB.find(c => c.id === document.getElementById('targetCareer').value);
  const errEl = document.getElementById('errResume');

  if (text.split(/\s+/).filter(Boolean).length < 50) { errEl.classList.add('show'); return; }
  errEl.classList.remove('show');

  const resultsEl = document.getElementById('resumeResults');
  resultsEl.innerHTML = `
    <div class="ai-analysis-block">
      <div class="ai-loading"><span class="ai-dot"></span><span class="ai-dot"></span><span class="ai-dot"></span>&nbsp; Analyzing your resume...</div>
      <div class="ai-loading-sub">Scanning structure, keywords, and impact language against ${esc(career.name)}.</div>
    </div>`;
  resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

  setTimeout(() => {
    const analysis = analyzeResume(text, career);
    CNStore.set(STORAGE_KEYS.RESUME, {
      targetCareerId: career.id,
      score: analysis.score,
      missingSkills: analysis.missingSkills,
      analyzedAt: new Date().toISOString()
    });
    renderResumeResults(analysis, career);
  }, 1300);
}

function renderResumeResults(a, career) {
  const list = (items, cls, icon, emptyMsg) => items.length
    ? items.map(t => `<div class="sw-item ${cls}"><span class="icon">${icon}</span><span>${esc(t)}</span></div>`).join('')
    : `<div class="sw-item"><span>${emptyMsg}</span></div>`;

  const breakdownHtml = a.breakdown.map(b => `<div class="breakdown-item"><span>${esc(b.label)}</span><span class="breakdown-pts">${b.pts}/${b.max}</span></div>`).join('');

  const missingHtml = a.missingSkills.length
    ? `<div class="chip-row">${a.missingSkills.map(s => `<span class="chip-missing">${esc(s)}</span>`).join('')}</div>`
    : `<p style="color:var(--text-secondary); font-size:0.9rem;">All required skills for this role appear in your resume.</p>`;

  const suggestionsHtml = a.suggestions.length
    ? a.suggestions.map((s, i) => `<div class="project-item"><span class="project-num">${String(i + 1).padStart(2, '0')}</span><span>${esc(s)}</span></div>`).join('')
    : `<p style="color:var(--text-secondary); font-size:0.9rem;">No specific fixes needed — this resume is in strong shape.</p>`;

  document.getElementById('resumeResults').innerHTML = `
    <div class="form-shell">
      <div class="match-hero">
        <div class="match-ring" style="--pct:${a.score}">
          <div class="match-ring-inner"><div class="match-ring-num">${a.score}</div><div class="match-ring-label">/ 100</div></div>
        </div>
        <div class="match-hero-info">
          <h2>Resume Score</h2>
          <div class="tagline">Analyzed against ${career.icon} ${esc(career.name)} · ${a.wordCount} words</div>
        </div>
      </div>

      <div class="form-section">
        <div class="form-section-title" style="margin-bottom:10px;">Score Breakdown</div>
        ${breakdownHtml}
      </div>

      <div class="card-grid sw-grid">
        <div>
          <div class="form-section-title" style="margin-bottom:14px; font-size:0.95rem;">✅ Strengths</div>
          <div class="sw-list">${list(a.strengths, 'strength', '✓', 'No standout strengths detected yet — see suggestions below.')}</div>
        </div>
        <div>
          <div class="form-section-title" style="margin-bottom:14px; font-size:0.95rem;">⚠️ Weaknesses</div>
          <div class="sw-list">${list(a.weaknesses, 'weakness', '✕', 'No major weaknesses detected — solid resume.')}</div>
        </div>
      </div>

      <div class="form-section" style="margin-top:30px;">
        <div class="form-section-title" style="margin-bottom:12px;">Missing Skills for ${esc(career.name)}</div>
        ${missingHtml}
      </div>

      <div class="form-section">
        <div class="form-section-title" style="margin-bottom:14px;">Improvement Suggestions</div>
        <div class="project-list">${suggestionsHtml}</div>
      </div>

      <div class="form-actions">
        <a href="dashboard.html" class="btn btn-ghost">Back to Dashboard</a>
        <a href="roadmap.html" class="btn btn-primary">View My Roadmap →</a>
      </div>
    </div>`;
}
