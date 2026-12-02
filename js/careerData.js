/* ============================================================
   CAREER DATABASE + MATCHING ENGINE  (the "AI" part)
   matchPercent = skillScore*0.55 + interestScore*0.25 + preferenceMatch*0.20
   ============================================================ */

const CAREER_DB = [
  { id: 'data-analyst', name: 'Data Analyst', icon: '📊', tagline: 'Turns raw data into decisions leadership can act on.',
    requiredSkills: { 'Python': 3, 'SQL': 3, 'Data Structures & Algorithms': 1 },
    relatedInterests: ['Data Analysis', 'AI / Machine Learning'], threshold: 65,
    projects: ['Build a sales dashboard in Power BI or Tableau from a public dataset', 'Write SQL queries to analyze a Kaggle e-commerce dataset end-to-end', 'Clean and visualize a messy real-world dataset using Python + Pandas'] },
  { id: 'software-engineer', name: 'Software Engineer', icon: '💻', tagline: 'Designs and builds the systems other software runs on.',
    requiredSkills: { 'Java': 3, 'C / C++': 2, 'Data Structures & Algorithms': 3, 'SQL': 1 },
    relatedInterests: ['Software Engineering'], threshold: 65,
    projects: ['Implement 5 classic DSA problems (linked list, tree, graph, DP, sorting) from scratch', 'Build a small CLI tool or library in Java with unit tests', 'Contribute a bug fix or small feature to an open-source repo on GitHub'] },
  { id: 'ml-engineer', name: 'Machine Learning Engineer', icon: '🧠', tagline: 'Builds models that learn patterns and make predictions.',
    requiredSkills: { 'Python': 3, 'Machine Learning': 3, 'Data Structures & Algorithms': 2, 'SQL': 1 },
    relatedInterests: ['AI / Machine Learning', 'Data Analysis'], threshold: 65,
    projects: ['Train a classification model on a Kaggle dataset (e.g. Titanic, Iris)', 'Build a simple recommendation system using collaborative filtering', 'Deploy a trained model behind a small Flask/FastAPI endpoint'] },
  { id: 'cybersecurity-analyst', name: 'Cybersecurity Analyst', icon: '🛡️', tagline: 'Finds and closes security gaps before attackers do.',
    requiredSkills: { 'Cybersecurity': 3, 'C / C++': 2, 'Cloud Computing': 1, 'SQL': 1 },
    relatedInterests: ['Cybersecurity'], threshold: 65,
    projects: ['Set up a home lab and practice OWASP Top 10 vulnerabilities on a test app', 'Complete a beginner CTF (TryHackMe or HackTheBox starter track)', 'Write a report auditing a sample web app for common security flaws'] },
  { id: 'cloud-engineer', name: 'Cloud Engineer', icon: '☁️', tagline: 'Designs and manages infrastructure that scales.',
    requiredSkills: { 'Cloud Computing': 3, 'Java': 1, 'Python': 1, 'SQL': 1 },
    relatedInterests: ['Cloud Computing'], threshold: 65,
    projects: ['Deploy a static site and a small backend on AWS/Azure free tier', 'Set up CI/CD for a personal project using GitHub Actions', 'Get hands-on with Docker: containerize an existing project'] },
  { id: 'fullstack-developer', name: 'Full Stack Developer', icon: '🧩', tagline: 'Builds the front end users see and the back end that powers it.',
    requiredSkills: { 'JavaScript': 3, 'Web Development': 3, 'SQL': 2, 'Java': 1 },
    relatedInterests: ['Web Development', 'Software Engineering'], threshold: 65,
    projects: ['Build a full CRUD app (React/HTML+JS frontend, backend, database)', 'Clone a simple version of a familiar app (to-do list, blog, store)', 'Add authentication and a database to an existing frontend project'] },
  { id: 'mobile-developer', name: 'Mobile App Developer', icon: '📱', tagline: 'Builds apps people carry in their pocket.',
    requiredSkills: { 'Mobile App Development': 3, 'Java': 2, 'JavaScript': 1 },
    relatedInterests: ['Mobile Development'], threshold: 65,
    projects: ['Build a simple Android app (notes app, calculator, expense tracker)', 'Recreate a familiar app screen in Flutter or React Native', 'Publish a small utility app and write up the build process'] },
  { id: 'ui-ux-designer', name: 'UI / UX Designer', icon: '🎨', tagline: 'Shapes how a product feels to use, not just how it looks.',
    requiredSkills: { 'Web Development': 2, 'JavaScript': 1 },
    relatedInterests: ['UI / UX Design', 'Web Development'], threshold: 55,
    projects: ['Redesign an existing app screen in Figma with a written rationale', 'Run a 5-user usability test on a project you built and document findings', 'Build a small design system (colors, type, components) and apply it to a page'] },
  { id: 'devops-engineer', name: 'DevOps Engineer', icon: '⚙️', tagline: 'Automates how software ships, safely and fast.',
    requiredSkills: { 'Cloud Computing': 3, 'Java': 1, 'Python': 1, 'Cybersecurity': 1 },
    relatedInterests: ['Cloud Computing', 'Software Engineering'], threshold: 65,
    projects: ['Set up a CI/CD pipeline that runs tests and deploys automatically', 'Containerize a multi-service app with Docker Compose', 'Write infrastructure-as-code for a simple deployment (Terraform basics)'] },
  { id: 'backend-developer', name: 'Backend Developer', icon: '🗄️', tagline: 'Builds the logic and data layer behind every request.',
    requiredSkills: { 'Java': 2, 'Python': 2, 'SQL': 3, 'Data Structures & Algorithms': 2 },
    relatedInterests: ['Software Engineering', 'Web Development'], threshold: 65,
    projects: ['Design and build a REST API with proper database schema', 'Add authentication, rate limiting, and error handling to an API', 'Write and optimize complex SQL queries against a large sample dataset'] },
  { id: 'data-scientist', name: 'Data Scientist', icon: '🔬', tagline: 'Finds the story hidden in the numbers.',
    requiredSkills: { 'Python': 3, 'Machine Learning': 3, 'SQL': 2, 'Data Structures & Algorithms': 1 },
    relatedInterests: ['AI / Machine Learning', 'Data Analysis'], threshold: 65,
    projects: ['Run a full EDA (exploratory data analysis) on an open dataset', 'Build and compare 3 ML models on the same problem, explain trade-offs', 'Write a Medium/blog-style report walking through your findings'] },
  { id: 'blockchain-developer', name: 'Blockchain Developer', icon: '⛓️', tagline: 'Builds decentralized systems and smart contracts.',
    requiredSkills: { 'C / C++': 2, 'JavaScript': 2, 'Cybersecurity': 2, 'Data Structures & Algorithms': 2 },
    relatedInterests: ['Blockchain'], threshold: 60,
    projects: ['Write and deploy a basic smart contract on a testnet (Solidity + Remix)', 'Build a simple decentralized voting or ledger app', 'Read and summarize how a real blockchain (Bitcoin/Ethereum) reaches consensus'] }
];

function computeMatches(skills, profile) {
  return CAREER_DB.map(career => {
    const entries = Object.entries(career.requiredSkills);
    const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
    const weightedSum = entries.reduce((sum, [name, w]) => sum + w * (skills[name] || 0), 0);
    const skillScore = weightedSum / totalWeight;

    const overlapInterests = career.relatedInterests.filter(i => profile.interests.includes(i));
    const interestScore = career.relatedInterests.length ? (overlapInterests.length / career.relatedInterests.length) * 100 : 0;
    const preferenceMatch = profile.careerPreference === career.id ? 100 : 0;

    const matchPercent = Math.round(skillScore * 0.55 + interestScore * 0.25 + preferenceMatch * 0.20);

    const requiredSkillList = entries
      .map(([name, weight]) => ({ name, weight, current: skills[name] || 0 }))
      .sort((a, b) => b.weight - a.weight);

    return {
      ...career, matchPercent,
      skillScore: Math.round(skillScore), interestScore: Math.round(interestScore),
      overlapInterests, requiredSkillList,
      missingSkills: requiredSkillList.filter(s => s.current < career.threshold),
      strongSkills: requiredSkillList.filter(s => s.current >= career.threshold)
    };
  }).sort((a, b) => b.matchPercent - a.matchPercent);
}

function generateWhyText(career, profile) {
  const reasons = [];
  if (profile.careerPreference === career.id) reasons.push(`You listed ${career.name} as your target career in the assessment.`);
  if (career.strongSkills.length) reasons.push(`Your strongest matching skills are ${career.strongSkills.slice(0, 3).map(s => s.name).join(', ')}.`);
  if (career.overlapInterests.length) reasons.push(`Your interest in ${career.overlapInterests.join(' and ')} lines up directly with this role.`);
  if (!career.strongSkills.length && !career.overlapInterests.length) reasons.push('This is more of a stretch match right now — the skills below would need focused work.');
  return reasons.join(' ');
}

/* Keywords the Resume Analyzer looks for, per skill. */
const SKILL_KEYWORDS = {
  'Java': ['java'],
  'Python': ['python'],
  'C / C++': ['c++', 'c programming', 'embedded c'],
  'JavaScript': ['javascript', ' js ', 'react', 'node.js', 'nodejs'],
  'SQL': ['sql', 'mysql', 'postgresql', 'database'],
  'Web Development': ['html', 'css', 'web development', 'frontend', 'front-end'],
  'Data Structures & Algorithms': ['data structures', 'algorithms', 'dsa'],
  'Machine Learning': ['machine learning', 'tensorflow', 'scikit', 'pytorch'],
  'Cybersecurity': ['cybersecurity', 'security', 'penetration', 'ethical hacking'],
  'Cloud Computing': ['aws', 'azure', 'cloud', 'gcp'],
  'Mobile App Development': ['android', 'flutter', 'react native', 'mobile app']
};
