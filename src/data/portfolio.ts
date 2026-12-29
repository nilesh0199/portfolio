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
  linkedinUrl?: string;
  articleUrl?: string;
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
  linkedinUrl?: string;
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url?: string;
  linkedinUrl?: string;
  featured?: boolean;
  kind?: 'certification' | 'participation';
}

export interface EventItem {
  id: string;
  title: string;
  detail: string;
  date: string;
  linkedinUrl?: string;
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
  linkedinUrl: 'https://www.linkedin.com/in/nileshthipe/',
  xUrl: 'https://x.com/Nileshthipe19',
  devUrl: 'https://dev.to/nileshthipe',
  bio: 'Second-year BCA student in Nagpur building AI agents, backend systems, and practical web tools. Focused on cloud infrastructure, application security, and reliable software.',
  aboutParagraphs: [
    'I am a second-year BCA student at GH Raisoni University, Nagpur, and an aspiring software developer with a strong interest in cybersecurity, cloud technologies, agentic AI, and problem solving. I enjoy understanding how systems work under the hood and turning rough ideas into working prototypes.',
    'Across Python, TypeScript/JavaScript, C, C++, SQL, Git, Google Cloud, and AWS, I learn by shipping—actively participating in hackathons, open-source programs, technical workshops, and coding challenges.',
  ],
  resumePath: '/resume.pdf',
  version: 'v1.0.0',
  lastUpdated: 'Dec 29, 2026',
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
    handle: 'nileshthipe',
    href: 'https://www.linkedin.com/in/nileshthipe/',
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
      "Solo Next.js and TypeScript build that pulls live OpenAQ v3 air readings, applies CPCB breakpoint modeling, and translates PM2.5/PM10 data into CADR-based indoor protection steps. Scored 97.19/100 in Hack2Skill PromptWars Challenge 6.",
    details:
      "Architecture choice: computes deterministic CPCB breakpoints and room CADR guidance in TypeScript before calling Groq/Gemini for plain-language explanations, so core air-safety advice never depends on hallucinated LLM math. Pairs OpenAQ v3 station data with Open-Meteo weather context.",
    highlights: [
      'Solo end-to-end build — data pipeline, modeling logic, UI, and deployment',
      'Deterministic CPCB breakpoint & CADR logic decoupled from LLM summaries',
      'Scored 97.19/100 in Hack2Skill PromptWars Challenge 6',
    ],
    year: 'Dec 2026',
    language: 'TypeScript',
    highlight: '97.19/100 · PromptWars #6',
    stack: ['TypeScript', 'Next.js', 'OpenAQ v3', 'CPCB', 'CADR'],
    repoUrl: 'https://github.com/nilesh0199/ClearHale',
    liveUrl: 'https://clearhale-vercel.vercel.app/',
    videoUrl: 'https://www.youtube.com/watch?v=lGcJ2hVKRLY',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7532014461323255808/',
    articleUrl: 'https://dev.to/nileshthipe/clearhale-beyond-aqi-numbers-making-air-quality-easier-to-understand-1glk',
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
      'Built with Team Bugging Bad for WeMakeDevs × AWS Winter Hacks using Next.js 15 and TypeScript. Enforces pairing exclusions while keeping gift matches blind even from the organizer, containerized and deployed on AWS ECS.',
    details:
      'Team build designed around privacy and constraint validity: pairing exclusions are enforced during matching so no invalid assignments occur, and organizer-blind reveal keeps the host from peeking at assignments. Packaged as a container and deployed to AWS ECS.',
    highlights: [
      'Team Bugging Bad submission for WeMakeDevs × AWS Winter Hacks',
      'Constraint-aware matching with exclusions and organizer-blind assignment reveal',
      'Containerized Next.js 15 service deployed on AWS ECS',
    ],
    year: 'Dec 2026',
    language: 'TypeScript',
    highlight: 'WeMakeDevs × AWS',
    stack: ['Next.js 15', 'TypeScript', 'AWS ECS'],
    repoUrl: 'https://github.com/nilesh0199/secret-santa-sorted',
    liveUrl: 'https://se-fa4a1739adc3467198c1d7e12df6b227.ecs.ap-southeast-2.on.aws',
    videoUrl: 'https://www.youtube.com/watch?v=2oOvU4MXZXw',
    articleUrl: 'https://dev.to/nileshthipe/why-normal-secret-santa-apps-break-building-secret-santa-sorted-on-aws-2863',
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
      'Solo Graph Hacks Track 1 backend entry in Python using FalkorDB and Gemini to model Delhi Metro station closures, surface alternate routes toward Jantar Mantar, and expose the underlying Cypher queries.',
    details:
      'Why a graph DB instead of static lookup tables: modeling stations and lines in FalkorDB lets closure constraints dynamically exclude edges during traversal. Every AI-assisted answer exposes the exact Cypher query executed so routes stay auditable instead of acting as a black box.',
    highlights: [
      'Solo Python + graph database build for Graph Hacks Track 1',
      'Dynamic station-closure rerouting toward Jantar Mantar via FalkorDB traversal',
      'Exposes raw Cypher queries alongside Gemini explanations for auditability',
    ],
    year: 'Nov 2026',
    language: 'Python',
    highlight: 'Graph Hacks · FalkorDB',
    stack: ['Python', 'FalkorDB', 'Gemini', 'Cypher'],
    repoUrl: 'https://github.com/nilesh0199/metromarg',
    liveUrl: 'https://metromarg-graphhacks-2026.onrender.com/',
    videoUrl: 'https://youtu.be/gkXa_tMcAOI',
    articleUrl: 'https://dev.to/nileshthipe/a-metro-closure-is-a-graph-problem-building-metromarg-with-falkordb-52j6',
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
      'Solo Next.js and TypeScript event orchestration platform for PromptWars Virtual Challenge 5, pairing Gemini with Firebase to dynamically re-plan schedules around budget or timeline changes.',
    details:
      'Persists event state and task timelines in Firebase while using Gemini to re-balance dependent schedules when a budget constraint or ritual/event date changes—avoiding manual spreadsheet rework across multi-step celebrations.',
    highlights: [
      'Solo build for Hack2Skill PromptWars Virtual Challenge 5',
      'Dynamic schedule re-planning tied to budget and timeline updates',
      'Firebase-backed state persistence with Next.js, TypeScript, and Gemini',
    ],
    year: 'Nov 2026',
    language: 'TypeScript',
    highlight: 'PromptWars #5',
    stack: ['Next.js', 'TypeScript', 'Gemini', 'Firebase'],
    repoUrl: 'https://github.com/nilesh0199/aayojan-ace',
    liveUrl: 'https://ayojan-ace.vercel.app/',
    videoUrl: 'https://youtu.be/MADncJBkCgo',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7521120218417442816/',
    articleUrl: 'https://dev.to/nileshthipe/aayojan-ace-building-an-ai-powered-event-planner-that-adapts-when-plans-change-2b4e',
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
      'Won a $100 prize in No Hands: The Wispr Challenge (WeMakeDevs × Wispr Flow). Solo zero-sign-in TypeScript tool that flags suspicious internship fees or clauses while masking personal details client-side before AI review.',
    details:
      'Privacy-first design decision: because students upload sensitive offer letters, masking strips personal identifiers locally in the browser before text is sent for AI review, and removing sign-in cuts onboarding friction to zero.',
    highlights: [
      'Solo build · $100 prize winner (No Hands: The Wispr Challenge)',
      'Client-side PII masking runs in the browser before any AI API call',
      'Zero-sign-in flow built specifically to spot predatory internship clauses',
    ],
    year: 'Oct 2026',
    language: 'TypeScript',
    highlight: '$100 Prize · Wispr Flow × WeMakeDevs',
    stack: ['TypeScript', 'Client-side Masking', 'AI Review'],
    repoUrl: 'https://github.com/nilesh0199/offerclara',
    liveUrl: 'https://offerclara-wisprflow.vercel.app/',
    videoUrl: 'https://youtu.be/uXINb5E6vwg',
    articleUrl: 'https://dev.to/nileshthipe/before-you-pay-for-that-internship-building-offerclara-with-wispr-flow-no-2n3e',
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
      'Team Smart India Hackathon 2026 (SIH26034) enforcement platform in Next.js and Supabase, combining Google Cloud Vision OCR with structured Gemini validation to audit Indian packaged commodity labels.',
    details:
      'Shortlisted Top 60 at the GHRSTU internal hackathon. Uses a two-stage pipeline—OCR extraction via Google Cloud Vision followed by structured Gemini checks against Legal Metrology rules—so missing MRP, net quantity, or manufacturer fields surface as inspectable checklist items.',
    highlights: [
      'Team SIH26034 build · Top 60 shortlisted at GHRSTU internal hackathon',
      'Two-stage pipeline: Cloud Vision OCR → structured Gemini compliance checklist',
      'Supabase backend stores label audits for Legal Metrology review',
    ],
    year: 'Sep 2026',
    language: 'JavaScript',
    highlight: 'SIH26034',
    stack: ['Next.js', 'Supabase', 'Cloud Vision', 'Gemini'],
    repoUrl: 'https://github.com/nilesh0199/LabelLens',
    videoUrl: 'https://www.youtube.com/watch?v=ipgaAOk-3Lc',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7498345833394765825/',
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
    id: 'oss-merged-prs',
    title: 'Open-Source Contributions — 48 Merged External PRs',
    role: 'Backend, Auth & UI PRs across external repos',
    date: '2026',
    badge: 'PR',
    badgeColor: '#10b981',
    summary:
      '48 merged pull requests across external open-source repositories — including a rotating JWT refresh token service with Redis blacklisting & sliding expiry (CodePulse #297), an etcd dynamic config hot-reload engine (CodePulse #673), and a server-recovered timer lifecycle (DevTrack #367).',
    tags: ['JWT', 'Redis', 'etcd', 'Open Source'],
    url: 'https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Anilesh0199+-user%3Anilesh0199',
  },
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7536477941141250048/',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7532014461323255808/',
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
    url: 'https://github.com/nilesh0199/secret-santa-sorted',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7513262687112568834/',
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
    url: 'https://github.com/nilesh0199/offerclara',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7498345833394765825/',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7506803231990149122/',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7459578816626241536/',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7448278498772918272/',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7425738368396906497/',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7509819049359429632/',
  },
  {
    id: 'bisag-n',
    title: 'Industrial Visit — BISAG-N, Gandhinagar',
    detail: 'Space applications, AI & geo-informatics sessions',
    date: 'Sep 2026',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7505312289965707264/',
  },
  {
    id: 'einfochips',
    title: 'Industrial Visit — eInfochips, Ahmedabad',
    detail: 'DevOps & end-to-end engineering exposure',
    date: 'Sep 2026',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7504206080017637376/',
  },
  {
    id: 'aws-lambda',
    title: 'Serverless Applications with AWS Lambda',
    detail: 'Session by AWS Student Builder Group IGDTUW',
    date: '2026',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7481385326297632768/',
  },
  {
    id: 'devfest-2025',
    title: 'Google DevFest Nagpur 2025',
    detail: 'Think Track · GenAI, AI agents & on-device inference',
    date: 'Dec 2025',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7408876896312098816/',
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'tcs-cyber',
    title: 'Tata Cybersecurity Analyst Job Simulation',
    issuer: 'Forage',
    date: 'Jun 2026',
    url: 'https://www.theforage.com/completion-certificates/ifobHAoMjQs9s6bKS/gmf3ypEXBj2wvfQWC_ifobHAoMjQs9s6bKS_68e268adaf8a91203cc9670a_1781520990410_completion_certificate.pdf',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7472246044194566145/',
    featured: true,
    kind: 'certification',
  },
  {
    id: 'geekstreak60',
    title: '60 Day POTD Challenge (#GeekStreak60)',
    issuer: 'GeeksforGeeks × NPCI',
    date: 'May 2026',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7451577844385808384/',
    kind: 'certification',
  },
  {
    id: 'genai-academy',
    title: 'Google Cloud Gen AI Academy (APAC Cohort 1)',
    issuer: 'Hack2skill',
    date: 'Apr 2026',
    url: 'https://certificate.hack2skill.com/verify/2026H2S04GCGENAIAPACC1-P01902',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7454780800769703936/',
    featured: true,
    kind: 'certification',
  },
  {
    id: 'sql-letsupgrade',
    title: 'Advanced SQL Set Operations Essentials',
    issuer: 'LetsUpgrade',
    date: 'Feb 2026',
    url: 'https://verify.letsupgrade.in/certificate/LUESOFEB12623',
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7430585083461308417/',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7438636517159448576/',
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
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7408876896312098816/',
    kind: 'participation',
  },
];

export const STACK: StackGroup[] = [
  { category: 'languages', items: ['TypeScript', 'JavaScript', 'Python', 'C', 'C++', 'SQL'] },
  { category: 'web', items: ['React', 'Next.js', 'Node.js', 'Express', 'Vite', 'Tailwind'] },
  { category: 'ai / agents', items: ['Gemini', 'Google ADK', 'Groq', 'FalkorDB', 'Cloud Vision'] },
  { category: 'cloud / db', items: ['Google Cloud', 'AWS', 'Supabase', 'Firebase', 'MongoDB'] },
  { category: 'tools', items: ['Git', 'GitHub', 'Docker', 'Linux', 'Vercel', 'Render'] },
];

export const NOTES: NoteItem[] = [
  {
    title: 'Why Normal Secret Santa Apps Break — Building Secret Santa, Sorted on AWS',
    source: 'dev.to',
    date: 'Dec 2026',
    url: 'https://dev.to/nileshthipe/why-normal-secret-santa-apps-break-building-secret-santa-sorted-on-aws-2863',
    kind: 'article',
  },
  {
    title: 'ClearHale: Beyond AQI Numbers — Making Air Quality Easier to Understand',
    source: 'dev.to',
    date: 'Nov 2026',
    url: 'https://dev.to/nileshthipe/clearhale-beyond-aqi-numbers-making-air-quality-easier-to-understand-1glk',
    kind: 'article',
  },
  {
    title: "How I Choose AI Models for Different Tasks (And Why I Don't Stick to Just One)",
    source: 'dev.to',
    date: 'Nov 2026',
    url: 'https://dev.to/nileshthipe/how-i-choose-ai-models-for-different-tasks-and-why-i-dont-stick-to-just-one-igm',
    kind: 'article',
  },
  {
    title: 'Aayojan Ace: Building an AI-Powered Event Planner That Adapts When Plans Change',
    source: 'dev.to',
    date: 'Oct 2026',
    url: 'https://dev.to/nileshthipe/aayojan-ace-building-an-ai-powered-event-planner-that-adapts-when-plans-change-2b4e',
    kind: 'article',
  },
  {
    title: 'Before You Pay for That Internship: Building OfferClara with Wispr Flow',
    source: 'dev.to',
    date: 'Oct 2026',
    url: 'https://dev.to/nileshthipe/before-you-pay-for-that-internship-building-offerclara-with-wispr-flow-no-2n3e',
    kind: 'article',
  },
  {
    title: 'A Metro Closure Is a Graph Problem: Building MetroMarg with FalkorDB',
    source: 'dev.to',
    date: 'Oct 2026',
    url: 'https://dev.to/nileshthipe/a-metro-closure-is-a-graph-problem-building-metromarg-with-falkordb-52j6',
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
    name: 'secret-santa-sorted',
    description: 'Constraint-aware, organizer-blind Secret Santa platform',
    language: 'TypeScript',
    updatedAt: 'Dec 21, 2026',
    url: 'https://github.com/nilesh0199/secret-santa-sorted',
  },
  {
    name: 'ClearHale',
    description: "Your family's guide to India's winter smog",
    language: 'TypeScript',
    updatedAt: 'Dec 11, 2026',
    url: 'https://github.com/nilesh0199/ClearHale',
  },
  {
    name: 'aayojan-ace',
    description: 'Culture-aware event planner powered by Gemini & Firebase',
    language: 'TypeScript',
    updatedAt: 'Nov 8, 2026',
    url: 'https://github.com/nilesh0199/aayojan-ace',
  },
  {
    name: 'daybook-mail',
    description: 'Daybook Mail — AI inbox triage desk',
    language: 'JavaScript',
    updatedAt: 'Nov 21, 2026',
    url: 'https://github.com/nilesh0199/daybook-mail',
  },
  {
    name: 'metromarg',
    description: 'Graph-powered Delhi Metro closure agent',
    language: 'Python',
    updatedAt: 'Nov 10, 2026',
    url: 'https://github.com/nilesh0199/metromarg',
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
