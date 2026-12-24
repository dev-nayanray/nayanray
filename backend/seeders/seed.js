import { readFileSync } from "fs";
import { Op } from "sequelize";
import { sequelize } from "../models/index.js";
import ContentRelease from "../models/ContentRelease.js";
import Project from "../models/Project.js";
import BlogPost from "../models/BlogPost.js";
import Proposal from "../models/Proposal.js";
import Service from "../models/Service.js";
import User from "../models/User.js";

// The public site imports the same two files (src/data/content.ts), so it can
// show this content while the API is asleep.
const readContent = (name) =>
  JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), "utf8"));

// Image paths in the content files are relative to the public site.
const SITE_URL = (process.env.SITE_URL || "https://nayanray.com").replace(/\/$/, "");
const absolute = (path) => (path.startsWith("/") ? SITE_URL + path : path);

// Services offered by Nayan Ray.
const services = [
  {
    title: "WordPress Plugin Development",
    description: "Custom WordPress plugins built from scratch — admin dashboards, shortcodes, REST API endpoints, WooCommerce extensions, and third-party API integrations.",
    icon: "FaPlug",
    features: ["Custom plugins from scratch", "WooCommerce extensions", "REST API integration", "Gutenberg blocks"]
  },
  {
    title: "WordPress Theme Development",
    description: "Hand-crafted, performance-first WordPress themes with clean code, full Elementor compatibility, and Core Web Vitals scores in the green.",
    icon: "FaPaintBrush",
    features: ["Custom theme from scratch", "Elementor & Astra compatible", "Child theme development", "Core Web Vitals optimized"]
  },
  {
    title: "WooCommerce & E-commerce",
    description: "Complete online store builds — product systems, payment gateways (bKash, Nagad, UddoktaPay, Stripe), inventory, and checkout optimization.",
    icon: "FaShoppingCart",
    features: ["Full store setup", "bKash / Nagad / Stripe", "HPOS compatible", "Checkout customization"]
  },
  {
    title: "React & Web App Development",
    description: "Modern single-page applications and dashboards with React, TypeScript, and Tailwind CSS — fast, responsive, and built to scale.",
    icon: "FaCode",
    features: ["React + TypeScript", "Interactive dashboards", "Charts & analytics", "API-driven apps"]
  },
  {
    title: "Web Scraping & Automation",
    description: "Python and PHP scrapers that collect, clean, and auto-publish data — with cron scheduling, dashboards, and polite rate limiting.",
    icon: "FaSpider",
    features: ["Python & PHP scrapers", "Auto-post via WP REST API", "Cron scheduling system", "Anti-block strategies"]
  },
  {
    title: "Payment Gateway Integration",
    description: "Integrate local and global payment methods into any app — bKash, Nagad, UddoktaPay, Stripe, and PayPal, with webhooks and reconciliation.",
    icon: "FaCreditCard",
    features: ["bKash & Nagad API", "UddoktaPay", "Stripe & PayPal", "Webhook handling"]
  },
  {
    title: "Telegram Bot Development",
    description: "Telegram bots for business — store managers, order notifications, customer support bots, and AI-powered assistants.",
    icon: "FaTelegram",
    features: ["Store & order bots", "AI customer support", "Webhook auto-setup", "Multi-language bots"]
  },
  {
    title: "Speed & SEO Optimization",
    description: "Make existing sites fast and findable — caching, image optimization, schema markup, and technical SEO fixes that move rankings.",
    icon: "FaRocket",
    features: ["Caching & CDN setup", "Core Web Vitals fixes", "Schema markup", "Technical SEO audit"]
  }
];

// Rows created by earlier versions of this file. Nothing else is ever deleted.
const DEMO_PROJECT_TITLES = [
  "Portfolio Website", "E-commerce Website", "Loan Management System",
  "3D Wardrobe Configurator", "Mobile Fitness App", "SaaS Dashboard",
];
const DEMO_POST_TITLES = [
  "Designing a Modern Portfolio with React + Tailwind CSS",
  "Optimizing Your Website for Lightning-Fast Performance",
  "Building Scalable Frontend Systems with TypeScript",
  "Modern State Management in React Applications",
  "The Complete Guide to WordPress Theme Development",
  "Mastering CSS Grid and Flexbox for Modern Layouts",
];
const DEMO_SERVICE_TITLES = [
  "Web Development", "Mobile Development", "UI/UX Design", "E-commerce Solutions",
];

/* Replaces the demo content with real content, once per database. The
 * ContentRelease row is written in the same transaction, so a restart never
 * restores something that was later edited or deleted in the admin panel. */
const RELEASE = "2026-12-real-content";

// Shown on /health, so a failed update is visible without the server logs.
// Holds only the error type and Postgres code, never the message.
export const contentStatus = { state: "pending" };

const publishRealContent = () =>
  sequelize.transaction(async (transaction) => {
    // If two servers start at once, the primary key makes the second roll back.
    if (await ContentRelease.findByPk(RELEASE, { transaction })) return;
    await ContentRelease.create({ key: RELEASE }, { transaction });

    // A demo row that was edited to have a real link, or real body text, is kept.
    const removedProjects = await Project.destroy({
      where: { title: DEMO_PROJECT_TITLES, liveLink: { [Op.or]: [null, "", "#"] } },
      transaction,
    });
    const removedPosts = await BlogPost.destroy({
      where: { title: DEMO_POST_TITLES, content: { [Op.or]: [null, ""] } },
      transaction,
    });

    // Customer proposals can point at a demo service, which blocks deleting it.
    // Keep every proposal and its service name; clear only the link.
    const demoServices = await Service.findAll({ where: { title: DEMO_SERVICE_TITLES }, transaction });
    for (const service of demoServices) {
      const where = { serviceId: service.id };
      await Proposal.update({ serviceName: service.title }, { where: { ...where, serviceName: null }, transaction });
      await Proposal.update({ serviceId: null }, { where, transaction });
      await service.destroy({ transaction });
    }

    const addMissing = async (Model, field, rows) => {
      const existing = await Model.findAll({ attributes: [field], transaction });
      const have = new Set(existing.map((row) => row[field]));
      const missing = rows.filter((row) => !have.has(row[field]));
      await Model.bulkCreate(missing, { transaction });
      return missing.length;
    };
    const projects = readContent("projects").map((p) => ({ ...p, images: p.images.map(absolute) }));
    const posts = readContent("posts").map((p) => ({ ...p, image: absolute(p.image) }));
    const addedProjects = await addMissing(Project, "slug", projects);
    const addedPosts = await addMissing(BlogPost, "slug", posts);
    await addMissing(Service, "title", services);

    console.log(
      `[seed] Removed ${removedProjects} demo project(s) and ${removedPosts} demo post(s); ` +
        `added ${addedProjects} project(s) and ${addedPosts} post(s).`
    );
  });

const seedDatabase = async () => {
  try {
    // Seed Admin User (only if no users exist yet)
    // Password is passed plain - the User model's beforeCreate hook hashes it.
    // Pre-hashing here would double-hash it, breaking login.
    //
    // SECURITY: Previously defaulted to 'admin123' if ADMIN_SEED_PASSWORD
    // was unset. That meant any fresh deploy without the env var got a
    // known-weak admin password. Now we refuse to seed in production
    // unless a strong password is explicitly provided. In development
    // (NODE_ENV !== 'production') we fall back to a dev-only password
    // and log a warning so it's never silently insecure.
    const userCount = await User.count();
    if (userCount === 0) {
      const isProd = process.env.NODE_ENV === "production";
      const seedPassword = process.env.ADMIN_SEED_PASSWORD;

      if (isProd && !seedPassword) {
        // Refuse to seed with a weak default in production.
        console.error(
          "[seed] FATAL: ADMIN_SEED_PASSWORD environment variable is not set. " +
            "Refusing to seed admin user with a default password in production. " +
            "Set ADMIN_SEED_PASSWORD to a strong value (min 12 chars) and redeploy."
        );
        // Don't throw — let the rest of the seed run (projects, blog, etc.)
        // The admin can create the first user via /api/auth/register with
        // ENABLE_REGISTER=1, or by setting the env var and redeploying.
      } else {
        const password =
          seedPassword ||
          (isProd ? null : "dev-only-password-change-me");

        if (!password) {
          console.error(
            "[seed] Skipping admin seed — no ADMIN_SEED_PASSWORD set in production."
          );
        } else {
          if (!isProd && !seedPassword) {
            console.warn(
              "[seed] WARNING: Using dev-only default password. Set ADMIN_SEED_PASSWORD in production."
            );
          }
          const adminUser = {
            username: "admin",
            email: process.env.ADMIN_SEED_EMAIL || "admin@nayanray.com",
            password,
            role: "admin",
          };

          await User.create(adminUser);
          // Log only metadata — never the password or full user object.
          console.log(
            `[seed] Admin user seeded successfully (username=${adminUser.username}, email=${adminUser.email}).`
          );
        }
      }
    } else {
      console.log("Users already exist, skipping admin seed");
    }

    console.log("Admin user check finished");
  } catch (error) {
    console.error("Error seeding admin user:", error);
  }

  // Separate, so a problem with the admin user can't block the content.
  try {
    await publishRealContent();
    contentStatus.state = "ok";
    console.log("Content is up to date");
  } catch (error) {
    contentStatus.state = "failed";
    contentStatus.error = error.name;
    contentStatus.code = error.original?.code;
    console.error("Error publishing content:", error);
  }
};

export default seedDatabase;
