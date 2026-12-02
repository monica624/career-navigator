/* ============================================================
   ROADMAP (Day 4)
   Career -> skill gaps -> projects -> interview prep, all built from
   the student's real AI match (and resume result, if there is one).
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const profile = CNStore.get(STORAGE_KEYS.PROFILE);
  const skills = CNStore.get(STORAGE_KEYS.SKILLS);
  const content = document.getElementById('roadmapContent');

  if (!profile || !skills) {
    content.innerHTML = `
      <div class="empty-state">
        <h3>No roadmap yet</h3>
        <p>Complete the skill assessment first — the roadmap is built from your AI career match.</p>
        <a href="assessment.html" class="btn btn-primary">Start Assessment →</a>
      </div>`;
    return;
  }

  const top = computeMatches(skills, profile)[0];
  const nodes = [];

  nodes.push({ tag: 'CAREER TARGET', title: `${top.icon} ${top.name}`, desc: `${top.matchPercent}% match — ${top.tagline}`, core: true });

  if (top.missingSkills.length) {
    top.missingSkills.forEach(s => nodes.push({
      tag: 'SKILL GAP', title: `Learn ${s.name}`,
      desc: `Currently at ${s.current}% — this role expects ${top.threshold}%+. Focus here before the projects below.`
    }));
  } else {
    nodes.push({ tag: 'SKILLS CHECK', title: 'Core skills already on track', desc: `Every required skill is at ${top.threshold}%+. Spend your time on the projects below to prove it.` });
  }

  top.projects.forEach((p, i) => nodes.push({
    tag: `PROJECT ${i + 1}`, title: p,
    desc: 'Finish it, push it to GitHub, and add it to your resume with a one-line outcome.'
  }));

  const resume = CNStore.get(STORAGE_KEYS.RESUME);
  if (resume && resume.targetCareerId === top.id && resume.missingSkills && resume.missingSkills.length) {
    nodes.push({
      tag: 'RESUME FIX', title: 'Show these skills on your resume',
      desc: `Your last resume check (${resume.score}/100) did not mention: ${resume.missingSkills.join(', ')}.`
    });
  }

  nodes.push({
    tag: 'FINAL STEP', title: 'Interview Preparation', core: true,
    desc: `Practice explaining each project out loud, and be ready to justify your ${top.name} fundamentals — not just recite them.`
  });

  content.innerHTML = `
    <div class="form-shell">
      <div class="roadmap-timeline">
        ${nodes.map(n => `
          <div class="roadmap-node ${n.core ? 'core' : ''}">
            <div class="roadmap-node-tag">${esc(n.tag)}</div>
            <div class="roadmap-node-title">${esc(n.title)}</div>
            <div class="roadmap-node-desc">${esc(n.desc)}</div>
          </div>`).join('')}
      </div>
      <div class="form-actions">
        <a href="recommendation.html" class="btn btn-ghost">Back to Recommendation</a>
        <a href="resume-analyzer.html" class="btn btn-primary">Check My Resume →</a>
      </div>
    </div>`;
});
