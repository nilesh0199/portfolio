export interface ProjectItem {
  slug: string;
  title: string;
  shortLabel: string;
  tagline: string;
  summary: string;
  details?: string;
  highlights?: string[];
  year: string;
  language: string;
  highlight?: string;
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
  videoUrl?: string;
  coverImage?: string;
  featured: boolean;
  pattern: 'checker' | 'dots' | 'grid' | 'lines';
  accent: string;
  motif: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  credential: string;
  period: string;
  location?: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  role: string;
  date: string;
  badge: string;
  badgeColor: string;
  summary: string;
  tags?: string[];
  url?: string;
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url?: string;
  featured?: boolean;
  kind?: 'certification' | 'participation';
}

export interface EventItem {
  id: string;
  title: string;
  detail: string;
  date: string;
}

export interface FocusItem {
  label: string;
  value: string;
}

export interface StackGroup {
  category: string;
  items: string[];
}

export interface NoteItem {
  title: string;
  source: string;
  date: string;
  url: string;
  kind: 'article' | 'demo';
}

export interface SocialLink {
  id: 'email' | 'github' | 'linkedin' | 'x' | 'dev';
  label: string;
  handle: string;
  href: string;
  external: boolean;
}

export const PROFILE = {
  name: 'Nilesh H. Thipe',
  shortName: 'Nilesh Thipe',
  username: 'nilesh0199',
  domain: 'nileshterminal.dev',
  role: 'BCA Student · AI & Backend Builder',
  location: 'Nagpur, India',
  timezone: 'Asia/Kolkata',
  email: 'nileshthipe123@gmail.com',
  avatarUrl: '/avatar.webp',
  githubUrl: 'https://github.com/nilesh0199',
  linkedinUrl: 'https://www.linkedin.com/in/nilesh-h-thipe-372291253/',
  xUrl: 'https://x.com/Nileshthipe19',
  devUrl: 'https://dev.to/nileshthipe',
  bio: 'Second-year BCA student in Nagpur building AI agents, backend systems, and practical web tools. Focused on cloud, cybersecurity, and shipping fast.',
  aboutParagraphs: [
    'I am a second-year BCA student at GH Raisoni University, Nagpur, and an aspiring software developer with a strong interest in cybersecurity, cloud technologies, agentic AI, and problem solving. I enjoy understanding how systems work under the hood and turning rough ideas into working prototypes.',
    'Across Python, TypeScript/JavaScript, C, C++, SQL, Git, Google Cloud, and AWS, I learn by shipping—actively participating in hackathons, open-source programs, technical workshops, and coding challenges.',
  ],
  resumePath: '', // Drop a PDF at public/resume.pdf and set '/resume.pdf' to link it directly
  version: 'v1.0.0',
  lastUpdated: 'Dec 22, 2026',
  fallbackContributions: {
    total: 652,
    activeDays: 71,
    longestStreak: 19,
  },
} as const;

export const SOCIALS: SocialLink[] = [
  {
    id: 'email',
    label: 'Email',
    handle: 'nileshthipe123@gmail.com',
    href: 'mailto:nileshthipe123@gmail.com',
    external: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: '@nilesh0199',
    href: 'https://github.com/nilesh0199',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'nilesh-h-thipe',
    href: 'https://www.linkedin.com/in/nilesh-h-thipe-372291253/',
    external: true,
  },
  {
    id: 'x',
    label: 'X',
    handle: '@Nileshthipe19',
    href: 'https://x.com/Nileshthipe19',
    external: true,
  },
  {
    id: 'dev',
    label: 'DEV',
    handle: '@nileshthipe',
    href: 'https://dev.to/nileshthipe',
    external: true,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'clearhale',
    title: 'ClearHale',
    shortLabel: 'CLEARHALE',
    tagline: 'Tracks local air quality with safe indoor tips, using live data and Next.js.',
    summary:
      "Built an interactive smog guide with Next.js and TypeScript that pulls live OpenAQ v3 readings, applies CPCB breakpoint modeling, and computes CADR-based indoor air protection guidance. Scored 97.19/100 in Hack2Skill PromptWars Challenge 6.",
    details:
      "Pairs live OpenAQ v3 station data and Open-Meteo weather context with Groq and Gemini so families navigating India's winter smog get practical, easy-to-follow indoor air protection advice instead of raw numbers.",
    highlights: [
      'Live OpenAQ v3 air readings with Open-Meteo weather context',
      'CPCB breakpoint modeling and CADR-based indoor protection tips',
      'Scored 97.19/100 in Hack2Skill PromptWars Challenge 6',
    ],
    year: 'Dec 2026',
    language: 'TypeScript',
    highlight: '97.19/100 · PromptWars #6',
    stack: ['TypeScript', 'Next.js', 'OpenAQ v3', 'CPCB', 'CADR'],
    repoUrl: 'https://github.com/nilesh0199/ClearHale',
    liveUrl: 'https://clearhale-vercel.vercel.app/',
    videoUrl: 'https://www.youtube.com/watch?v=lGcJ2hVKRLY',
    coverImage: '/projects/clearhale.webp',
    featured: true,
    pattern: 'dots',
    accent: '#22c55e',
    motif: 'AQI · PM2.5',
  },
  {
    slug: 'winter-hacks',
    title: 'Secret Santa, Sorted',
    shortLabel: 'SANTA.SH',
    tagline: "Draws secret gift pairs so even the host can't peek — built in Next.js on AWS.",
    summary:
      'Built with Team Bugging Bad for WeMakeDevs × AWS Winter Hacks using Next.js 15 and TypeScript. Enforces pairing exclusions while keeping matches blind even from the organizer, containerized and deployed on AWS ECS.',
    details:
      'Designed so groups can run fair gift exchanges without relying on the host to manually shuffle names — exclusion constraints prevent invalid pairings while containerized AWS ECS hosting keeps the exchange live.',
    highlights: [
      'Built with Team Bugging Bad for WeMakeDevs × AWS Winter Hacks',
      'Constraint-aware pairing exclusions with organizer-blind draws',
      'Containerized Next.js 15 app running on AWS ECS',
    ],
    year: 'Dec 2026',
    language: 'TypeScript',
    highlight: 'WeMakeDevs × AWS',
    stack: ['Next.js 15', 'TypeScript', 'AWS ECS'],
    repoUrl: 'https://github.com/nilesh0199/winter-hacks',
    liveUrl: 'https://se-fa4a1739adc3467198c1d7e12df6b227.ecs.ap-southeast-2.on.aws',
    videoUrl: 'https://www.youtube.com/watch?v=2oOvU4MXZXw',
    coverImage: '/projects/winter-hacks.webp',
    featured: true,
    pattern: 'checker',
    accent: '#38bdf8',
    motif: 'BUGGING BAD',
  },
  {
    slug: 'metromarg',
    title: 'MetroMarg',
    shortLabel: 'METROMARG',
    tagline: 'Finds alternate Delhi Metro routes during closures using FalkorDB and Gemini.',
    summary:
      'Solo Graph Hacks Track 1 entry written in Python using FalkorDB and Gemini to model Delhi Metro station closures, surface alternate routes toward Jantar Mantar, and expose the underlying Cypher queries.',
    details:
      'Represents the Delhi Metro network as a live graph so both commuters and reviewers can trace not just the rerouted path around closed stations, but also the exact Cypher query that computed it.',
    highlights: [
      'Solo Graph Hacks Track 1 build written in Python',
      'Models station closures and reroutes toward Jantar Mantar',
      'Uses FalkorDB and Gemini while exposing the Cypher queries',
    ],
    year: 'Nov 2026',
    language: 'Python',
    highlight: 'Graph Hacks · FalkorDB',
    stack: ['Python', 'FalkorDB', 'Gemini', 'Cypher'],
    repoUrl: 'https://github.com/nilesh0199/MetroMarg-GraphHacks-2026',
    liveUrl: 'https://metromarg-graphhacks-2026.onrender.com/',
    videoUrl: 'https://youtu.be/gkXa_tMcAOI',
    coverImage: '/projects/metromarg.webp',
    featured: true,
    pattern: 'lines',
    accent: '#f59e0b',
    motif: 'CYPHER GRAPH',
  },
  {
    slug: 'aayojan-ace',
    title: 'Aayojan Ace',
    shortLabel: 'AAYOJAN',
    tagline: 'Plans events and adjusts schedules for budget changes using Gemini and Firebase.',
    summary:
      'Built an event orchestration platform in Next.js and TypeScript for PromptWars Virtual Challenge 5, pairing Gemini with Firebase to dynamically re-plan schedules around budget or timeline changes.',
    details:
      'Built for culture-aware event planning so organizers can adapt schedules smoothly whenever budgets tighten or timelines shift, with Firebase keeping plans synced and Gemini recalculating tasks.',
    highlights: [
      'Entry for Hack2Skill PromptWars Virtual Challenge 5',
      'Culture-aware event orchestration that adapts to changes',
      'Powered by Next.js, TypeScript, Gemini, and Firebase',
    ],
    year: 'Nov 2026',
    language: 'TypeScript',
    highlight: 'PromptWars #5',
    stack: ['Next.js', 'TypeScript', 'Gemini', 'Firebase'],
    repoUrl: 'https://github.com/nilesh0199/ayojan_ace_promptwars_virtual_challenge5',
    liveUrl: 'https://ayojan-ace.vercel.app/',
    videoUrl: 'https://youtu.be/MADncJBkCgo',
    coverImage: '/projects/aayojan-ace-hero.webp',
    featured: true,
    pattern: 'checker',
    accent: '#34d399',
    motif: 'EVENT AI',
  },
  {
    slug: 'offerclara',
    title: 'OfferClara',
    shortLabel: 'OFFERCLARA',
    tagline: 'Checks job offers for scams while hiding private details · $100 prize.',
    summary:
      'Won a $100 prize in No Hands: The Wispr Challenge (WeMakeDevs × Wispr Flow) with a zero-sign-in review tool in TypeScript. Flags suspicious internship fees or clauses while masking personal details client-side before AI review.',
    details:
      'Built around low friction and privacy for students checking offer letters: there is no account wall, sensitive personal information is masked directly in the browser before AI review, and risky clauses are flagged plainly.',
    highlights: [
      '$100 prize winner — No Hands: The Wispr Challenge (WeMakeDevs × Wispr Flow)',
      'Zero-sign-in review flow flagging suspicious fees or clauses',
      'Client-side masking protects personal details before AI review',
    ],
    year: 'Oct 2026',
    language: 'TypeScript',
    highlight: '$100 Prize · Wispr Flow × WeMakeDevs',
    stack: ['TypeScript', 'Client-side Masking', 'AI Review'],
    repoUrl: 'https://github.com/nilesh0199/OfferClara-WisprFlow-Hackathon',
    liveUrl: 'https://offerclara-wisprflow.vercel.app/',
    videoUrl: 'https://youtu.be/uXINb5E6vwg',
    coverImage: '/projects/offerclara-hero.webp',
    featured: true,
    pattern: 'grid',
    accent: '#a78bfa',
    motif: 'NO SIGN-IN',
  },
  {
    slug: 'labellens',
    title: 'LabelLens',
    shortLabel: 'LABELLENS',
    tagline: 'Scans product labels to check legal rules using Cloud Vision and Gemini.',
    summary:
      'Smart India Hackathon 2026 (SIH26034) enforcement platform built with Next.js and Supabase, combining Google Cloud Vision OCR with structured Gemini validation to audit Indian packaged commodity labels.',
    details:
      'Shortlisted in the Top 60 at the GHRSTU internal hackathon for SIH26034. Turns packaged product label images into structured Legal Metrology compliance checks using OCR extraction and Gemini-backed rule validation.',
    highlights: [
      'Top 60 shortlisted at GHRSTU internal hackathon (SIH26034)',
      'Audits Indian packaged commodity labels for Legal Metrology rules',
      'Google Cloud Vision OCR paired with Gemini validation on Supabase',
    ],
    year: 'Sep 2026',
    language: 'JavaScript',
    highlight: 'SIH26034',
    stack: ['Next.js', 'Supabase', 'Cloud Vision', 'Gemini'],
    repoUrl: 'https://github.com/nilesh0199/LabelLens',
    videoUrl: 'https://www.youtube.com/watch?v=ipgaAOk-3Lc',
    coverImage: '/projects/labellens.webp',
    featured: true,
    pattern: 'dots',
    accent: '#fb7185',
    motif: 'SIH 2026',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'ghru',
    institution: 'GH Raisoni University',
    credential: 'Bachelor of Computer Applications',
    period: 'Jul 2025 – May 2028',
    location: 'Nagpur',
  },
  {
    id: 'sprsjc',
    institution: 'Shri Prabhu Ramchandra Science Jr College',
    credential: 'Higher Secondary (Science)',
    period: '2023 – 2025',
  },
  {
    id: 'avn',
    institution: 'Ambuja Vidya Niketan, Upparwahi',
    credential: 'Schooling',
    period: '2010 – 2023',
  },
];

export const TIMELINE: TimelineItem[] = [
  {
    id: 'nvidia-6g',
    title: 'NVIDIA 6G Developer Program',
    role: 'Program Member · AI & Wireless Networks',
    date: 'Dec 2026',
    badge: 'NV',
    badgeColor: '#84cc16',
    summary:
      'Joined the NVIDIA 6G Developer Program to explore AI, next-generation wireless technologies, and intelligent networks.',
    tags: ['AI', '6G', 'Networking'],
  },
  {
    id: 'clearhale-pw6',
    title: 'PromptWars Challenge 6',
    role: 'ClearHale · 97.19/100',
    date: 'Dec 2026',
    badge: 'CH',
    badgeColor: '#22c55e',
    summary:
      'Built ClearHale for Hack2Skill PromptWars Challenge 6, delivering hyperlocal air-quality intelligence backed by OpenAQ v3, Open-Meteo, Groq, and Gemini.',
    tags: ['TypeScript', 'OpenAQ v3', 'Gemini'],
    url: 'https://github.com/nilesh0199/ClearHale',
  },
  {
    id: 'winter-hacks',
    title: 'WeMakeDevs × AWS Winter Hacks',
    role: 'Team Bugging Bad · Secret Santa, Sorted',
    date: 'Dec 2026',
    badge: 'WH',
    badgeColor: '#38bdf8',
    summary:
      'Shipped a constraint-aware, organizer-blind gift exchange platform in Next.js 15 deployed on AWS ECS.',
    tags: ['Next.js 15', 'AWS ECS'],
    url: 'https://github.com/nilesh0199/winter-hacks',
  },
  {
    id: 'promptwars-offline',
    title: 'PromptWars — Build with AI (SVPCET)',
    role: 'Top 50 · 90.28/100 · Perspectra',
    date: 'Oct 2026',
    badge: 'PW',
    badgeColor: '#c084fc',
    summary:
      'Invite-only 3-hour offline hackathon (400+ registrations, 200 shortlisted) by Hack2skill & GDG Cloud Nagpur. Built Perspectra solo.',
    tags: ['TypeScript', 'AI Reasoning'],
    url: 'https://github.com/nilesh0199/nileshthipe_promptwars',
  },
  {
    id: 'wispr-flow-offerclara',
    title: 'No Hands: The Wispr Challenge (WeMakeDevs × Wispr Flow)',
    role: '$100 Prize Winner · OfferClara',
    date: 'Oct 2026',
    badge: 'WF',
    badgeColor: '#a78bfa',
    summary:
      'Won a $100 prize with OfferClara, a zero-sign-in job offer red-flag checker built in TypeScript with client-side personal detail masking before AI review.',
    tags: ['TypeScript', 'Privacy', 'AI Review'],
    url: 'https://github.com/nilesh0199/OfferClara-WisprFlow-Hackathon',
  },
  {
    id: 'sih-2026',
    title: 'Smart India Hackathon 2026',
    role: 'Top 60 Shortlisted · SIH26034 · LabelLens',
    date: 'Sep 2026',
    badge: 'SI',
    badgeColor: '#fb7185',
    summary:
      'Shortlisted in Top 60 at the GHRSTU internal hackathon with LabelLens — a Legal Metrology compliance checker built with Next.js, Supabase, Cloud Vision, and Gemini.',
    tags: ['Next.js', 'Supabase', 'Cloud Vision'],
    url: 'https://github.com/nilesh0199/LabelLens',
  },
  {
    id: 'cloud-arcade',
    title: 'Google Cloud Arcade',
    role: 'Legend Tier · 121 Arcade Points',
    date: 'Aug 2026',
    badge: 'GC',
    badgeColor: '#34d399',
    summary:
      'Completed hands-on Google Cloud Arcade labs to achieve Legend Tier with 121 Arcade Points (completed Aug 11, 2026).',
    tags: ['Google Cloud', 'Labs'],
  },
  {
    id: 'gssoc-2026',
    title: 'GirlScript Summer of Code (GSSoC 2026)',
    role: 'Open-Source Contributor',
    date: 'May–Aug 2026',
    badge: 'GS',
    badgeColor: '#fb923c',
    summary:
      'Contributed to real-world open-source repositories through issue solving, pull requests, and collaborative development.',
    tags: ['Open Source', 'Git', 'PRs'],
  },
  {
    id: 'techkrunch-2026',
    title: 'TechKrunch 2026 — Brain Bytes Quiz',
    role: '1st Place (Solo) · GHRCEMN Nagpur',
    date: 'Apr 2026',
    badge: 'TK',
    badgeColor: '#facc15',
    summary:
      'Competed solo across 3 rounds (MCQs, flash code, rapid fire) covering Programming, OS, DSA, and DBMS to win 1st place and cash prize against senior teams.',
    tags: ['DSA', 'OS', 'DBMS'],
  },
  {
    id: 'technoquest-2026',
    title: 'Technoquest 2026',
    role: '2nd Place · 30+ Teams · GHRSTU',
    date: 'Feb 2026',
    badge: 'TQ',
    badgeColor: '#f59e0b',
    summary:
      'Placement-style BCA department competition spanning coding, aptitude, error analysis, and tech quiz against seniors and 30+ teams.',
    tags: ['Coding', 'Problem Solving'],
  },
];

export const FOCUS_AREAS: FocusItem[] = [
  { label: 'Core focus', value: 'Backend engineering, agentic AI & cloud infrastructure' },
  { label: 'Exploring', value: 'DSA in Python, PostgreSQL/Supabase, Linux internals & web security' },
  { label: 'Programs', value: 'NVIDIA 6G Dev Program, Google Cloud Arcade (Legend), GSSoC ’26' },
  { label: 'Open to', value: 'Hackathons, internships, AI tools & open-source collaboration' },
];

export const EVENTS: EventItem[] = [
  {
    id: 'acdngp26',
    title: 'AWS Community Day Nagpur 2026',
    detail: 'Persistent Systems · AWS User Group Nagpur',
    date: 'Sep 2026',
  },
  {
    id: 'bisag-n',
    title: 'Industrial Visit — BISAG-N, Gandhinagar',
    detail: 'Space applications, AI & geo-informatics sessions',
    date: 'Sep 2026',
  },
  {
    id: 'einfochips',
    title: 'Industrial Visit — eInfochips, Ahmedabad',
    detail: 'DevOps & end-to-end engineering exposure',
    date: '2026',
  },
  {
    id: 'aws-lambda',
    title: 'Serverless Applications with AWS Lambda',
    detail: 'Session by AWS Student Builder Group IGDTUW',
    date: '2026',
  },
  {
    id: 'devfest-2025',
    title: 'Google DevFest Nagpur 2025',
    detail: 'Think Track · GenAI, AI agents & on-device inference',
    date: 'Dec 2025',
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'tcs-cyber',
    title: 'Tata Cybersecurity Analyst Job Simulation',
    issuer: 'Forage',
    date: 'Jun 2026',
    url: 'https://www.theforage.com/completion-certificates/ifobHAoMjQs9s6bKS/gmf3ypEXBj2wvfQWC_ifobHAoMjQs9s6bKS_68e268adaf8a91203cc9670a_1781520990410_completion_certificate.pdf',
    featured: true,
    kind: 'certification',
  },
  {
    id: 'geekstreak60',
    title: '60 Day POTD Challenge (#GeekStreak60)',
    issuer: 'GeeksforGeeks × NPCI',
    date: 'May 2026',
    kind: 'certification',
  },
  {
    id: 'genai-academy',
    title: 'Google Cloud Gen AI Academy (APAC Cohort 1)',
    issuer: 'Hack2skill',
    date: 'Apr 2026',
    url: 'https://certificate.hack2skill.com/verify/2026H2S04GCGENAIAPACC1-P01902',
    featured: true,
    kind: 'certification',
  },
  {
    id: 'sql-letsupgrade',
    title: 'Advanced SQL Set Operations Essentials',
    issuer: 'LetsUpgrade',
    date: 'Feb 2026',
    url: 'https://verify.letsupgrade.in/certificate/LUESOFEB12623',
    featured: true,
    kind: 'certification',
  },
  {
    id: 'git-letsupgrade',
    title: 'Git & GitHub Bootcamp',
    issuer: 'LetsUpgrade',
    date: 'Feb 2026',
    url: 'https://verify.letsupgrade.in/certificate/LUEGGFEB126136',
    featured: true,
    kind: 'certification',
  },
  {
    id: 'copilot-wilco',
    title: 'GitHub Copilot Prompt Quest',
    issuer: 'Wilco',
    date: 'Jan 2026',
    kind: 'certification',
  },
];

export const PARTICIPATION_CERTIFICATES: CredentialItem[] = [
  {
    id: 'aws-kdkce',
    title: 'Local Code to Live URL — AWS Workshop',
    issuer: 'GFG KDKCE × AWS UG Nagpur',
    date: 'Mar 2026',
    kind: 'participation',
  },
  {
    id: 'be10x-ai',
    title: 'AI Tools Workshop',
    issuer: 'Be10x',
    date: 'Feb 2026',
    url: 'https://certx.in/certificate/0270772f-3809-4400-b29b-1e1c61cd09971024855',
    kind: 'participation',
  },
  {
    id: 'devfest-ngp',
    title: 'Google DevFest Nagpur 2025 — Attendee',
    issuer: 'GDG Nagpur',
    date: 'Dec 2025',
    kind: 'participation',
  },
  {
    id: 'devfest-gdg',
    title: 'Google DevFest 2025 — Attendee',
    issuer: 'Google Developers Group',
    date: 'Dec 2025',
    kind: 'participation',
  },
];

export const STACK: StackGroup[] = [
  { category: 'languages', items: ['TypeScript', 'JavaScript', 'Python', 'C', 'C++', 'SQL'] },
  { category: 'web', items: ['React', 'Next.js', 'Node.js', 'Express', 'Vite', 'Tailwind'] },
  { category: 'ai / agents', items: ['Gemini', 'Google ADK', 'Groq', 'FalkorDB', 'Prompt Eng'] },
  { category: 'cloud / db', items: ['Google Cloud', 'AWS', 'Supabase', 'Firebase', 'MongoDB'] },
  { category: 'tools', items: ['Git', 'GitHub', 'Linux', 'Vercel', 'Render'] },
];

export const NOTES: NoteItem[] = [
  {
    title: 'Before you pay for that internship: building OfferClara with Wispr Flow',
    source: 'dev.to',
    date: 'Oct 2026',
    url: 'https://dev.to/nileshthipe/before-you-pay-for-that-internship-building-offerclara-with-wispr-flow-no-2n3e',
    kind: 'article',
  },
  {
    title: 'Secret Santa, Sorted — Winter Hacks walkthrough',
    source: 'youtube',
    date: 'Dec 2026',
    url: 'https://www.youtube.com/watch?v=2oOvU4MXZXw',
    kind: 'demo',
  },
  {
    title: 'ClearHale — clean air intelligence demo',
    source: 'youtube',
    date: 'Dec 2026',
    url: 'https://www.youtube.com/watch?v=lGcJ2hVKRLY',
    kind: 'demo',
  },
  {
    title: 'MetroMarg — FalkorDB + Gemini graph routing demo',
    source: 'youtube',
    date: 'Nov 2026',
    url: 'https://youtu.be/gkXa_tMcAOI',
    kind: 'demo',
  },
];

export const FALLBACK_RECENT_REPOS = [
  {
    name: 'winter-hacks',
    description: 'Constraint-aware, organizer-blind Secret Santa platform',
    language: 'TypeScript',
    updatedAt: 'Dec 21, 2026',
    url: 'https://github.com/nilesh0199/winter-hacks',
  },
  {
    name: 'ClearHale',
    description: "Your family's guide to India's winter smog",
    language: 'TypeScript',
    updatedAt: 'Dec 11, 2026',
    url: 'https://github.com/nilesh0199/ClearHale',
  },
  {
    name: 'ClearHale-Vaayu-Scaler-x-WisprFlow',
    description: 'Voice-first clean air intelligence for Bharat',
    language: 'TypeScript',
    updatedAt: 'Dec 7, 2026',
    url: 'https://github.com/nilesh0199/ClearHale-Vaayu-Scaler-x-WisprFlow',
  },
  {
    name: 'Internship-Task',
    description: 'Daybook Mail — AI inbox triage desk',
    language: 'JavaScript',
    updatedAt: 'Nov 21, 2026',
    url: 'https://github.com/nilesh0199/Internship-Task',
  },
  {
    name: 'MetroMarg-GraphHacks-2026',
    description: 'Graph-powered Delhi Metro closure agent',
    language: 'Python',
    updatedAt: 'Nov 10, 2026',
    url: 'https://github.com/nilesh0199/MetroMarg-GraphHacks-2026',
  },
];

export const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  HTML: '#e34c26',
  CSS: '#a855f7',
  C: '#9ca3af',
  'C++': '#f34b7d',
};
