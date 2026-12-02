/* ============================================================
   DASHBOARD — shows whatever the student has completed so far.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const profile = CNStore.get(STORAGE_KEYS.PROFILE);
  const skills = CNStore.get(STORAGE_KEYS.SKILLS);
  const content = document.getElementById('dashContent');

  if (!profile || !skills) {
    content.innerHTML = `
      <div class="empty-state">
        <h3>No profile yet</h3>
        <p>Complete the skill assessment to unlock your dashboard, AI career match, and roadmap.</p>
        <a href="assessment.html" class="btn btn-primary">Start Assessment →</a>
      </div>`;
    return;
  }

  document.getElementById('dashGreeting').textContent = `Welcome back, ${profile.name}`;
  document.getElementById('dashSub').textContent = `${profile.department} · ${profile.year} · Targeting ${profile.careerPreferenceLabel}`;

  const values = Object.values(skills);
  const overall = Math.round(values.reduce((a, b) => a + b, 0) / values.length);

  const barsHtml = Object.entries(skills).sort((a, b) => b[1] - a[1]).map(([name, pct]) => `
    <div class="skill-bar-row">
      <div class="skill-bar-head"><span class="skill-name">${esc(name)}</span><span class="skill-pct">${pct}%</span></div>
      <div class="skill-bar-track"><div class="skill-bar-fill" style="width:0%" data-target="${pct}"></div></div>
    </div>`).join('');

  const interestsHtml = profile.interests.map(i => `<span class="chip-missing" style="background:var(--signal-dim); border-color:transparent; color:var(--signal);">${esc(i)}</span>`).join('');

  // Live AI match — always computed from the current profile, so it never goes stale.
  const top = computeMatches(skills, profile)[0];
  const resume = CNStore.get(STORAGE_KEYS.RESUME);
  const resumeHtml = resume
    ? `<div class="results-summary-item"><div class="label">Last Resume Score</div><div class="value">${resume.score}/100</div></div>`
    : `<div class="results-summary-item"><div class="label">Resume Score</div><div class="value" style="font-size:0.9rem;">Not analyzed yet</div></div>`;

  content.innerHTML = `
    <div class="card-grid dashboard-grid">
      <div class="form-shell">
        <div class="form-section-title" style="margin-bottom:16px;">👤 Profile</div>
        <div class="results-summary-row" style="flex-direction:column; gap:14px;">
          <div class="results-summary-item"><div class="label">Name</div><div class="value">${esc(profile.name)}</div></div>
          <div class="results-summary-item"><div class="label">Overall Skill Score</div><div class="value">${overall}%</div></div>
          <div class="results-summary-item"><div class="label">Career Target</div><div class="value">${esc(profile.careerPreferenceLabel)}</div></div>
        </div>
        <div class="form-section-desc" style="margin-top:20px; margin-bottom:8px;">Interests</div>
        <div class="chip-row">${interestsHtml}</div>
        <div class="form-actions" style="justify-content:space-between;">
          <a href="assessment.html" class="btn btn-ghost">Edit Assessment</a>
          <button type="button" class="btn btn-ghost btn-danger" id="resetDemoBtn">Reset All Data</button>
        </div>
      </div>

      <div class="form-shell">
        <div class="form-section-title" style="margin-bottom:18px;">📊 Skill Profile</div>
        ${barsHtml}
      </div>
    </div>

    <div class="form-shell" style="margin-top:24px;">
      <div class="form-section-title" style="margin-bottom:16px;">🤖 Top AI Career Match</div>
      <div class="results-summary-row" style="margin-bottom:0;">
        <div class="results-summary-item"><div class="label">Best Match</div><div class="value">${top.icon} ${esc(top.name)}</div></div>
        <div class="results-summary-item"><div class="label">Match Score</div><div class="value">${top.matchPercent}%</div></div>
        <div class="results-summary-item"><div class="label">Skill Gaps</div><div class="value">${top.missingSkills.length}</div></div>
        ${resumeHtml}
      </div>
      <div class="form-actions">
        <a href="recommendation.html" class="btn btn-ghost">Full Recommendation</a>
        <a href="resume-analyzer.html" class="btn btn-ghost">Analyze Resume</a>
        <a href="roadmap.html" class="btn btn-primary">View Roadmap →</a>
      </div>
    </div>`;

  requestAnimationFrame(() => setTimeout(() => {
    document.querySelectorAll('.skill-bar-fill').forEach(f => { f.style.width = `${f.dataset.target}%`; });
  }, 100));

  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    if (confirm('Clear all saved profile, skills, and results? Useful between practice demo runs.')) {
      CNStore.clearAll();
      location.reload();
    }
  });
});
