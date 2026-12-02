/* ============================================================
   DAY 5 — DEMO TOOLING
   Adds "Load Demo Data" (assessment page) and "Load Sample Resume"
   (resume page) buttons, so you never type live in front of the panel.
   Keeping this in its own file means Days 1-4 stay clean.
   ============================================================ */

const SAMPLE_RESUME = `Arjun Kumar
Email: arjun.kumar@example.com | Phone: +91 98765 43210

Education
B.Tech Computer Science and Engineering, 3rd Year, CGPA 8.4

Skills
Python, SQL, HTML, CSS, JavaScript, Pandas, Machine Learning, Data Structures and Algorithms

Projects
Sales Dashboard - Built an interactive dashboard in Python and SQL that analyzed 50,000+ sales records and improved reporting speed by 40%.
Student Attendance Tracker - Developed a web application using HTML, CSS and JavaScript with a MySQL database, used by 120 students.
Spam Classifier - Implemented a machine learning model with scikit-learn that reached 92% accuracy on a public dataset.

Experience
Data Analytics Intern - Analyzed customer data, automated weekly reports and reduced manual effort by 5 hours per week. Presented findings to a team of 8.`;

/* Fills the form with a realistic sample — does NOT submit, so the demo flow looks the same as a real one. */
function loadDemoData() {
  document.getElementById('fName').value = 'Arjun Kumar';
  document.getElementById('fDept').value = 'Computer Science & Engineering';
  document.getElementById('fYear').value = '3rd Year';
  document.getElementById('fCareer').value = 'data-analyst';

  const levels = {
    'Java': 55, 'Python': 82, 'C / C++': 40, 'JavaScript': 60, 'SQL': 78,
    'Web Development': 65, 'Data Structures & Algorithms': 58, 'Machine Learning': 70,
    'Cybersecurity': 35, 'Cloud Computing': 45, 'Mobile App Development': 30
  };
  Object.entries(levels).forEach(([name, pct]) => setSlider(name, pct));

  const demoInterests = ['Data Analysis', 'AI / Machine Learning', 'Web Development'];
  document.querySelectorAll('#interestTags input').forEach(box => { box.checked = demoInterests.includes(box.value); });

  document.getElementById('errBasic').classList.remove('show');
  document.getElementById('errInterests').classList.remove('show');
}

function addDemoButton(parent, id, label, handler, atStart) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-ghost';
  btn.id = id;
  btn.textContent = label;
  btn.addEventListener('click', handler);
  if (atStart && parent.firstChild) parent.insertBefore(btn, parent.firstChild);
  else parent.appendChild(btn);
}

document.addEventListener('DOMContentLoaded', () => {
  const assessForm = document.getElementById('assessmentForm');
  if (assessForm) {
    addDemoButton(assessForm.querySelector('.form-actions'), 'demoBtn', '⚡ Load Demo Data', loadDemoData, true);
  }

  const uploadRow = document.querySelector('.resume-upload-row');
  if (uploadRow) {
    addDemoButton(uploadRow, 'sampleResumeBtn', '⚡ Load Sample Resume', () => {
      document.getElementById('resumeText').value = SAMPLE_RESUME;
      document.getElementById('errResume').classList.remove('show');
    }, false);
  }
});
