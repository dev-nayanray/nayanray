/* ------------------------------------------------------------------ */
/*  Built-in About content. The admin panel's Portfolio content page  */
/*  can replace these; the site falls back to them when nothing is    */
/*  saved or the backend is asleep.                                   */
/* ------------------------------------------------------------------ */

export interface ExperienceItem {
  year: string;
  title: string;
  company: string;
  description: string;
  achievements: string[];
}

export interface CurrentWorkItem {
  name: string;
  tech: string;
  status: string;
}

// Real roles only. Add a start year to "year" when you want it shown.
export const EXPERIENCE: ExperienceItem[] = [
  {
    year: "Present",
    title: "WordPress Development Lead",
    company: "Godevs (web development and digital agency)",
    description:
      "I run the WordPress development department and take client themes and plugins from the brief to the handover. I lead Cartiva, a free WooCommerce block theme for the WordPress.org directory.",
    achievements: ["Department lead", "WooCommerce themes and plugins", "WordPress.org themes"],
  },
  {
    year: "Present",
    title: "Freelance Full Stack Developer",
    company: "Fiverr",
    description:
      "I deliver WordPress, WooCommerce and custom web projects for clients abroad, working directly with each client from scoping to launch.",
    achievements: ["Direct client work", "Integrations and payments", "Custom web apps"],
  },
];

// Things I'm building now. Each one is in my GitHub.
export const CURRENT_WORK: CurrentWorkItem[] = [
  { name: "WooCommerce support agent", tech: "AI support chat in English and Bangla; refunds wait for staff approval. TypeScript, Claude API, React", status: "In Progress" },
  { name: "Cartiva", tech: "Free WooCommerce block theme for the WordPress.org directory", status: "In Progress" },
  { name: "Davance Resolve", tech: "AI-assisted video production pipeline with owner approval. Python, FastAPI, Next.js", status: "In Progress" },
];
