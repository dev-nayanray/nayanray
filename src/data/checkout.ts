/* ------------------------------------------------------------------ */
/*  Checkout catalog — display prices for the checkout page.           */
/*                                                                    */
/*  IMPORTANT: the backend (backend/routes/payment.js CATALOG) is the  */
/*  authoritative source for amounts charged. This file only decides  */
/*  what the UI shows. Keep both tables in sync when changing prices.  */
/* ------------------------------------------------------------------ */

export interface CheckoutItem {
  /** Catalog key sent to the backend — maps 1:1 to the server CATALOG */
  key: string;
  name: string;
  /** Short subtitle under the name in the order summary */
  detail: string;
  /** USD price shown in UI (server charges this × 100) */
  price: number;
  /** "monthly" | "yearly" for subscriptions, null for one-time */
  cycle: "monthly" | "yearly" | null;
  sites: number;
  /** Who the license email/setup links target */
  kind: "plugin-plan" | "product";
}

export const CHECKOUT_CATALOG: Record<string, CheckoutItem> = {
  "plan:personal:monthly": { key: "plan:personal:monthly", name: "Personal Plan", detail: "WooTelegram Premium · 1 site", price: 19, cycle: "monthly", sites: 1, kind: "plugin-plan" },
  "plan:personal:yearly": { key: "plan:personal:yearly", name: "Personal Plan", detail: "WooTelegram Premium · 1 site", price: 190, cycle: "yearly", sites: 1, kind: "plugin-plan" },
  "plan:business:monthly": { key: "plan:business:monthly", name: "Business Plan", detail: "WooTelegram Premium · 3 sites", price: 49, cycle: "monthly", sites: 3, kind: "plugin-plan" },
  "plan:business:yearly": { key: "plan:business:yearly", name: "Business Plan", detail: "WooTelegram Premium · 3 sites", price: 490, cycle: "yearly", sites: 3, kind: "plugin-plan" },
  "plan:agency:monthly": { key: "plan:agency:monthly", name: "Agency Plan", detail: "WooTelegram Premium · 10 sites", price: 99, cycle: "monthly", sites: 10, kind: "plugin-plan" },
  "plan:agency:yearly": { key: "plan:agency:yearly", name: "Agency Plan", detail: "WooTelegram Premium · 10 sites", price: 990, cycle: "yearly", sites: 10, kind: "plugin-plan" },

  "product:wp-audio-player": { key: "product:wp-audio-player", name: "WP Audio Player", detail: "One-time · lifetime use, 1 year updates", price: 19, cycle: null, sites: 1, kind: "product" },
  "product:learnpress-negative-marking": { key: "product:learnpress-negative-marking", name: "LearnPress Negative Marking", detail: "One-time · lifetime use, 1 year updates", price: 29, cycle: null, sites: 1, kind: "product" },
  "product:wp-best-portfolio-theme": { key: "product:wp-best-portfolio-theme", name: "WP Best Portfolio Theme", detail: "One-time · lifetime use, 1 year updates", price: 39, cycle: null, sites: 1, kind: "product" },
  "product:coupon-deals-kit": { key: "product:coupon-deals-kit", name: "Coupon & Deals Kit", detail: "One-time · lifetime use, 1 year updates", price: 49, cycle: null, sites: 1, kind: "product" },
  "product:wp-scraping-toolkit": { key: "product:wp-scraping-toolkit", name: "WP Scraping Toolkit", detail: "One-time · lifetime use, 1 year updates", price: 39, cycle: null, sites: 1, kind: "product" },
  "product:auto-job-scraper-poster": { key: "product:auto-job-scraper-poster", name: "Auto Job Scraper + Poster", detail: "One-time · lifetime use, 1 year updates", price: 59, cycle: null, sites: 1, kind: "product" },
};

/** Resolve ?plan=&cycle= or ?product= query params into a catalog item. */
export function resolveCheckoutItem(params: URLSearchParams): CheckoutItem {
  const product = params.get("product");
  if (product && CHECKOUT_CATALOG[`product:${product}`]) {
    return CHECKOUT_CATALOG[`product:${product}`];
  }

  const plan = params.get("plan") || "business";
  const cycle = params.get("cycle") === "monthly" ? "monthly" : "yearly";
  return CHECKOUT_CATALOG[`plan:${plan}:${cycle}`] || CHECKOUT_CATALOG["plan:business:yearly"];
}

/** Well-known Stripe test cards shown in test mode. */
export const STRIPE_TEST_CARDS = [
  { number: "4242 4242 4242 4242", label: "Succeeds" },
  { number: "4000 0025 0000 3155", label: "Requires 3D Secure" },
  { number: "4000 0000 0000 0002", label: "Declines" },
];
