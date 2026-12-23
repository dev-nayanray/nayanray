// Services Nayan actually offers. The backend seed keeps the same list, but
// the live database can still hold older placeholder rows (mobile apps,
// UI/UX design) until the backend is redeployed, so the site filters those
// out here and falls back to this list when nothing real is left.

export interface ServiceItem {
  id: number | string;
  title: string;
  description: string;
  icon: string;
  features: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: "wordpress-plugins",
    title: "WordPress Plugin Development",
    description: "Custom WordPress plugins built from scratch: admin dashboards, shortcodes, REST API endpoints, WooCommerce extensions and third-party API integrations.",
    icon: "FaPlug",
    features: ["Custom plugins from scratch", "WooCommerce extensions", "REST API integration", "Gutenberg blocks"],
  },
  {
    id: "wordpress-themes",
    title: "WordPress Theme Development",
    description: "Performance-first WordPress themes with clean code, block editor support and Elementor compatibility.",
    icon: "FaPaintBrush",
    features: ["Custom theme from scratch", "Block themes", "Child theme development", "Core Web Vitals work"],
  },
  {
    id: "woocommerce",
    title: "WooCommerce & E-commerce",
    description: "Online store builds: product systems, payment gateways (bKash, Nagad, UddoktaPay, Stripe), inventory and checkout changes.",
    icon: "FaShoppingCart",
    features: ["Full store setup", "bKash / Nagad / Stripe", "HPOS compatible", "Checkout customization"],
  },
  {
    id: "web-apps",
    title: "React & Web App Development",
    description: "Single-page apps and dashboards with React, TypeScript and Tailwind CSS, backed by Node.js, Laravel or Cloudflare Workers APIs.",
    icon: "FaCode",
    features: ["React + TypeScript", "Dashboards", "Node.js / Laravel APIs", "API-driven apps"],
  },
  {
    id: "ai-integrations",
    title: "AI & API Integrations",
    description: "Connect a store or app to the tools it depends on: LLM-powered support with human approval, couriers, webhooks and data sync.",
    icon: "FaRobot",
    features: ["LLM tool use with approval", "Courier and payment APIs", "Webhooks", "Background jobs"],
  },
  {
    id: "scraping-automation",
    title: "Web Scraping & Automation",
    description: "Python and PHP scrapers that collect, clean and publish data, with scheduling and polite rate limiting.",
    icon: "FaSpider",
    features: ["Python & PHP scrapers", "Auto-post via WP REST API", "Cron scheduling", "Rate limiting"],
  },
  {
    id: "telegram-bots",
    title: "Telegram Bot Development",
    description: "Telegram bots for business: store managers, order notifications and customer support bots.",
    icon: "FaTelegram",
    features: ["Store & order bots", "Support bots", "Webhook setup", "Multi-language bots"],
  },
  {
    id: "speed-seo",
    title: "Speed & SEO Optimization",
    description: "Make existing sites faster and easier to find: caching, image optimization, schema markup and technical SEO fixes.",
    icon: "FaRocket",
    features: ["Caching & CDN setup", "Core Web Vitals fixes", "Schema markup", "Technical SEO audit"],
  },
];

// Old placeholder rows that may still be in the live database.
export const RETIRED_SERVICE_TITLES = [
  "Web Development",
  "Mobile Development",
  "UI/UX Design",
  "E-commerce Solutions",
];

// Placeholder projects removed from the site.
export const RETIRED_PROJECT_TITLES = ["Mobile Fitness App", "SaaS Dashboard"];

const norm = (s: string) => s.trim().toLowerCase();

export function realServices<T extends { title: string }>(rows: T[] | null | undefined): (T | ServiceItem)[] {
  const kept = (rows ?? []).filter(
    (r) => !RETIRED_SERVICE_TITLES.some((t) => norm(t) === norm(r.title)),
  );
  return kept.length > 0 ? kept : SERVICES;
}

export function realProjects<T extends { title: string }>(rows: T[] | null | undefined): T[] {
  return (rows ?? []).filter(
    (r) => !RETIRED_PROJECT_TITLES.some((t) => norm(t) === norm(r.title)),
  );
}
