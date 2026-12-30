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

/**
 * Your WhatsApp number: digits only, with the country code and no plus sign, like 60123456789.
 * While this is empty, every WhatsApp button and link stays off the site.
 */
export const whatsappNumber: string = "60199559404";

const hasWhatsApp = /^\d{8,15}$/.test(whatsappNumber);

/** A link that opens a WhatsApp chat with a first message already typed, or null while there is no number. */
export function whatsappLink(message: string) {
  return hasWhatsApp ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}` : null;
}

/** The number as people write it: +60 12-345 6789 for a Malaysian mobile, and plain digits after a plus for any other. */
const whatsappShown = whatsappNumber.replace(/^60(1\d)(\d{3,4})(\d{4})$/, "+60 $1-$2 $3").replace(/^(\d)/, "+$1");

export const socials: Social[] = [
  // First, because it is the quickest way to reach me.
  ...(hasWhatsApp ? [{ label: "WhatsApp", handle: whatsappShown, href: `https://wa.me/${whatsappNumber}` }] : []),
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
  /** The organisation's logo, in public/logos or public/apps. Shown beside the role on the home page. */
  logo?: string;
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

export const experience: TimelineItem[] = [
  {
    title: "Community Lead",
    org: "MeteoraMY",
    logo: "/logos/meteora.svg",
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
    logo: "/logos/jupiter.svg",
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
    logo: "/apps/zahab.png",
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
  { stat: "17", label: "products built" },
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

export type PipelineAgent = {
  name: string;
  role: string;
  job: string;
  /** When it runs. */
  when: string;
  /** Avatar colour. */
  color: string;
  icon: "scout" | "manager" | "writer" | "designer" | "filmmaker" | "director" | "captions" | "guard";
};

export type PipelineStage = {
  step: string;
  hint: string;
  agents?: PipelineAgent[];
  /** A step done by a person, drawn dark so it stands out. */
  human?: { title: string; detail: string };
  /** Where the work ends up. */
  outputs?: string[];
};

export type Pipeline = {
  title: string;
  intro: string;
  stages: PipelineStage[];
  stats: { value: string; label: string }[];
  tools: string[];
  footnote?: string;
};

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
  /** An extra link shown as a button, e.g. a launch post. */
  link?: { label: string; href: string };
  /** A step-by-step diagram of how the project works, drawn in the project window. */
  pipeline?: Pipeline;
  /** Screenshots in public/apps/shots, shown as a gallery in the project window. Blur anything private first. */
  screenshots?: { src: string; alt: string; caption?: string }[];
  repo?: string;
  /** The app's real logo, in public/apps. Without one, a glyph tile is drawn. */
  logo?: string;
  /** "contain" pads a transparent logo on its background instead of filling the tile. */
  logoFit?: "cover" | "contain";
  logoBg?: string;
  /** One short paragraph for the home page. Without it, the first description paragraph is used. */
  summary?: string;
  /** A wide screenshot for the home page, in public/apps/shots. */
  cover?: { src: string; alt: string };
  /** Up to three headline numbers, shown on the home page when the project leads the work section. */
  facts?: { value: string; label: string }[];
  /** Glyph tile colours (used when there's no logo). */
  colors: [string, string];
  icon: string;
  featured?: boolean;
  /** Kept here but left off the site. Delete the line to show it again. */
  hidden?: boolean;
};

export const allProjects: Project[] = [
  {
    slug: "zahab",
    logo: "/apps/zahab.png",
    name: "Zahab",
    tagline: "Buy gold on Solana, priced in ringgit per gram",
    description: [
      "Most gold accounts in Malaysia keep 3 to 8% of your money between buy and sell. Tokenised gold trades near spot on-chain, but it's priced in troy ounces and USD and needs crypto know-how.",
      "Zahab lets people buy XAUt (Tether Gold) through Jupiter from RM15, with prices and balances shown in MYR per gram. It's non-custodial by design, which keeps it outside Malaysia's exchange-licensing rules; I mapped each planned feature against the relevant laws before building it.",
      "Around RM15,000 has been swapped through it so far. It charges 0.5% each way through Jupiter's on-chain Referral Program, takes MYRC (Malaysia's ringgit stablecoin), USDC or USDT, and works on the web or inside Telegram, with savings goals and points for inviting friends.",
    ],
    role: "Founder: product, regulatory design and full-stack build",
    year: "2026",
    stack: ["Next.js", "Solana", "Jupiter API", "Privy", "Supabase", "Telegram Mini App"],
    category: "Web3",
    url: "https://zahab.tech",
    // The fee, the custody and the amount swapped are the three facts under this line, so it only says what the app is.
    summary: "Buy gold on Solana, priced in ringgit per gram.",
    cover: { src: "/apps/shots/zahab-home.webp", alt: "Zahab home page: The cheapest way to invest in gold, with a ringgit-to-grams calculator" },
    facts: [
      { value: "RM15,000", label: "swapped so far" },
      { value: "0.5%", label: "fee each way" },
      { value: "Non-custodial", label: "built around Malaysian rules" },
    ],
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
    summary:
      "Upload a report and it checks the formatting against your lecturer's rules, marks every problem and returns a fixed copy.",
    cover: { src: "/apps/shots/i-love-assignment-home.webp", alt: "I Love Assignment home page, with a report page marked up in red with formatting mistakes" },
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
    // The live site is offline for now. When it's back, put its address here as `url` and delete the note.
    note: "Client project: the live site is offline for now.",
    summary:
      "Court booking for a real badminton hall. Players pay by DuitNow QR, and AI checks each receipt before staff confirm it.",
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
    cover: { src: "/apps/shots/jobsearch-kit-home.webp", alt: "Job Search Kit home page: Let Claude apply for jobs for you, with a setup video and an example log" },
    embeddable: true,
    repo: "https://github.com/twentifo2404-lang/jobsearch-kit",
    colors: ["#fda4af", "#be123c"],
    icon: "briefcase",
    featured: true,
  },
  {
    slug: "jomkahwin",
    name: "JomKahwin",
    tagline: "Find and budget for wedding vendors in Malaysia",
    description: [
      "A marketplace where couples find halls, photographers, makeup artists, caterers and more, filtered by location, budget and guest count. They save favourites to a shortlist, enter the prices they've agreed and see the total update as they go.",
      "Vendors get their own side: they claim or create listings, add catalogues and answer enquiries. Admins approve claims, import vendors in bulk and handle requests for missing ones.",
    ],
    role: "Solo build",
    year: "2025–26",
    stack: ["React", "TypeScript", "Express", "Supabase", "Drizzle", "shadcn/ui"],
    category: "Product",
    note: "Retired: no longer online.",
    summary:
      "A marketplace for Malaysian weddings. Couples filter vendors by location, budget and guest count, build a shortlist, then track what it will all cost.",
    screenshots: [
      { src: "/apps/shots/jomkahwin-browse.webp", caption: "Browse and filter vendors", alt: "JomKahwin home page: a wedding couple under the headline Find Your Perfect Wedding Team, with filters and vendor cards below" },
      { src: "/apps/shots/jomkahwin-vendor.webp", caption: "Vendor page with prices and dates", alt: "JomKahwin vendor page for a hotel ballroom, with price range, available dates and an enquiry button" },
      { src: "/apps/shots/jomkahwin-shortlist.webp", caption: "Save favourites to a shortlist", alt: "JomKahwin shortlist drawer with four saved vendors and buttons to plan a budget or share" },
      { src: "/apps/shots/jomkahwin-budget.webp", caption: "Plan the budget", alt: "JomKahwin budget page: agreed prices for three vendors and an estimated total" },
    ],
    colors: ["#f9a8c0", "#d81b5c"],
    icon: "heart",
  },
  {
    slug: "openclaw-agents",
    name: "OpenClaw Agents",
    tagline: "An eight-agent team that makes Zahab's content",
    description: [
      "Eight AI agents run Zahab's social media from one Mac. They scout trends, plan the week, write, design, film and check every post. The only human step is one tap in Telegram to approve it.",
      "Rejecting a draft takes a reason, which the team learns before it redoes the post. The same kind of system runs content and community operations for MeteoraMY, next to Jamal, a Telegram assistant on a Docker VPS connected to Google Workspace.",
    ],
    role: "Builder and operator",
    year: "2026",
    stack: ["OpenClaw", "Claude", "ElevenLabs", "Blender", "HyperFrames", "Buffer", "Telegram Bot API", "Docker"],
    category: "AI",
    link: { label: "See the launch post on Threads", href: "https://www.threads.com/@aliffishak__/post/DgjwjxpE-e9" },
    summary:
      "Eight AI agents scout, write, design, film and check five pieces of content a day. The only human step is one approval tap in Telegram.",
    pipeline: {
      title: "From trend to posted",
      intro: "Everything runs by itself on a schedule. Almost nothing goes out without a human yes.",
      stages: [
        {
          step: "Find",
          hint: "what people are talking about",
          agents: [
            { name: "Ngah", role: "The scout", job: "Reads Threads, TikTok and Instagram and spots what is breaking out.", when: "7:00 and 15:00", color: "#bbf7d0", icon: "scout" },
            { name: "Long", role: "The manager", job: "Plans the week around real dates and sends the morning brief.", when: "Sundays 9:00", color: "#fde68a", icon: "manager" },
          ],
        },
        {
          step: "Make",
          hint: "a day ahead",
          agents: [
            { name: "Alang", role: "The writer", job: "Writes tomorrow's post and the headline for its poster.", when: "18:00", color: "#fecaca", icon: "writer" },
            { name: "Uda", role: "The designer", job: "Makes the gold price card, posters and infographics.", when: "7:50, live price", color: "#ddd6fe", icon: "designer" },
            { name: "Andak", role: "The filmmaker", job: "Scripts, voices and renders three videos a day, back to back.", when: "from 9:00", color: "#bfdbfe", icon: "filmmaker" },
          ],
        },
        {
          step: "Check",
          hint: "before anyone sees it",
          agents: [
            { name: "Teh", role: "The director", job: "Picks every shot, then looks at every frame and redraws the bad ones.", when: "checks every shot", color: "#fbcfe8", icon: "director" },
            { name: "Acik", role: "The caption writer", job: "Rewrites each post in the voice of each platform.", when: "18:30", color: "#fef08a", icon: "captions" },
            { name: "Usu", role: "The guard", job: "Checks every post against the brand rules. No AI, just code.", when: "never sleeps", color: "#cbd5e1", icon: "guard" },
          ],
        },
        {
          step: "Approve",
          hint: "the only human step",
          human: { title: "Draft lands in Telegram", detail: "Reject with a reason and the team learns it, then redoes the post." },
        },
        { step: "Publish", hint: "at the best time slot", outputs: ["Threads", "X", "TikTok", "Instagram"] },
      ],
      stats: [
        { value: "5 a day", label: "1 post, 1 gold price card, 3 videos" },
        { value: "3 min", label: "longest video, drawn in 3D shot by shot" },
        { value: "10 rules", label: "brand rules checked by code on every post" },
        { value: "1 tap", label: "to approve, from Telegram, anywhere" },
      ],
      tools: ["Claude", "ElevenLabs", "Blender", "HyperFrames", "Buffer"],
      footnote: "Named the Malay way, eldest to youngest: Long, Ngah, Alang, Uda, Andak, Teh, Acik, Usu.",
    },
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
    cover: { src: "/apps/shots/doktorpedia-home.webp", alt: "Doktorpedia home page in Malay, with a search box for illnesses and symptoms" },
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
    cover: { src: "/apps/shots/super-gig-home.webp", alt: "Super Gig sign-up page in Malay" },
    embeddable: true,
    colors: ["#ddd6fe", "#7c3aed"],
    icon: "users",
  },
  {
    slug: "aimanfi",
    hidden: true,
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
    name: "Portfolio Tracker",
    tagline: "Everything I own on-chain and off, in one place",
    description: [
      "One dashboard for all my money: Kamino savings vaults, stocks on Backpack and Solana, liquidity positions on Raydium, Meteora and Cetus, and long-term Bitcoin and gold. It charts total value against what I've actually put in, so profit is never guessed.",
      "Each desk answers its own question. Savings shows what the vaults let me spend per day; Trading keeps a combined average across exchanges, a trade log and buy and sell plans; Active LP tracks ranges and fees and plans new ones; Long-term counts down to a Bitcoin and a gold goal. Everything switches between USD and MYR.",
    ],
    role: "Solo build",
    year: "2026",
    stack: ["Next.js", "Drizzle", "Neon", "Solana Kit"],
    category: "Web3",
    note: "Private tool: it shows a personal portfolio, so the screenshots have every amount blurred and there's no public demo.",
    summary:
      "One dashboard for everything I own, on-chain and off: savings vaults, stocks, liquidity positions and long-term Bitcoin and gold, in USD or ringgit.",
    cover: { src: "/apps/shots/portfolio-tracker-overview.webp", alt: "Portfolio Tracker overview: portfolio value chart and money split by desk, amounts blurred" },
    screenshots: [
      {
        src: "/apps/shots/portfolio-tracker-overview.webp",
        caption: "Overview: everything in one chart",
        alt: "Portfolio Tracker overview: portfolio value chart and money split by desk, amounts blurred",
      },
      {
        src: "/apps/shots/portfolio-tracker-savings.webp",
        caption: "Savings: what I can spend per day",
        alt: "Portfolio Tracker savings desk: Kamino vaults with yield and spendable income, amounts blurred",
      },
      {
        src: "/apps/shots/portfolio-tracker-trading.webp",
        caption: "Trading: positions, trade log and buy plans",
        alt: "Portfolio Tracker trading desk: stock positions, a trade log and a step-by-step buy and exit plan, amounts blurred",
      },
      {
        src: "/apps/shots/portfolio-tracker-lp.webp",
        caption: "Active LP: how each range performed",
        alt: "Portfolio Tracker active LP desk: value over time and a table of every liquidity range with its result, amounts blurred",
      },
      {
        src: "/apps/shots/portfolio-tracker-fees.webp",
        caption: "Fees earned, day by day",
        alt: "Portfolio Tracker active LP desk: bar chart of fees earned per day, amounts blurred",
      },
      {
        src: "/apps/shots/portfolio-tracker-longterm.webp",
        caption: "Long-term: Bitcoin and gold goals",
        alt: "Portfolio Tracker long-term desk: Bitcoin and gold goals with progress bars, amounts blurred",
      },
    ],
    colors: ["#5eead4", "#0f766e"],
    icon: "line-chart",
  },
  {
    slug: "xstocks-backtester",
    hidden: true,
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
    hidden: true,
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
    hidden: true,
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
    hidden: true,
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
    hidden: true,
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
    hidden: true,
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

/** The projects the site shows. */
export const projects = allProjects.filter((p) => !p.hidden);

/**
 * Something to try in the "Don't take my word for it" window that is not one of the projects above:
 * a sample, not a product, so it stays out of the work lists and the count of products built.
 */
export type Sample = {
  slug: string;
  name: string;
  tagline: string;
  url: string;
  cover: { src: string; alt: string };
  /** One sentence saying what is made up, shown under the tagline. */
  note: string;
  /** The words on its button. */
  cta: string;
};

/**
 * The court booking system with a made-up hall, hosted as its own site. It forbids being shown inside
 * another page, and its bookings live in the visitor's browser, so it opens in its own page.
 */
export const courtBookingDemo: Sample = {
  slug: "court-booking-demo",
  name: "Court booking demo",
  tagline: "Book a court, then confirm it as the hall's staff",
  url: "https://court-booking-demo.noraimanaliff-portfolio.workers.dev",
  cover: { src: "/apps/shots/court-booking-demo-home.webp", alt: "Court booking demo home page in Malay, under a yellow bar saying the hall and bookings are made up" },
  note: "A sample: the hall and its bookings are made up, and the AI receipt check is simulated.",
  cta: "Open the demo",
};

/** One thing the home page's headline claims, and the card beside it that proves it. */
export type Claim = {
  /** The headline's last line while this claim is up. Keep it no longer than the longest one here, or the headline's size on a phone has to change with it (see .hero-h1). */
  ending: string;
  /** What the card shows: your portrait, a project (its screenshot, or its agent team), a sample website's reel, or three film previews side by side. */
  proof: { photo: true } | { project: string } | { site: string } | { films: [string, string, string] };
  /** The two lines under the card: what it is, and one fact about it. */
  name: string;
  fact: string;
  /** Where on the page the card leads. */
  href: string;
  /** The colour of the light under the card. */
  glow: string;
};

/** The home page: what it opens with, which projects it leads with, and what you offer. */
export const showcase = {
  /** The headline is headlineStart followed by each claim's ending in turn. The first claim is what shows before anything moves. */
  headlineStart: "I design, build and ship",
  claims: [
    { ending: "products on my own.", proof: { photo: true }, name: profile.name, fact: "17 products built", href: "#work", glow: "#3d5bff" },
    { ending: "gold apps on Solana.", proof: { project: "zahab" }, name: "Zahab", fact: "RM15,000 swapped so far", href: "#work-zahab", glow: "#d9a21b" },
    { ending: "AI agent teams.", proof: { project: "openclaw-agents" }, name: "OpenClaw Agents", fact: "Eight agents, one approval tap", href: "#work-openclaw-agents", glow: "#8b5cf6" },
    { ending: "apps for Malaysians.", proof: { project: "fyp-format-fixer" }, name: "I Love Assignment", fact: "Fixes a report's formatting", href: "#work-fyp-format-fixer", glow: "#3b82f6" },
    { ending: "business websites.", proof: { site: "detailing" }, name: "Sample websites", fact: "Nine to open and play with", href: "#websites", glow: "#9db4ff" },
    { ending: "films made with AI.", proof: { films: ["driver", "loan", "duit-dapur"] }, name: "AI films", fact: "Over 1,000,000 views", href: "#films", glow: "#ffc53d" },
  ] satisfies Claim[] as Claim[],
  intro:
    "Mechanical engineer turned full-stack builder in Malaysia. I make Solana DeFi products, AI agent systems and apps for Malaysians, from the first sketch to the live launch.",
  /** Shown with their logos under the opening buttons. */
  credentials: [
    { org: "Jupiter", role: "Global Ambassador", logo: "/logos/jupiter.svg" },
    { org: "MeteoraMY", role: "Community Lead", logo: "/logos/meteora.svg" },
  ],
  /** Project slugs. The lead is shown large; the cards sit under it; every other visible project goes in a short list. */
  lead: "zahab",
  cards: ["fyp-format-fixer", "jomkahwin", "portfolio-tracker", "openclaw-agents"],
  /**
   * Project slugs for the "Don't take my word for it" window, in tab order. A project marked `embeddable`
   * runs inside the page; any other shows its screenshot and a button to open it. A sample goes in whole.
   */
  demos: ["fyp-format-fixer", "zahab", "jobsearch-kit", "doktorpedia", "super-gig", courtBookingDemo] as (string | Sample)[],
  demosIntro: "These are the real apps, and one sample. Pick one and try it for yourself.",
  capabilities: [
    {
      title: "Ship a whole product",
      detail: "Design, front end, back end, payments, launch and fixes, without a team.",
      tools: ["Next.js", "TypeScript", "Tailwind", "Supabase", "Vercel"],
    },
    {
      title: "Build on Solana",
      detail: "DeFi apps designed around Malaysian rules from day one, backed by six years in crypto.",
      tools: ["Solana", "Jupiter", "Privy", "Telegram Mini Apps"],
    },
    {
      title: "Run AI agent systems",
      detail: "Multi-agent pipelines that do real daily work, with a human approval step.",
      tools: ["Anthropic API", "OpenClaw", "Python", "Docker"],
    },
    {
      title: "Grow a community",
      detail: "Workshops, mentoring, roadmaps and partner outreach, in Malay and English.",
      tools: ["Discord", "Telegram", "X", "Live sessions"],
    },
  ],
  contactTitle: "Have something to build?",
  contactNote: hasWhatsApp
    ? "I'm open to roles, freelance projects and collaborations. WhatsApp is the quickest way to reach me."
    : "I'm open to roles, freelance projects and collaborations. I reply fastest by email or Telegram.",
};

export type Film = {
  title: string;
  account: string;
  /** Total views across every platform it was posted on. Left out when it isn't worth showing. */
  views?: string;
  /** A silent looping preview and its first frame: public/films/<preview>.mp4 and .webp. */
  preview: string;
  /** The full video: a YouTube id, or a file in public/films. */
  source: { youtube: string } | { file: string };
};

/** The AI content section on the home page. Views were counted on 30 December 2026. */
export const films: {
  title: string;
  /** Every film's views on every platform, both accounts together. Shown large as "Over ... views". */
  total: string;
  intro: string;
  items: Film[];
  accounts: { name: string; about: string; links: { label: string; href: string }[] }[];
} = {
  title: "AI films people actually watch",
  total: "1,000,000",
  intro:
    "Script, voice, 3D animation and edit, all made with AI.",
  items: [
    { title: "She didn't know who was driving", account: "Zahab", views: "143k views", preview: "driver", source: { youtube: "nn76VCbvoCw" } },
    { title: "Mother-in-law wants your bangle", account: "Zahab", views: "129k views", preview: "gelang", source: { youtube: "EO634pNTPHc" } },
    { title: "The mother-in-law who faked sick", account: "Layar Cinta", views: "99k views", preview: "mertua", source: { file: "/films/mertua-full.mp4" } },
    { title: "The RM3,000 lie", account: "Zahab", views: "89k views", preview: "loan", source: { youtube: "2mEsXSpg4QU" } },
    { title: "RM300 for the whole month", account: "Zahab", views: "83k views", preview: "duit-dapur", source: { youtube: "pOOmGPN-mck" } },
    { title: "He laughed at RM15 of gold", account: "Zahab", views: "44k views", preview: "rm15", source: { youtube: "QXsRIuvls_Y" } },
    { title: "The nasi lemak stall mistake", account: "Zahab", views: "33k views", preview: "nasi-lemak", source: { youtube: "9mm6neECmwY" } },
    { title: "Your bangle, on her wrist", account: "Zahab", views: "21k views", preview: "ipar", source: { youtube: "UkkromfHEiM" } },
    { title: "Mum's two bangles", account: "Zahab", views: "15k views", preview: "dua-gelang", source: { file: "/films/dua-gelang-full.mp4" } },
    { title: "Going home on RM1,230", account: "Zahab", views: "7.9k views", preview: "balik-kampung", source: { youtube: "LiucQzmB-J4" } },
    { title: "Where did the bonus go?", account: "Zahab", views: "5.4k views", preview: "bonus", source: { youtube: "rbB9LydwKIg" } },
    { title: "Last day at work", account: "Zahab", views: "4.4k views", preview: "last-day", source: { youtube: "t99AVLUslpg" } },
    { title: "Why gold shops scratch your gold", account: "Zahab", views: "2.8k views", preview: "gold-scratch", source: { youtube: "s9Ab439v3SU" } },
    { title: "Sambal paste ad", account: "Layar Cinta", preview: "sambal", source: { file: "/films/sambal-full.mp4" } },
    { title: "Crispy anchovy ad", account: "Layar Cinta", preview: "anchovy", source: { file: "/films/anchovy-full.mp4" } },
  ],
  accounts: [
    {
      name: "Zahab",
      about: "Money stories in Malay, animated in 3D",
      links: [
        { label: "TikTok", href: "https://www.tiktok.com/@zahab.tech" },
        { label: "Instagram", href: "https://www.instagram.com/zahab.tech/" },
        { label: "YouTube", href: "https://www.youtube.com/@ZahabTech" },
        { label: "Threads", href: "https://www.threads.com/@zahab.tech" },
        { label: "X", href: "https://x.com/Zahabtech" },
        { label: "Facebook", href: "https://www.facebook.com/zahabtechofficial" },
      ],
    },
    {
      name: "Layar Cinta",
      about: "Animated family drama and kitchen product ads",
      links: [
        { label: "TikTok", href: "https://www.tiktok.com/@layarcintaofficial" },
        { label: "Facebook", href: "https://www.facebook.com/layarcintaofficial" },
      ],
    },
  ],
};
