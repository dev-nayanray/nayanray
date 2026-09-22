import { sequelize } from "../models/index.js";
import Project from "../models/Project.js";
import BlogPost from "../models/BlogPost.js";
import Service from "../models/Service.js";
import User from "../models/User.js";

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

    // Seed Projects
    // Each project ships 2 demo images so the scroll gallery has something to
    // show out of the box — swap these for real project screenshots via the
    // admin panel.
    const projects = [
      {
        title: "Portfolio Website",
        description: "A modern portfolio built with React, TypeScript, and Tailwind CSS featuring smooth animations and responsive design.",
        images: [
          "https://images.unsplash.com/photo-1522204501860-5b2cb5300d40?auto=format&fit=crop&w=1200&q=60",
          "https://images.unsplash.com/photo-1517433456452-f9633a875f6f?auto=format&fit=crop&w=1200&q=60"
        ],
        liveLink: "#",
        githubLink: "#",
        technologies: ["React", "TypeScript", "Tailwind CSS", "Framer Motion"],
        category: "Web Development",
        icon: "FaCode",
        gradient: "from-blue-500 to-cyan-500",
        featured: true
      },
      {
        title: "E-commerce Website",
        description: "Full-featured online store built with WooCommerce and WordPress, featuring product management and secure payments.",
        images: [
          "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=60",
          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=60"
        ],
        liveLink: "#",
        githubLink: "#",
        technologies: ["WordPress", "WooCommerce", "PHP", "JavaScript"],
        category: "E-commerce",
        icon: "FaShoppingCart",
        gradient: "from-purple-500 to-pink-500",
        featured: true
      },
      {
        title: "Loan Management System",
        description: "Custom PHP & MySQL application with responsive UI using Tailwind CSS for financial institutions.",
        images: [
          "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=60",
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=60"
        ],
        liveLink: "#",
        githubLink: "#",
        technologies: ["PHP", "MySQL", "Tailwind CSS", "JavaScript"],
        category: "Web Application",
        icon: "FaChartLine",
        gradient: "from-green-500 to-emerald-500"
      },
      {
        title: "3D Wardrobe Configurator",
        description: "Interactive 3D product configurator built with Three.js and WordPress for custom furniture.",
        images: [
          "https://images.unsplash.com/photo-1517433456452-f9633a875f6f?auto=format&fit=crop&w=1200&q=60",
          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=60"
        ],
        liveLink: "#",
        githubLink: "#",
        technologies: ["Three.js", "WordPress", "JavaScript", "WebGL"],
        category: "3D Web",
        icon: "FaCube",
        gradient: "from-amber-500 to-orange-500"
      },
      {
        title: "Mobile Fitness App",
        description: "Cross-platform mobile application for fitness tracking with real-time analytics and social features.",
        images: [
          "https://images.unsplash.com/photo-1522204501860-5b2cb5300d40?auto=format&fit=crop&w=1200&q=60",
          "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=60"
        ],
        liveLink: "#",
        githubLink: "#",
        technologies: ["React Native", "Firebase", "Redux", "Node.js"],
        category: "Mobile App",
        icon: "FaMobile",
        gradient: "from-red-500 to-rose-500"
      },
      {
        title: "SaaS Dashboard",
        description: "Enterprise SaaS dashboard with real-time analytics, user management, and reporting features.",
        images: [
          "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=60",
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=60"
        ],
        liveLink: "#",
        githubLink: "#",
        technologies: ["Next.js", "TypeScript", "Prisma", "PostgreSQL"],
        category: "Web Application",
        icon: "FaChartLine",
        gradient: "from-indigo-500 to-blue-500"
      }
    ];

    if ((await Project.count()) === 0) {
      await Project.bulkCreate(projects);
      console.log("Projects seeded successfully");
    } else {
      console.log("Projects already exist, skipping seed");
    }

    // Seed Blog Posts
    const blogPosts = [
      {
        title: "Designing a Modern Portfolio with React + Tailwind CSS",
        date: "October 5, 2025",
        author: "Nayan Ray",
        excerpt: "Learn how to craft a visually appealing and high-performance portfolio using React, Vite, and Tailwind CSS with smooth animations and best practices.",
        image: "https://images.unsplash.com/photo-1522204501860-5b2cb5300d40?auto=format&fit=crop&w=800&q=60",
        readTime: "8 min read",
        category: "Web Development",
        tags: ["React", "Tailwind CSS", "Portfolio"]
      },
      {
        title: "Optimizing Your Website for Lightning-Fast Performance",
        date: "September 20, 2025",
        author: "Nayan Ray",
        excerpt: "Discover proven strategies to boost your site speed and improve SEO ranking using Vite, lazy loading, and image optimization techniques.",
        image: "https://images.unsplash.com/photo-1517433456452-f9633a875f6f?auto=format&fit=crop&w=800&q=60",
        readTime: "12 min read",
        category: "Performance",
        tags: ["SEO", "Optimization", "Core Web Vitals"]
      },
      {
        title: "Building Scalable Frontend Systems with TypeScript",
        date: "August 12, 2025",
        author: "Nayan Ray",
        excerpt: "TypeScript helps developers build reliable, maintainable codebases. Learn best practices and patterns for scalable React projects in enterprise applications.",
        image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=60",
        readTime: "10 min read",
        category: "TypeScript",
        tags: ["TypeScript", "React", "Best Practices"]
      },
      {
        title: "Modern State Management in React Applications",
        date: "July 28, 2025",
        author: "Nayan Ray",
        excerpt: "Exploring modern state management solutions from Context API to Zustand and their practical applications in real-world projects.",
        image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=60",
        readTime: "15 min read",
        category: "React",
        tags: ["React", "State Management", "Zustand"]
      },
      {
        title: "The Complete Guide to WordPress Theme Development",
        date: "June 15, 2025",
        author: "Nayan Ray",
        excerpt: "A comprehensive guide to building custom WordPress themes from scratch with modern development practices and security considerations.",
        image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=60",
        readTime: "20 min read",
        category: "WordPress",
        tags: ["WordPress", "Theme Development", "PHP"]
      },
      {
        title: "Mastering CSS Grid and Flexbox for Modern Layouts",
        date: "May 8, 2025",
        author: "Nayan Ray",
        excerpt: "Deep dive into CSS Grid and Flexbox with practical examples and real-world use cases for creating responsive, modern web layouts.",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=60",
        readTime: "14 min read",
        category: "CSS",
        tags: ["CSS", "Grid", "Flexbox", "Responsive"]
      }
    ];

    if ((await BlogPost.count()) === 0) {
      await BlogPost.bulkCreate(blogPosts);
      console.log("Blog posts seeded successfully");
    } else {
      console.log("Blog posts already exist, skipping seed");
    }

    // Seed Services — real services offered by Nayan Ray, kept in
    // sync with the skills/live projects listed on the site.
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

    // Services are synced (not skipped) so the live site always shows
    // the real offering — stale seeded rows are removed, missing ones
    // inserted. Titles edited later via the admin panel are preserved
    // because we only destroy rows whose title matches an OLD seed title.
    const knownSeedTitles = [
      "Web Development", "Mobile Development", "UI/UX Design", "E-commerce Solutions",
    ];
    const existingServices = await Service.findAll();
    const wantedTitles = new Set(services.map((s) => s.title));
    for (const row of existingServices) {
      // Only replace rows we know came from a previous seed; admin-created
      // rows with custom titles are left untouched unless they collide.
      if (knownSeedTitles.includes(row.title) || wantedTitles.has(row.title)) {
        await row.destroy();
      }
    }
    await Service.bulkCreate(services);
    console.log("Services synced successfully");

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};

export default seedDatabase;
