// Generates public/llms-full.txt from data/*.json so the AI chatbot (and LLM crawlers) always see current data.
// Runs automatically before `npm run dev` and `npm run build` (see package.json "predev"/"prebuild").
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '..', '..');
const read = (file) => JSON.parse(readFileSync(join(root, 'data', file), 'utf8'));
const strip = (text = '') => text.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const seo = read('seo.json');
const profile = read('profile.json');
const skills = read('skills.json');
const experience = read('experience.json');
const projects = read('projects.json');
const faq = read('faq.json');

const years = Math.round((Date.now() - new Date(profile.careerStartDate)) / (365.25 * 24 * 3600 * 1000));
const site = seo.siteUrl;
const lines = [
  `# ${seo.name}`,
  '',
  `> ${seo.home.description}`,
  '',
  // "Profile" is always sent to the chatbot with every question (see ALWAYS_INCLUDE in the backend),
  // so keep the key facts here: current title, employer, location, experience.
  '## Profile',
  `- Name: ${seo.name}`,
  `- Current professional title: ${seo.jobTitle}`,
  `- Current employer: ${experience[0].company} (role: ${experience[0].role}, ${experience[0].duration})`,
  `- Location: ${profile.location}`,
  `- Professional experience: about ${years} years (since ${profile.careerStartDate.slice(0, 7)})`,
  '',
  profile.summary,
  '',
  '## Contact and profiles',
  `- Website: ${site}`,
  `- Resume: ${site}/resume (PDF: ${site}/vivek%20Resume.pdf)`,
  `- Machine-readable summary: ${site}/llms.txt`,
  '- LinkedIn: https://www.linkedin.com/in/vivek-parmar-0b10b4134/',
  '- GitHub: https://github.com/Vivekparmar999',
  '',
  '## Skills',
  `- Professional skills: ${skills.professional.join(', ')}`,
  `- Databases: ${skills.databases.join(', ')}`,
  `- Tools (CI/CD): ${skills.tools.join(', ')}`,
];
if (profile.certifications?.length) lines.push(`- Certifications: ${profile.certifications.join(', ')}`);

lines.push('', '## Experience');
for (const job of experience) {
  lines.push('', `### ${job.role} at ${job.company} (${job.duration})`, `Company website: ${job.companyUrl}`);
  for (const project of job.projects) {
    lines.push('', `#### ${job.company} project: ${project.name}${project.duration ? ` (${project.duration})` : ''}`);
    if (project.projectUrl) lines.push(`Project URL: ${project.projectUrl}`);
    lines.push(...project.highlights.map((highlight) => `- ${strip(highlight)}`));
  }
}

if (profile.education?.length) {
  lines.push('', '## Education');
  lines.push(...profile.education.map((edu) => `- ${Object.values(edu).join(', ')}`));
}

lines.push('', '## Personal projects');
for (const project of [...projects].sort((a, b) => b.priority - a.priority)) {
  lines.push('', `### ${project.title}`, strip(project.tagline), `Technologies: ${project.badges.join(', ')}`);
  if (project.demo_url) lines.push(`Live demo: ${project.demo_url}`);
  if (project.github_url) lines.push(`Source code: ${project.github_url}`);
}

if (faq?.length) {
  lines.push('', '## Frequently Asked Questions');
  for (const item of faq) {
    lines.push('', `### ${item.question}`, item.answer);
  }
}

writeFileSync(join(root, 'public', 'llms-full.txt'), `${lines.join('\n')}\n`);
console.log('Generated public/llms-full.txt');
