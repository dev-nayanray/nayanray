/* ------------------------------------------------------------------ */
/*  Real projects and blog posts.                                      */
/*                                                                    */
/*  The JSON files are shared with the backend, which copies them into */
/*  the database once. The site shows them straight away, then uses    */
/*  the API's version (editable in the admin panel) when it answers.   */
/*  That also keeps the site complete while the API is asleep.         */
/* ------------------------------------------------------------------ */
import projectRows from "../../backend/content/projects.json";

export interface ProjectItem {
  id?: number;
  slug?: string | null;
  title: string;
  description: string;
  images: string[];
  liveLink?: string | null;
  githubLink?: string | null;
  technologies: string[];
  category: string;
  icon: string;
  gradient: string;
  featured: boolean;
}

export interface PostItem {
  id?: number;
  slug?: string | null;
  title: string;
  date: string;
  author: string;
  excerpt: string;
  content?: string | null;
  image: string;
  readTime: string;
  category: string;
  tags: string[];
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export const PROJECTS: ProjectItem[] = projectRows;

// Separate chunk: the article text is only downloaded on pages that need it.
export const loadPosts = (): Promise<PostItem[]> =>
  import("../../backend/content/posts.json").then((m) => m.default);

// Demo rows that stay in the live database until the backend is redeployed.
const DEMO_TITLES = new Set([
  "Portfolio Website",
  "E-commerce Website",
  "Loan Management System",
  "3D Wardrobe Configurator",
  "Mobile Fitness App",
  "SaaS Dashboard",
  "Designing a Modern Portfolio with React + Tailwind CSS",
  "Optimizing Your Website for Lightning-Fast Performance",
  "Building Scalable Frontend Systems with TypeScript",
  "Modern State Management in React Applications",
  "The Complete Guide to WordPress Theme Development",
  "Mastering CSS Grid and Flexbox for Modern Layouts",
]);

/* A backend with the `slug` column already holds the real content, so its
 * answer is final, including anything deleted in the admin panel. An older
 * one only has demo rows plus the owner's own, so those are added to ours. */
export function mergeRows<T extends { title: string; slug?: string | null }>(
  builtIn: T[],
  api: T[] | null | undefined,
): T[] {
  if (!Array.isArray(api) || api.length === 0) return builtIn;
  const isDemo = (row: T) => !row.slug && DEMO_TITLES.has(row.title.trim());
  // Trust the API only once the backend has replaced its demo rows.
  if (api.some((row) => "slug" in row) && !api.some(isDemo)) return api;
  const ours = new Set(builtIn.map((row) => row.slug));
  return [...builtIn, ...api.filter((row) => !isDemo(row) && !(row.slug && ours.has(row.slug)))];
}

/** Part of the URL that identifies a project or post. */
export const keyOf = (row: { id?: number; slug?: string | null }) => row.slug || String(row.id);

export const findByKey = <T extends { id?: number; slug?: string | null }>(rows: T[], key?: string) =>
  rows.find((row) => row.slug === key || String(row.id) === key);
