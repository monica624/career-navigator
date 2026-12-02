/* ============================================================
   RECOMMENDATION PAGE (Day 3)
   Reads saved profile + skills, runs computeMatches(), shows a short
   "analyzing" state, then renders the top match + 2 alternates.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const profile = CNStore.get(STORAGE_KEYS.PROFILE);
  const skills = CNStore.get(STORAGE_KEYS.SKILLS);
  const content = document.getElementById('recContent');

  if (!profile || !skills) {
    content.innerHTML = `
      <div class="empty-state">
        <h3>No skill profile yet</h3>
        <p>Complete the skill assessment first — the AI recommendation needs it to run.</p>
        <a href="assessment.html" class="btn btn-primary">Start Assessment →</a>
      </div>`;
    return;
  }

  content.innerHTML = `
    <div class="ai-analysis-block">
      <div class="ai-loading"><span class="ai-dot"></span><span class="ai-dot"></span><span class="ai-dot"></span>&nbsp; Analyzing your skill profile...</div>
      <div class="ai-loading-sub">Comparing ${Object.keys(skills).length} skills against ${CAREER_DB.length} career paths and your stated interests.</div>
    </div>`;

  setTimeout(() => {
    const matches = computeMatches(skills, profile);
    const top = matches[0];

    CNStore.set(STORAGE_KEYS.RECOMMENDATION, {
      topCareerId: top.id,
      topCareerName: top.name,
      matchPercent: top.matchPercent,
      missingSkills: top.missingSkills.map(s => s.name),
      computedAt: new Date().toISOString()
    });

    renderResults(top, matches.slice(1, 3), profile);
  }, 1400);
});

function renderResults(top, alternates, profile) {
  const skillRowsHtml = top.requiredSkillList.map(s => {
    const ok = s.current >= top.threshold;
    return `
      <div class="skill-compare-row">
        <div class="skill-compare-head">
          <span class="skc-name">${esc(s.name)}</span>
          <span class="skc-status ${ok ? 'ok' : 'gap'}">${s.current}% · ${ok ? 'On track' : 'Needs work'}</span>
        </div>
        <div class="skill-compare-track">
          <div class="skill-compare-fill" data-target="${s.current}"></div>
          <div class="skill-compare-marker" style="left:${top.threshold}%"></div>
        </div>
      </div>`;
  }).join('');

  const missingHtml = top.missingSkills.length
    ? `<div class="chip-row">${top.missingSkills.map(s => `<span class="chip-missing">${esc(s.name)} — ${s.current}% (target ${top.threshold}%)</span>`).join('')}</div>`
    : `<p style="color:var(--text-secondary); font-size:0.9rem;">No major gaps — your skills already meet this role's targets. Focus on projects to prove it.</p>`;

  const projectsHtml = top.projects.map((p, i) => `
    <div class="project-item"><span class="project-num">${String(i + 1).padStart(2, '0')}</span><span>${esc(p)}</span></div>`).join('');

  const altHtml = alternates.map(c => `
    <div class="alt-match-card">
      <div class="alt-match-top"><span class="name">${c.icon} ${esc(c.name)}</span><span class="pct">${c.matchPercent}%</span></div>
      <p>${esc(c.tagline)}</p>
    </div>`).join('');

  document.getElementById('recContent').innerHTML = `
    <div class="form-shell">
      <div class="match-hero">
        <div class="match-ring" style="--pct:${top.matchPercent}">
          <div class="match-ring-inner">
            <div class="match-ring-num">${top.matchPercent}%</div>
            <div class="match-ring-label">MATCH</div>
          </div>
        </div>
        <div class="match-hero-info">
          <h2>${top.icon} ${esc(top.name)}</h2>
          <div class="tagline">${esc(top.tagline)}</div>
          <div class="why-text"><strong style="color:var(--text-primary);">Why this career?</strong> ${esc(generateWhyText(top, profile))}</div>
        </div>
      </div>

      <div class="form-section">
        <div class="form-section-title" style="margin-bottom:22px;">Required Skills vs. Your Current Level</div>
        ${skillRowsHtml}
      </div>

      <div class="form-section">
        <div class="form-section-title" style="margin-bottom:12px;">Missing Skills</div>
        ${missingHtml}
      </div>

      <div class="form-section">
        <div class="form-section-title" style="margin-bottom:14px;">Recommended Projects</div>
        <div class="project-list">${projectsHtml}</div>
      </div>

      <div class="form-actions">
        <a href="dashboard.html" class="btn btn-ghost">Back to Dashboard</a>
        <a href="roadmap.html" class="btn btn-primary">View My Roadmap →</a>
      </div>
    </div>

    <div class="form-section" style="margin-top:36px;">
      <div class="form-section-title" style="margin-bottom:16px;">Other Strong Matches</div>
      <div class="alt-match-grid">${altHtml}</div>
    </div>`;

  requestAnimationFrame(() => setTimeout(() => {
    document.querySelectorAll('.skill-compare-fill').forEach(f => { f.style.width = `${f.dataset.target}%`; });
  }, 100));
}
