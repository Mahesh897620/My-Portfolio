// =============================================================================
//  data.js — Single source of truth for all portfolio content.
//  Update this file to reflect your personal information, skills, projects,
//  and experience. Components import from here so you only edit one place.
// =============================================================================

// ---------------------------------------------------------------------------
// PERSONAL INFO
// ---------------------------------------------------------------------------
export const personalInfo = {
  name: 'Mahesh Thatiparthi',
  title: 'AI & ML Developer | Co-founder @ Elder AI Swaram',
  tagline: 'Building intelligent applications at the intersection of AI and software engineering — co-founding Elder AI Swaram to transform elder care through AI.',
  email: 'thatiparthimahesh31@gmail.com',
  phone: '+91 6281885131',
  location: 'Rajkot, India',
  resumeUrl: '/resume.pdf',       // place your PDF at public/resume.pdf
  profileImage: '/images/profile.jpg', // place your photo at public/images/profile.jpg
  bio: [
    "Hi! I'm Mahesh Thatiparthi, a first-year B.Tech student specializing in AI & ML at Marwadi University, Rajkot, and Co-founder of Elder AI Swaram — a startup building AI-powered solutions for elder care.",
    "I work with Python, machine learning, and web technologies to build data-driven solutions and AI-powered applications, with a keen interest in NLP, generative AI, and prompt engineering.",
    "Beyond coding, I actively volunteer in AI education initiatives like Google AI ki Pathshala and Google AI Labs, engaging with the global AI research and industry community.",
  ],
  social: {
    github:   'https://github.com/Mahesh897620',
    linkedin: 'https://www.linkedin.com/in/mahesh-thatiparthi-8a9428315/',
  },
}

// ---------------------------------------------------------------------------
// ABOUT — STATS & WHAT I DO
// ---------------------------------------------------------------------------
export const aboutStats = [
  { value: '3+',   label: 'Projects Built',      icon: '🚀' },
  { value: '1+',   label: 'Years Experience',    icon: '💼' },
  { value: '1',    label: 'Startup Co-founded',  icon: '🏢' },
  { value: '2',    label: 'Volunteerships',      icon: '🤝' },
]

export const whatIDo = [
  {
    icon: '🤖',
    title: 'AI / ML Development',
    description: 'Developing AI-powered applications using machine learning, NLP, and generative AI techniques.',
  },
  {
    icon: '💡',
    title: 'Prompt Engineering',
    description: 'Crafting effective prompts and pipelines for large language models and generative AI systems.',
  },
  {
    icon: '🌐',
    title: 'Web Development',
    description: 'Designing responsive, accessible websites and web apps with HTML5, CSS3, and Python.',
  },
  {
    icon: '🎓',
    title: 'AI Education & Outreach',
    description: 'Volunteering in Google AI initiatives to make AI education accessible to students across India.',
  },
]

// ---------------------------------------------------------------------------
// NAVIGATION LINKS
// ---------------------------------------------------------------------------
export const navLinks = [
  { label: 'Home',         id: 'home'         },
  { label: 'About',        id: 'about'        },
  { label: 'Skills',       id: 'skills'       },
  { label: 'Projects',     id: 'projects'     },
  { label: 'GitHub',       id: 'github'       },
  { label: 'Experience',   id: 'experience'   },
  { label: 'Achievements', id: 'achievements' },
  { label: 'Contact',      id: 'contact'      },
]

// ---------------------------------------------------------------------------
// SKILLS
// ---------------------------------------------------------------------------
export const skills = [
  {
    category: 'Programming Languages',
    color: 'from-blue-500 to-cyan-400',
    colorHex: '#3b82f6',
    items: [
      { name: 'Python', level: 80, years: 1,   iconKey: 'python'     },
      { name: 'HTML5',  level: 85, years: 1,   iconKey: 'html5'      },
      { name: 'CSS3',   level: 80, years: 1,   iconKey: 'css3'       },
      { name: 'C',      level: 70, years: 1,   iconKey: 'c'          },
      { name: 'C++',    level: 65, years: 0.5, iconKey: 'cpp'        },
      { name: 'Java',   level: 60, years: 0.5, iconKey: 'java'       },
      { name: 'SQL',    level: 70, years: 1,   iconKey: 'postgresql' },
    ],
  },
  {
    category: 'AI / ML',
    color: 'from-violet-500 to-purple-400',
    colorHex: '#8b5cf6',
    items: [
      { name: 'Machine Learning',  level: 65, years: 1,   iconKey: 'sklearn'    },
      { name: 'NLP',               level: 70, years: 1,   iconKey: 'tensorflow' },
      { name: 'Prompt Engineering',level: 75, years: 1,   iconKey: 'openai'     },
      { name: 'AI Model Dev',      level: 65, years: 1,   iconKey: 'pytorch'    },
      { name: 'Google Colab',      level: 80, years: 1,   iconKey: 'python'     },
    ],
  },
  {
    category: 'Web Development',
    color: 'from-emerald-500 to-teal-400',
    colorHex: '#10b981',
    items: [
      { name: 'HTML5',              level: 85, years: 1,   iconKey: 'html5'      },
      { name: 'CSS3',               level: 80, years: 1,   iconKey: 'css3'       },
      { name: 'Responsive Design',  level: 78, years: 1,   iconKey: 'tailwind'   },
      { name: 'UI / UX Principles', level: 72, years: 1,   iconKey: 'figma'      },
    ],
  },
  {
    category: 'Tools & Platforms',
    color: 'from-orange-500 to-yellow-400',
    colorHex: '#f97316',
    items: [
      { name: 'Git',         level: 75, years: 1,   iconKey: 'git'    },
      { name: 'GitHub',      level: 78, years: 1,   iconKey: 'git'    },
      { name: 'VS Code',     level: 85, years: 1,   iconKey: 'vite'   },
      { name: 'Google Colab',level: 80, years: 1,   iconKey: 'python' },
      { name: 'SQL (RDBMS)', level: 70, years: 1,   iconKey: 'postgresql' },
    ],
  },
]

// ---------------------------------------------------------------------------
// PROJECTS
// ---------------------------------------------------------------------------
export const projects = [
  {
    id: 1,
    title: 'AI Multi-Poetry Generator',
    category: 'AI',
    description:
      'An AI-powered application that generates poems in multiple styles and forms using natural language processing and generative AI techniques.',
    longDescription:
      'Built with Python, this project leverages NLP and prompt engineering strategies to produce contextually varied poetic outputs across different styles. Demonstrates a practical generative AI pipeline from prompt design to output post-processing.',
    challenges: [
      'Engineering prompts that consistently produce varied and stylistically distinct poetic forms.',
      'Handling edge cases in NLP output to ensure coherent, readable results across styles.',
    ],
    impact: [
      { metric: 'Multi-style', label: 'Poetry generation' },
      { metric: 'NLP',        label: 'Powered pipeline' },
    ],
    tags: ['Python', 'NLP', 'Generative AI', 'Prompt Engineering'],
    liveUrl: '',
    repoUrl: 'https://github.com/Mahesh897620',
    image: '',
    gradient: 'from-violet-600 to-purple-500',
    featured: true,
  },
  {
    id: 2,
    title: 'Tourism Website',
    category: 'Web',
    description:
      'A fully responsive tourism information website built with HTML and CSS, focused on UI/UX principles and cross-device compatibility.',
    longDescription:
      'Designed and developed a responsive tourism platform that showcases destinations with rich visual layouts. Emphasis was placed on accessibility, semantic HTML, and a seamless mobile-first browsing experience.',
    challenges: [
      'Achieving consistent cross-browser and cross-device layouts using only HTML5 and CSS3.',
      'Balancing visual richness with fast load times by optimising assets and CSS.',
    ],
    impact: [
      { metric: 'Responsive', label: 'Mobile-first design' },
      { metric: 'WCAG',       label: 'Accessibility focus' },
    ],
    tags: ['HTML5', 'CSS3', 'Responsive Design', 'UI / UX'],
    liveUrl: '',
    repoUrl: 'https://github.com/Mahesh897620',
    image: '',
    gradient: 'from-blue-600 to-cyan-500',
    featured: true,
  },
  {
    id: 3,
    title: 'Food Ordering Website',
    category: 'Web',
    description:
      'A dynamic food ordering web application with interactive UI components for menu navigation, item selection, and order display.',
    longDescription:
      'Built with HTML and CSS, this project implements front-end logic for a complete food ordering flow — browsing menus, selecting items, and reviewing orders — with a clean and intuitive interface.',
    challenges: [
      'Structuring interactive menu state and order flow using only front-end technologies.',
      'Ensuring a consistent and accessible UI across varying screen sizes.',
    ],
    impact: [
      { metric: 'Interactive', label: 'UI components' },
      { metric: 'Full',        label: 'Ordering flow' },
    ],
    tags: ['HTML5', 'CSS3', 'JavaScript', 'UI Design'],
    liveUrl: '',
    repoUrl: 'https://github.com/Mahesh897620',
    image: '',
    gradient: 'from-emerald-600 to-teal-500',
    featured: true,
  },
]

// ---------------------------------------------------------------------------
// EXPERIENCE
// ---------------------------------------------------------------------------
export const experience = [
  {
    id: 1,
    role: 'Co-founder',
    company: 'Elder AI Swaram',
    companyUrl: '',
    location: 'India',
    startDate: '2025-01-01',
    endDate: null,           // null = "Present"
    type: 'Startup',
    description:
      'Co-founded Elder AI Swaram, a startup focused on developing AI-powered solutions to improve the quality of life for the elderly through intelligent, compassionate technology.',
    highlights: [
      'Driving the vision and product direction for an AI-first elder care platform.',
      'Building AI/ML models and pipelines tailored to the needs of elderly users.',
      'Leading technology decisions, from architecture to deployment.',
    ],
    technologies: ['Python', 'AI / ML', 'NLP', 'Prompt Engineering', 'Product Development'],
  },
  {
    id: 1,
    role: 'Volunteer',
    company: 'Google AI Labs 2026',
    companyUrl: '',
    location: 'India',
    startDate: '2026-01-01',
    endDate: '2026-03-01',
    type: 'Volunteer',
    description:
      'Participated as a volunteer at Google AI Labs 2026, gaining exposure to cutting-edge AI research and industry practices in artificial intelligence.',
    highlights: [
      'Engaged with AI professionals and researchers from across the industry.',
      'Built knowledge of real-world AI model deployment and engineering practices.',
      'Networked with the global AI/ML community and gained insight into frontier research.',
    ],
    technologies: ['AI', 'Machine Learning', 'Industry Practices', 'Research'],
  },
  {
    id: 2,
    role: 'Volunteer',
    company: 'Google AI ki Pathshala',
    companyUrl: '',
    location: 'India',
    startDate: '2026-01-01',
    endDate: '2026-03-01',
    type: 'Volunteer',
    description:
      "Volunteered with Google's AI ki Pathshala initiative, aimed at making AI education accessible to students across India.",
    highlights: [
      'Supported delivery of AI and machine learning awareness sessions for students.',
      'Helped participants understand foundational AI and ML concepts.',
      'Assisted in organising and facilitating program activities to foster future-ready AI learners.',
    ],
    technologies: ['AI Education', 'Machine Learning', 'Community Building', 'Outreach'],
  },
]

// ---------------------------------------------------------------------------
// EDUCATION
// ---------------------------------------------------------------------------
export const education = [
  {
    id: 1,
    degree: 'B.Tech — Computer Science & Engineering (AI & ML)',
    institution: 'Marwadi University',
    institutionUrl: 'https://www.marwadiuniversity.ac.in',
    location: 'Rajkot, Gujarat, India',
    startDate: '2024-07-01',
    endDate: '2028-05-31',
    grade: 'In Progress',
    highlights: [
      'Specialization in Artificial Intelligence and Machine Learning.',
      'Coursework: Data Structures, OOP, Python Programming, Database Management, Web Technologies.',
      'Expected Graduation: 2028.',
    ],
  },
]

// ---------------------------------------------------------------------------
// TESTIMONIALS
// ---------------------------------------------------------------------------
export const testimonials = [
  {
    id: 1,
    name: 'Add your testimonials',
    designation: 'e.g. Professor / Peer / Mentor',
    company: 'Marwadi University',
    avatar: 'https://i.pravatar.cc/120?img=1',
    rating: 5,
    quote:
      'Update this section with real recommendations from professors, peers, or mentors who can speak to your AI/ML skills and collaborative spirit.',
  },
]

// ---------------------------------------------------------------------------
// ACHIEVEMENTS  (Certifications · Hackathons · Awards)
//
// category  — 'Certification' | 'Hackathon' | 'Award'
// gradient  — Tailwind from-*/to-*  (used for the card face background)
// icon      — emoji shown prominently on the front
// verifyUrl — credential / result page URL  ('' = hide Verify button)
// ---------------------------------------------------------------------------
export const achievements = [
  // ── Volunteering Recognition ──────────────────────────────────────────────
  {
    id: 1,
    category: 'Award',
    title: 'Volunteer — Google AI Labs 2026',
    issuer: 'Google',
    date: '2026',
    icon: '🤖',
    gradient: 'from-blue-600 to-cyan-400',
    skills: ['AI Research', 'Machine Learning', 'Networking', 'Industry Exposure'],
    verifyUrl: '',
    height: 280,
  },
  {
    id: 2,
    category: 'Award',
    title: 'Volunteer — Google AI ki Pathshala 2026',
    issuer: 'Google',
    date: '2026',
    icon: '🎓',
    gradient: 'from-emerald-500 to-teal-400',
    skills: ['AI Education', 'Community Outreach', 'Session Facilitation', 'ML Awareness'],
    verifyUrl: '',
    height: 270,
  },
  // ── Education ─────────────────────────────────────────────────────────────
  {
    id: 3,
    category: 'Award',
    title: 'B.Tech CSE (AI & ML) — Marwadi University',
    issuer: 'Marwadi University, Rajkot',
    date: '2024 – 2028',
    icon: '🏛️',
    gradient: 'from-violet-600 to-purple-400',
    skills: ['AI & ML Specialization', 'Data Structures', 'OOP', 'Python', 'Web Technologies'],
    verifyUrl: 'https://www.marwadiuniversity.ac.in',
    height: 290,
  },
  // ── Certifications (add your real ones below) ─────────────────────────────
  {
    id: 4,
    category: 'Certification',
    title: 'Add your certifications here',
    issuer: 'e.g. Coursera / Google / NPTEL',
    date: '2025',
    icon: '📜',
    gradient: 'from-orange-500 to-yellow-400',
    skills: ['Update with your actual certification skills'],
    verifyUrl: '',
    height: 260,
  },
]

// ---------------------------------------------------------------------------
// SERVICES / WHAT I OFFER  (optional section)
// ---------------------------------------------------------------------------
export const services = [
  {
    id: 1,
    title: 'Web Development',
    description:
      'End-to-end web applications with React, Node.js, and modern tooling.',
    icon: '💻',
  },
  {
    id: 2,
    title: 'UI / UX Design',
    description:
      'User-centred interfaces that are intuitive, accessible, and beautiful.',
    icon: '🎨',
  },
  {
    id: 3,
    title: 'API Development',
    description:
      'RESTful and GraphQL APIs built for performance and developer experience.',
    icon: '⚡',
  },
  {
    id: 4,
    title: 'Code Review & Mentoring',
    description:
      'Helping teams improve code quality and accelerate developer growth.',
    icon: '🧑‍🏫',
  },
]
