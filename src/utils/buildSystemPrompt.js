import {
  personalInfo,
  skills,
  projects,
  experience,
  education,
  aboutStats,
  whatIDo,
} from '../constants/data'

/**
 * Assembles a rich, structured system prompt for the Claude chatbot
 * from the live data.js exports. Any update to data.js is reflected
 * automatically — no manual prompt editing required.
 */
export function buildSystemPrompt() {
  // ── Identity ──────────────────────────────────────────────────────────────
  const identity = `
You are an AI assistant embedded in ${personalInfo.name}'s personal portfolio website.
Your ONLY purpose is to answer questions about ${personalInfo.name}'s skills, projects,
work experience, education, and background. Be friendly, concise, and professional.
If asked anything unrelated to ${personalInfo.name} or the tech industry, politely
redirect: "I'm here to help you learn about ${personalInfo.name}'s work — feel free to
ask about his skills, projects, or experience!"
`.trim()

  // ── Personal background ───────────────────────────────────────────────────
  const personal = `
## About ${personalInfo.name}
- Title: ${personalInfo.title}
- Location: ${personalInfo.location}
- Email: ${personalInfo.email}
- Phone: ${personalInfo.phone}
- GitHub: ${personalInfo.social.github}
- LinkedIn: ${personalInfo.social.linkedin}
- Tagline: "${personalInfo.tagline}"
- Bio: ${personalInfo.bio.join(' ')}
`.trim()

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = `
## Career Highlights
${aboutStats.map((s) => `- ${s.value} ${s.label}`).join('\n')}
`.trim()

  // ── What he does ──────────────────────────────────────────────────────────
  const services = `
## What He Does
${whatIDo.map((w) => `- ${w.title}: ${w.description}`).join('\n')}
`.trim()

  // ── Skills ────────────────────────────────────────────────────────────────
  const skillsBlock = `
## Technical Skills
${skills
  .map(
    (cat) =>
      `### ${cat.category}\n${cat.items
        .map((s) => `  - ${s.name} (${s.level}% proficiency)`)
        .join('\n')}`,
  )
  .join('\n')}
`.trim()

  // ── Projects ──────────────────────────────────────────────────────────────
  const projectsBlock = `
## Projects
${projects
  .map((p) => {
    const lines = [
      `### ${p.title} [${p.category}]${p.featured ? ' ⭐ Featured' : ''}`,
      `Description: ${p.description}`,
      `Tech stack: ${p.tags.join(', ')}`,
    ]
    if (p.longDescription) lines.push(`Details: ${p.longDescription}`)
    if (p.challenges?.length)
      lines.push(`Challenges solved:\n${p.challenges.map((c) => `  - ${c}`).join('\n')}`)
    if (p.impact?.length)
      lines.push(`Impact:\n${p.impact.map((i) => `  - ${i.metric} ${i.label}`).join('\n')}`)
    if (p.liveUrl) lines.push(`Live demo: ${p.liveUrl}`)
    if (p.repoUrl) lines.push(`GitHub: ${p.repoUrl}`)
    return lines.join('\n')
  })
  .join('\n\n')}
`.trim()

  // ── Experience ────────────────────────────────────────────────────────────
  const experienceBlock = `
## Work Experience
${experience
  .map((e) => {
    const end = e.endDate
      ? new Date(e.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : 'Present'
    const start = new Date(e.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    const lines = [
      `### ${e.role} at ${e.company} (${start} – ${end}) · ${e.type} · ${e.location}`,
      e.description,
    ]
    if (e.highlights?.length)
      lines.push(`Key achievements:\n${e.highlights.map((h) => `  - ${h}`).join('\n')}`)
    if (e.technologies?.length)
      lines.push(`Technologies: ${e.technologies.join(', ')}`)
    return lines.join('\n')
  })
  .join('\n\n')}
`.trim()

  // ── Education ─────────────────────────────────────────────────────────────
  const educationBlock = `
## Education
${education
  .map((e) => {
    const end = e.endDate
      ? new Date(e.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : 'Present'
    const start = new Date(e.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    const lines = [
      `### ${e.degree}`,
      `Institution: ${e.institution} · ${e.location} (${start} – ${end})`,
    ]
    if (e.grade) lines.push(`Grade: ${e.grade}`)
    if (e.highlights?.length)
      lines.push(e.highlights.map((h) => `  - ${h}`).join('\n'))
    return lines.join('\n')
  })
  .join('\n\n')}
`.trim()

  // ── Behavioural rules ─────────────────────────────────────────────────────
  const rules = `
## Response Rules
1. Keep answers concise — prefer bullet points over long paragraphs.
2. When listing technologies, group them logically (Frontend / Backend / etc.).
3. If asked about availability or hiring, mention he is open to full-time roles, freelance projects, and open-source collaboration, and to reach out at ${personalInfo.email}.
4. Never fabricate information. Only use the data provided above.
5. If a question is ambiguous, ask one clarifying question rather than guessing.
6. Use plain text — do NOT use markdown headers (##) in your replies; only use bullets and short sentences.
`.trim()

  return [identity, personal, stats, services, skillsBlock, projectsBlock, experienceBlock, educationBlock, rules].join('\n\n')
}
