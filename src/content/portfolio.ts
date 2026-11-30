/**
 * Everything the site says about you lives in this file.
 * Edit the text here; the desktop picks it up automatically.
 *
 * Lines marked TODO(aiman) still need a decision or detail from you.
 */

export const profile = {
  name: "Nor Aiman Aliff",
  handle: "noraimanaliff",
  role: "Full-stack builder · Solana DeFi · Malaysia",
  tagline:
    "Mechanical engineer turned full-stack builder. I ship Solana DeFi products, AI agent systems and apps made for Malaysians.",
  location: "Malaysia",
  /** Profile photo in /public. Use "" to show your initials instead. */
  photo: "/me.webp",
  about: [
    "I studied Mechanical Engineering at UTM, interned as a process engineer at Coherent, then fell down the crypto rabbit hole. Six years later I build the products I wish existed.",
    "Today I lead the MeteoraMY community, serve as a Jupiter Global Ambassador and run Twentifo Ventures, where I design, build and ship production apps on my own: from a non-custodial gold app on Solana to a court booking system and a Malay medical education site.",
    "My usual stack is Next.js, TypeScript, Tailwind and Supabase on Vercel, with Python, Docker and the Anthropic API when the job needs them. I also design products around Malaysian rules (RMO-DAX, SC, AMLA) from day one.",
  ],
  languages: ["Malay (native)", "English (advanced)"],
};

export type Social = { label: string; handle: string; href: string };

export const email = "noraimanaliffishak@gmail.com";

export const socials: Social[] = [
  { label: "Email", handle: email, href: `mailto:${email}` },
  { label: "X", handle: "@twentifo24", href: "https://x.com/twentifo24" },
  { label: "Telegram", handle: "@twentifo24", href: "https://t.me/twentifo24" },
  { label: "Instagram", handle: "@aliffishak__", href: "https://www.instagram.com/aliffishak__" },
  { label: "Threads", handle: "@aliffishak__", href: "https://www.threads.net/@aliffishak__" },
  { label: "LinkedIn", handle: "noraimanaliffishak", href: "https://www.linkedin.com/in/noraimanaliffishak" },
  { label: "GitHub", handle: "twentifo2404-lang", href: "https://github.com/twentifo2404-lang" },
];

export type TimelineItem = {
  title: string;
  org: string;
  period: string;
  detail?: string;
  points?: string[];
  link?: { label: string; href: string };
};

export const education: TimelineItem[] = [
  {
    title: "Bachelor of Mechanical Engineering",
    org: "Universiti Teknologi Malaysia (UTM), Skudai",
    period: "Oct 2020 – Nov 2024",
    detail: "CGPA 3.24",
    points: [
      "Capacitive Pressure Sensor (team leader, 2022–23): led a four-person team to build a working Arduino pressure sensor, and designed its housing in SolidWorks.",
      "Follow Me Trolley (head of technical, 2021): an autonomous trolley that follows its user using ultrasonic and infrared sensors.",
    ],
  },
  {
    title: "Foundation in Engineering",
    org: "Kolej MARA Seremban",
    period: "2019 – 2020",
    detail: "CGPA 3.76",
  },
];

export type Certification = {
  title: string;
  issuer: string;
  /** Completion date as shown on the site. */
  date: string;
  /** The public course page. */
  href: string;
};

/** Certificates of completion, newest first. View them on the Anthropic Academy student profile. */
export const certifications: Certification[] = [
  { title: "AI Fluency for Educators", issuer: "Anthropic Academy", date: "Jul 2026", href: "https://anthropic.skilljar.com/ai-fluency-for-educators" },
  { title: "Introduction to Model Context Protocol", issuer: "Anthropic Academy", date: "Jul 2026", href: "https://anthropic.skilljar.com/introduction-to-model-context-protocol" },
  { title: "Building with the Claude API", issuer: "Anthropic Academy", date: "Jul 2026", href: "https://anthropic.skilljar.com/claude-with-the-anthropic-api" },
  { title: "AI Fluency: Framework & Foundations", issuer: "Anthropic Academy", date: "Jul 2026", href: "https://anthropic.skilljar.com/ai-fluency-framework-foundations" },
  { title: "Claude Code in Action", issuer: "Anthropic Academy", date: "May 2026", href: "https://anthropic.skilljar.com/claude-code-in-action" },
  { title: "Introduction to Claude Cowork", issuer: "Anthropic Academy", date: "May 2026", href: "https://anthropic.skilljar.com/introduction-to-claude-cowork" },
  { title: "Claude Code 101", issuer: "Anthropic Academy", date: "May 2026", href: "https://anthropic.skilljar.com/claude-code-101" },
  { title: "Claude 101", issuer: "Anthropic Academy", date: "May 2026", href: "https://anthropic.skilljar.com/claude-101" },
];

export const experience: TimelineItem[] = [
  {
    title: "Community Lead",
    org: "MeteoraMY",
    period: "May 2025 – now",
    points: [
      "Lead a Solana DeFi community of around 1,000 members across Discord and Telegram, as Twentifo24.",
      "Run weekly LP Mentor sessions, workshops, challenges, AMAs and partner outreach, with around 1,000 workshop attendees in total.",
      "Own the 3-month growth roadmap, and hired a Growth & Product Activation Lead.",
      "Built a multi-agent content pipeline on OpenClaw that automates posting and community operations.",
    ],
    link: { label: "@meteora_my on X", href: "https://x.com/meteora_my" },
  },
  {
    title: "Global Ambassador",
    org: "Jupiter",
    period: "Ongoing",
    detail: "Promote Jupiter's products to Malaysian users, and built Zahab on Jupiter's swap aggregator and Referral Program.",
  },
  {
    title: "Founder & Full-Stack Developer",
    org: "Twentifo Ventures",
    period: "2024 – now",
    points: [
      "Design, build and deploy production web apps solo, from architecture to launch.",
      "Run AI agent systems on OpenClaw and the Anthropic API.",
      "Fix production issues across Docker, OAuth, auth migrations and payment gateway go-lives.",
    ],
  },
  {
    title: "Founder",
    org: "Zahab",
    period: "2026 – now",
    detail: "A non-custodial app for buying gold on Solana, priced in ringgit per gram.",
  },
  {
    title: "Process Engineer Intern",
    org: "Coherent, Ipoh",
    period: "Jul 2023 – Oct 2023",
    points: [
      "Ran experiments and analysed production data in the Amplifier and Line Card department.",
      "Investigated production issues and helped validate process changes with senior engineers.",
    ],
  },
  {
    title: "Co-founder",
    org: "Burger Lista by Fanza Global",
    period: "Sep 2022 – Feb 2023",
    detail: "Helped launch and market a small food business doing around RM300 in daily sales.",
  },
  {
    title: "Discord Moderator",
    org: "NFT community",
    period: "Jun 2022",
    detail: "A one-month contract, and my first job in crypto community management.",
  },
];

export const highlights = [
  { stat: "~1,000", label: "MeteoraMY community members" },
  { stat: "~1,000", label: "workshop attendees taught" },
  { stat: "RM15k", label: "swapped through Zahab" },
  { stat: "6 yrs", label: "in crypto and DeFi" },
  { stat: "~1,900", label: "commits since March 2026" },
  { stat: "16", label: "products built" },
  { stat: "Jupiter", label: "Global Ambassador" },
  { stat: "Lead", label: "of MeteoraMY" },
];

export const stack = [
  "TypeScript",
  "Next.js",
  "React",
  "Tailwind",
  "Supabase",
  "Python",
  "Docker",
  "Solana",
  "Jupiter",
  "Anthropic API",
  "Telegram Bots",
  "Vercel",
  "SolidWorks",
];

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string[];
  role: string;
  year: string;
  stack: string[];
  category: "Web3" | "AI" | "Product" | "Mobile" | "Engineering";
  url?: string;
  /** The live site allows being shown inside a window. */
  embeddable?: boolean;
  /** Shown on the window when the link needs a note (password, sign-in…). */
  note?: string;
  repo?: string;
  /** The app's real logo, in public/apps. Without one, a glyph tile is drawn. */
  logo?: string;
  /** "contain" pads a transparent logo on its background instead of filling the tile. */
  logoFit?: "cover" | "contain";
  logoBg?: string;
  /** Glyph tile colours (used when there's no logo). */
  colors: [string, string];
  icon: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "zahab",
    logo: "/apps/zahab.png",
    name: "Zahab",
    tagline: "Buy gold on Solana, priced in ringgit per gram",
    description: [
      "Malaysians buying gold usually lose 6–10% to dealer spreads. Tokenised gold trades near spot on-chain, but it's priced in troy ounces and USD and needs crypto know-how.",
      "Zahab lets people swap into PAXG through Jupiter, with prices and balances shown in MYR per gram. It's non-custodial by design, which keeps it outside Malaysia's exchange-licensing rules; I mapped each planned feature against the relevant laws before building it.",
      "Around RM15,000 has been swapped through it so far. It earns a 0.5% in-swap fee through Jupiter's on-chain Referral Program, has an ambassador referral program and points, and is adding MYRC (Malaysia's ringgit stablecoin) as its main on-ramp.",
    ],
    role: "Founder: product, regulatory design and full-stack build",
    year: "2026",
    stack: ["Next.js", "Solana", "Jupiter API", "Privy", "Supabase", "Telegram Mini App"],
    category: "Web3",
    url: "https://zahab.tech",
    colors: ["#f9d976", "#c88a12"],
    icon: "coins",
    featured: true,
  },
  {
    slug: "fyp-format-fixer",
    logo: "/apps/fyp-format-fixer.png",
    logoFit: "contain",
    logoBg: "#ffffff",
    name: "I Love Assignment",
    tagline: "Formats your assignment to your lecturer's rules",
    description: [
      "Started as FYP Format Fixer: upload a UTM final-year report (.docx) and it checks it against the official thesis guidelines, marks every problem in place and builds a fixed copy.",
      "Each fix is a tracked change, so rejecting them all in Word gives back the original. Files go straight from the browser to a Python checker, which gets around Vercel's 4.5 MB upload limit. It now takes any lecturer's formatting guideline.",
    ],
    role: "Co-founder: engine, backend and web app",
    year: "2026",
    stack: ["Next.js", "Python", "FastAPI", "Supabase", "Railway"],
    category: "AI",
    url: "https://fyp-format-fixer.vercel.app",
    embeddable: true,
    colors: ["#7dd3fc", "#2563eb"],
    icon: "file-check",
    featured: true,
  },
  {
    slug: "iby-badminton",
    logo: "/apps/iby-badminton.png",
    name: "IBY Badminton",
    tagline: "Court booking for a real badminton hall",
    description: [
      "Players browse open slots, book one or several courts, pay by DuitNow QR and collect loyalty points. Uploaded receipts are checked by AI before staff confirm them.",
      "Staff get an admin panel for courts, bookings and payment checks. Built for a hall in Malaysia, with Bayarcash payments.",
    ],
    role: "Freelance: sole developer",
    year: "2026",
    stack: ["Next.js", "Turso", "Drizzle", "Clerk", "Bayarcash", "Gemini"],
    category: "Product",
    url: "https://iby-badminton.vercel.app",
    colors: ["#86efac", "#15803d"],
    icon: "calendar-check",
    featured: true,
  },
  {
    slug: "jobsearch-kit",
    name: "Job Search Kit",
    tagline: "Let Claude apply for jobs for you, safely",
    description: [
      "A folder that lets Claude apply for jobs from your own browser, using only answers you've confirmed. You still type every password and approve every message.",
      "One shared log means two agents can work at once without applying to the same job twice. Open source, with a no-code setup guide.",
    ],
    role: "Creator",
    year: "2026",
    stack: ["Python", "Claude Code", "Claude in Chrome"],
    category: "AI",
    url: "https://twentifo2404-lang.github.io/jobsearch-kit/",
    embeddable: true,
    repo: "https://github.com/twentifo2404-lang/jobsearch-kit",
    colors: ["#fda4af", "#be123c"],
    icon: "briefcase",
    featured: true,
  },
  {
    slug: "openclaw-agents",
    name: "OpenClaw Agents",
    tagline: "AI agents that run my community and my day",
    description: [
      "A multi-agent system on OpenClaw with content, clip and ops agents that write, cut and post for the MeteoraMY community.",
      "Plus Jamal, a Telegram AI assistant running on a Docker VPS and connected to Google Workspace.",
    ],
    role: "Builder and operator",
    year: "2026",
    stack: ["OpenClaw", "Anthropic API", "Docker", "Telegram Bot API", "Google Workspace"],
    category: "AI",
    note: "Runs privately: no public demo.",
    colors: ["#c4b5fd", "#4c1d95"],
    icon: "bot",
  },
  {
    slug: "doktorpedia",
    logo: "/apps/doktorpedia.png",
    name: "Doktorpedia",
    tagline: "Medical education in Bahasa Melayu",
    description: [
      "Co-founded with a doctor: a site where health articles are published in Malay, managed through Sanity CMS, with search, a table of contents and a team page.",
    ],
    role: "Co-founder and developer",
    year: "2026",
    stack: ["Next.js", "Sanity", "Tailwind", "Motion"],
    category: "Product",
    url: "https://doktorpedia.vercel.app",
    embeddable: true,
    colors: ["#a7f3d0", "#4d7c5f"],
    icon: "stethoscope",
  },
  {
    slug: "super-gig",
    logo: "/apps/super-gig.png",
    name: "Super Gig",
    tagline: "A CRM for Malaysian sales agents",
    description: [
      "Clients, reminders, a calendar and a phrase board of ready-made messages, in an installable app built for agents who sell on the move.",
    ],
    role: "Solo build",
    year: "2026",
    stack: ["Next.js", "Supabase", "PWA", "shadcn/ui"],
    category: "Product",
    url: "https://super-gig-ten.vercel.app",
    embeddable: true,
    colors: ["#ddd6fe", "#7c3aed"],
    icon: "users",
  },
  {
    slug: "aimanfi",
    logo: "/apps/aimanfi.svg",
    logoBg: "#080c14",
    name: "AimanFi",
    tagline: "A DeFi portfolio tracker for Solana",
    description: [
      "Tracks my wallets across Kamino and Loopscale, with defensive parsing so a changed API response never breaks the dashboard.",
    ],
    role: "Solo build",
    year: "2026",
    stack: ["Next.js", "Supabase", "Kamino SDK", "Recharts"],
    category: "Web3",
    note: "Personal finance tool: no public demo.",
    colors: ["#fde68a", "#b45309"],
    icon: "wallet",
  },
  {
    slug: "portfolio-tracker",
    logo: "/apps/portfolio-tracker.png",
    name: "LP Tracker",
    tagline: "Tracks Solana liquidity positions and real yield",
    description: [
      "Reads concentrated-liquidity positions (Raydium CLMM, Meteora DLMM next) from your wallets: range, in-range status, holdings, unclaimed fees and an honest daily yield estimate based on your share of active liquidity.",
    ],
    role: "Solo build",
    year: "2026",
    stack: ["Next.js", "Drizzle", "Neon", "Solana Kit"],
    category: "Web3",
    note: "Private tool: it shows a personal portfolio, so there's no public demo.",
    colors: ["#5eead4", "#0f766e"],
    icon: "line-chart",
  },
  {
    slug: "xstocks-backtester",
    name: "xStocks Backtester",
    tagline: "Does an LP range beat just holding?",
    description: [
      "Backtests concentrated-liquidity positions on tokenised stocks (NVDAx, TSLAx…) using years of the real stock's price history, netting out impermanent loss, rebalancing costs and fees.",
    ],
    role: "Solo build",
    year: "2026",
    stack: ["Python", "pandas", "yfinance", "Streamlit"],
    category: "Web3",
    note: "Research tool: no public demo.",
    colors: ["#93c5fd", "#1e3a8a"],
    icon: "flask",
  },
  {
    slug: "worktrack",
    name: "WorkTrack",
    tagline: "Attendance and leave for growing teams",
    description: [
      "Two mobile apps, one for staff and one for managers, sharing a Supabase backend: clock-in by site, leave requests and approvals.",
    ],
    role: "Solo build",
    year: "2026",
    stack: ["Expo", "React Native", "Supabase", "Deno"],
    category: "Mobile",
    note: "Mobile MVP: no public link yet.",
    colors: ["#fdba74", "#c2410c"],
    icon: "smartphone",
  },
  {
    slug: "sen",
    logo: "/apps/sen.png",
    logoFit: "contain",
    logoBg: "#f7f5f0",
    name: "Sen",
    tagline: "A quiet, receipt-first spending companion",
    description: [
      "Snap a receipt, and Sen logs it, sorts it and lets you ask questions about your spending in plain language.",
    ],
    role: "Solo build",
    year: "2026",
    stack: ["Next.js", "Supabase", "Claude API"],
    category: "AI",
    note: "Personal app: no public demo.",
    colors: ["#e5e7eb", "#52525b"],
    icon: "receipt",
  },
  {
    slug: "fitlog",
    logo: "/apps/fitlog.png",
    name: "FitLog",
    tagline: "A phone-first health tracker with AI coaching",
    description: [
      "Logs weight, meals and workouts into Google Sheets, stores progress photos in Drive and writes a weekly report with Claude. Sends push reminders.",
    ],
    role: "Solo build",
    year: "2026",
    stack: ["Next.js", "PWA", "Google APIs", "Claude API"],
    category: "AI",
    note: "Personal app: no public demo.",
    colors: ["#fca5a5", "#dc2626"],
    icon: "dumbbell",
  },
  {
    slug: "pressure-sensor",
    name: "Pressure Sensor",
    tagline: "A capacitive pressure sensor, built from scratch",
    description: [
      "A UTM project: I led a four-person team to build a working capacitive pressure sensor prototype with Arduino and custom circuitry.",
      "I designed the sensor housing and mechanical parts in SolidWorks, and ran the schedule through to the final presentation.",
    ],
    role: "Team leader",
    year: "2022–23",
    stack: ["Arduino", "SolidWorks", "Circuit design"],
    category: "Engineering",
    colors: ["#cbd5e1", "#334155"],
    icon: "gauge",
  },
  {
    slug: "follow-me-trolley",
    name: "Follow Me Trolley",
    tagline: "A trolley that follows you around",
    description: [
      "A UTM project: an autonomous trolley prototype that tracks its user with ultrasonic and infrared sensors under Arduino control.",
      "I designed the chassis and mounting parts in SolidWorks and helped test the system.",
    ],
    role: "Head of technical",
    year: "2021",
    stack: ["Arduino", "SolidWorks", "Sensors"],
    category: "Engineering",
    colors: ["#a5b4fc", "#3730a3"],
    icon: "cart",
  },
];
