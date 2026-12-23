/* ------------------------------------------------------------------ */
/*  Product catalog — single source of truth for the /products page    */
/*                                                                    */
/*  Every product here is real — built by Nayan Ray and either live,  */
/*  downloadable, or in active development. Categories mirror what a  */
/*  digital store sells: Plugins, Themes, Scripts, SaaS.              */
/* ------------------------------------------------------------------ */

export type ProductCategory = "plugin" | "theme" | "script" | "saas";

export type ProductStatus = "live" | "beta" | "coming-soon";

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: ProductCategory;
  status: ProductStatus;
  /** "Free", "$19/mo", "$49", "Custom" etc. */
  price: string;
  /** Numeric price used by checkout (USD, one-time or per cycle). */
  checkoutPrice?: number;
  /** Internal route (Link) vs external URL (anchor). */
  link: string;
  external?: boolean;
  docsLink?: string;
  icon: string; // react-icons/fa component name, resolved in the page
  /** Optional product logo image; shown in place of the icon chip. */
  logo?: string;
  gradient: string; // tailwind gradient classes for the icon chip
  features: string[];
  stats?: { label: string; value: string }[];
  badge?: string;
  featured?: boolean;
}

export const CATEGORY_META: Record<
  ProductCategory,
  { label: string; plural: string }
> = {
  plugin: { label: "Plugin", plural: "Plugins" },
  theme: { label: "Theme", plural: "Themes" },
  script: { label: "Script", plural: "Scripts" },
  saas: { label: "SaaS", plural: "SaaS" },
};

export const PRODUCTS: Product[] = [
  /* ------------------------- Desktop apps --------------------------- */
  {
    id: "ytauto-studio",
    name: "ytauto Studio",
    tagline: "Make and schedule YouTube videos from your own computer",
    description:
      "A desktop app for Windows and Mac that researches topics, writes scripts, builds the video, scores titles and thumbnails, holds weak videos for review and schedules the rest on YouTube, using your own AI keys. 7-day free trial.",
    category: "saas",
    status: "live",
    price: "From $19/mo",
    checkoutPrice: 19,
    link: "/ytauto/",
    external: true,
    icon: "FaYoutube",
    logo: "/ytauto/logo-256.webp",
    gradient: "from-red-500 to-rose-600",
    features: [
      "Tech, Meditation & Tutorial studios",
      "AI Manager with daily reports",
      "Quality gate before upload",
      "Windows & Mac · 7-day free trial",
    ],
    stats: [
      { label: "Studios", value: "3" },
      { label: "Free trial", value: "7 days" },
      { label: "Lifetime", value: "$99" },
    ],
    badge: "New",
    featured: true,
  },

  /* ----------------------------- Plugins ---------------------------- */
  {
    id: "markhubs-store-manager-for-telegram",
    name: "Markhubs Store Manager for Telegram",
    tagline: "Free WooCommerce ↔ Telegram bot plugin",
    description:
      "Turn Telegram into a storefront. 25 bot commands, real-time order notifications, product search, and order tracking — zero dependencies, GPL licensed.",
    category: "plugin",
    status: "live",
    price: "Free",
    link: "/markhubs-store-manager-for-telegram",
    docsLink: "/markhubs-store-manager-for-telegram/docs",
    icon: "FaTelegram",
    gradient: "from-sky-500 to-blue-600",
    features: [
      "25 core bot commands",
      "Real-time order notifications",
      "Product search & catalog",
      "Zero dependencies · GPL-2.0",
    ],
    stats: [
      { label: "Commands", value: "25" },
      { label: "Dependencies", value: "0" },
      { label: "License", value: "GPL" },
    ],
    badge: "Free Forever",
    featured: true,
  },
  {
    id: "wootelegram-manager-premium",
    name: "WooTelegram Manager Premium",
    tagline: "AI-powered Telegram commerce suite",
    description:
      "The premium edition of the Telegram bot: AI customer support (Llama 3.3 70B), CRM with Kanban pipeline, automation rules, multi-agent inbox, WhatsApp Business API, and 116+ commands.",
    category: "plugin",
    status: "live",
    price: "From $19/mo",
    checkoutPrice: 19,
    link: "/premium",
    icon: "FaRobot",
    gradient: "from-violet-500 to-purple-600",
    features: [
      "116+ bot commands",
      "AI support · 10 languages",
      "CRM + automation rules",
      "Instant license activation",
    ],
    stats: [
      { label: "Commands", value: "116+" },
      { label: "Languages", value: "10" },
    ],
    badge: "Featured",
    featured: true,
  },
  {
    id: "learnpress-negative-marking",
    name: "LearnPress Negative Marking",
    tagline: "Quiz addon for LearnPress LMS",
    description:
      "Adds negative marking to LearnPress quizzes — deduct points for wrong answers, per-question penalties, and detailed scoring rules for exam-style e-learning sites.",
    category: "plugin",
    status: "beta",
    price: "$29",
    checkoutPrice: 29,
    link: "/checkout?product=learnpress-negative-marking",
    icon: "FaGraduationCap",
    gradient: "from-emerald-500 to-teal-600",
    features: [
      "Per-question penalty rules",
      "Exam-style scoring mode",
      "LearnPress 4.x compatible",
      "Detailed result breakdown",
    ],
    badge: "Beta",
  },
  {
    id: "wp-audio-player",
    name: "WP Audio Player",
    tagline: "WordPress audio player with playlists",
    description:
      "A custom-built audio player plugin with playlist support, a shortcode generator, and a modern dashboard. Fully compatible with Elementor and Astra themes.",
    category: "plugin",
    status: "live",
    price: "$19",
    checkoutPrice: 19,
    link: "/checkout?product=wp-audio-player",
    icon: "FaHeadphones",
    gradient: "from-rose-500 to-pink-600",
    features: [
      "Playlist support",
      "Shortcode generator",
      "Elementor & Astra compatible",
      "Modern player templates",
    ],
  },

  /* ----------------------------- Themes ----------------------------- */
  {
    id: "wp-best-portfolio-theme",
    name: "WP Best Portfolio Theme",
    tagline: "Fast, SEO-first WordPress portfolio theme",
    description:
      "A lightweight portfolio theme tuned for Core Web Vitals — built for developers, agencies, and freelancers who need their work to load instantly and rank well.",
    category: "theme",
    status: "live",
    price: "$39",
    checkoutPrice: 39,
    link: "https://wpbestportfoliotheme.top",
    external: true,
    icon: "FaPaintBrush",
    gradient: "from-amber-500 to-orange-600",
    features: [
      "Core Web Vitals optimized",
      "Schema/SEO built in",
      "One-click demo import",
      "Elementor ready",
    ],
  },
  {
    id: "coupon-deals-theme",
    name: "Coupon & Deals Kit",
    tagline: "WordPress coupon site system",
    description:
      "A complete coupon & deals website: theme + custom plugin with deal listings, affiliate link cloaking, expiry countdowns, and SEO-optimized structured data. Live at coupon.wpbestportfoliotheme.top.",
    category: "theme",
    status: "live",
    price: "$49",
    checkoutPrice: 49,
    link: "https://coupon.wpbestportfoliotheme.top",
    external: true,
    icon: "FaTags",
    gradient: "from-red-500 to-rose-600",
    features: [
      "Deal & coupon post types",
      "Affiliate link management",
      "Expiry countdown timers",
      "SEO structured data",
    ],
  },

  /* ---------------------------- Scripts ----------------------------- */
  {
    id: "auto-job-scraper-poster",
    name: "Auto Job Scraper + Poster",
    tagline: "bdjobs → WordPress automation script",
    description:
      "Python + PHP automation that scrapes job listings (title, description, author, image) from bdjobs.com and auto-publishes them to WordPress via REST API — with a dashboard and cron schedule system. Powers allbdjobs.com.",
    category: "script",
    status: "live",
    price: "$59",
    checkoutPrice: 59,
    link: "https://allbdjobs.com",
    external: true,
    icon: "FaSpider",
    gradient: "from-cyan-500 to-teal-600",
    features: [
      "Scrapes full listing details",
      "Auto-posts via WP REST API",
      "Cron scheduling dashboard",
      "Deduplication & logging",
    ],
    badge: "Client-built",
  },
  {
    id: "wp-scraping-toolkit",
    name: "WP Scraping Toolkit",
    tagline: "Content migration & scraping toolkit",
    description:
      "A reusable PHP scraping toolkit for migrating content into WordPress: paginated crawlers, image handling, category mapping, and rate limiting that respects the source site.",
    category: "script",
    status: "live",
    price: "$39",
    checkoutPrice: 39,
    link: "/checkout?product=wp-scraping-toolkit",
    icon: "FaCode",
    gradient: "from-indigo-500 to-blue-600",
    features: [
      "Paginated crawl engine",
      "Image download & import",
      "Category & tag mapping",
      "Polite rate limiting",
    ],
  },

  /* ------------------------------ SaaS ------------------------------ */
  {
    id: "loan-management-system",
    name: "Loan Management System",
    tagline: "Full-featured lending SaaS platform",
    description:
      "A complete loan management web app: user verification, loan applications, admin dashboard with payments & analytics, bKash/Nagad integration, and repayment tracking.",
    category: "saas",
    status: "live",
    price: "Custom",
    link: "/contact",
    icon: "FaCoins",
    gradient: "from-yellow-500 to-amber-600",
    features: [
      "KYC user verification",
      "Admin analytics dashboard",
      "bKash / Nagad integration",
      "Repayment tracking",
    ],
  },
  {
    id: "sociends-platform",
    name: "Sociends Platform",
    tagline: "Community + shop with SSO",
    description:
      "A community and e-commerce platform with shared single sign-on — one account for the forum, the shop, and premium content. Built with React, Node.js, and a unified auth layer.",
    category: "saas",
    status: "beta",
    price: "Custom",
    link: "https://sociends.com",
    external: true,
    icon: "FaUsers",
    gradient: "from-fuchsia-500 to-purple-600",
    features: [
      "Single sign-on (SSO)",
      "Community + shop in one",
      "Premium content gating",
      "Role-based access",
    ],
  },
];

// Only facts that can be checked from the list above: no install counts or
// ratings until there is a public source for them.
export const PRODUCT_STATS = [
  { label: "Products", value: String(PRODUCTS.length) },
  { label: "Live now", value: String(PRODUCTS.filter((p) => p.status === "live").length) },
  { label: "Free plugins", value: String(PRODUCTS.filter((p) => p.price === "Free").length) },
  { label: "Support", value: "Direct" },
];
