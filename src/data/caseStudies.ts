/* ------------------------------------------------------------------ */
/*  Case studies shown on the home page. Written into the code so     */
/*  they show even when the projects API is asleep or down.          */
/*  Add a "result" only when it's a real, provable number.            */
/* ------------------------------------------------------------------ */

export interface CaseStudy {
  name: string;
  /** Matches the project in backend/content/projects.json */
  slug?: string;
  image?: string;
  problem: string;
  built: string;
  result?: string;
  stack: string[];
  github?: string;
  liveUrl?: string;
  note?: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    name: "CODSure",
    slug: "codsure",
    image: "/work/codsure-1.webp",
    problem: "Cash-on-delivery orders often fail at the door, and the store pays the courier both ways.",
    built: "A WooCommerce plugin, a hosted service and a dashboard that confirm each order and score its fraud risk before it ships.",
    stack: ["Cloudflare Workers", "Hono", "D1", "React", "PHP"],
    github: "https://github.com/dev-nayanray/codsure",
  },
  {
    name: "WooCommerce support agent",
    problem: "Store staff spend their day answering \"where is my order?\" in two languages.",
    built: "An AI support chat that answers order and policy questions in English, Bangla and Banglish. Refunds and cancellations are only drafted; staff approve them in a dashboard, and a double click can't refund twice.",
    stack: ["TypeScript", "Claude API", "Cloudflare Workers", "React", "PHP"],
    note: "Code available on request",
  },
  {
    name: "Davance Resolve",
    slug: "davance-resolve",
    image: "/work/davance-1.webp",
    problem: "Producing a video in DaVinci Resolve takes many manual steps, and one wrong step means redoing work.",
    built: "An AI-assisted pipeline for DaVinci Resolve with a fixed workflow engine and owner approval at every critical step.",
    stack: ["Python", "FastAPI", "SQLAlchemy", "Redis", "Next.js"],
    github: "https://github.com/dev-nayanray/davance-resolve",
  },
  {
    name: "UniSphere",
    slug: "unisphere",
    image: "/work/unisphere-1.webp",
    problem: "Students and teachers juggled a university portal and a separate classroom tool.",
    built: "One login for the university portal and a virtual classroom; classroom grades flow straight into official results.",
    stack: ["Laravel 12", "React", "Docker", "GitHub Actions"],
    github: "https://github.com/dev-nayanray/unisphere",
  },
];
