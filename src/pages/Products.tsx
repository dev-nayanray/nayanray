import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaCheck, FaArrowRight, FaExternalLinkAlt, FaRobot, FaTelegram,
  FaGraduationCap, FaHeadphones, FaPaintBrush, FaTags, FaSpider,
  FaCode, FaCoins, FaUsers, FaStore, FaShieldAlt, FaBolt, FaHeadset,
  FaSyncAlt, FaBookOpen, FaDownload, FaLaptopCode, FaYoutube,
} from "react-icons/fa";
import { useSeo } from "../hooks/useSeo";
import {
  PRODUCTS, PRODUCT_STATS, CATEGORY_META,
  type Product, type ProductCategory,
} from "../data/products";
import { PROFILE } from "../data/profile";

/* ------------------------------------------------------------------ */
/*  Icon registry — product data stores icon names as strings so the  */
/*  catalog stays serializable (it can later move to the DB).          */
/* ------------------------------------------------------------------ */
const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  FaRobot, FaTelegram, FaGraduationCap, FaHeadphones, FaPaintBrush,
  FaTags, FaSpider, FaCode, FaCoins, FaUsers, FaYoutube,
};

type Filter = "all" | ProductCategory;

const STATUS_STYLES: Record<Product["status"], string> = {
  live: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  beta: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  "coming-soon": "bg-surface-500/10 text-surface-700 dark:text-white/50 border-surface-500/20",
};

const TRUST_ITEMS = [
  {
    icon: FaShieldAlt,
    title: "GPL Licensed",
    description: "Free plugins are 100% GPL — no lock-in, no encryption.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: FaSyncAlt,
    title: "Free Updates",
    description: "Every purchase includes 1 year of updates & fixes.",
    color: "from-brand-500 to-brand-700",
  },
  {
    icon: FaHeadset,
    title: "Real Support",
    description: "Direct support from the developer, with no ticket queue in between.",
    color: "from-amber-500 to-orange-600",
  },
  {
    icon: FaBolt,
    title: "Instant Delivery",
    description: "License keys and downloads arrive immediately after checkout.",
    color: "from-sky-500 to-blue-600",
  },
];

export default function Products() {
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  useSeo({
    title: "Products — WordPress Plugins, Themes, Scripts & SaaS | Nayan Ray",
    description:
      "Premium WordPress plugins, themes, automation scripts, and SaaS platforms by Nayan Ray. Telegram commerce bots, portfolio themes, scraping toolkits, and more.",
    canonical: "/products",
    keywords: [
      "WordPress plugins",
      "WooCommerce Telegram plugin",
      "WordPress themes",
      "PHP automation scripts",
      "SaaS platform development",
      "buy WordPress plugin",
    ],
    ogType: "website",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Nayan Ray — Digital Products",
      itemListElement: PRODUCTS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "SoftwareApplication",
          name: p.name,
          applicationCategory: p.category === "plugin" ? "WordPressPlugin" : "WebApplication",
          operatingSystem: "Web",
          description: p.description,
          offers: {
            "@type": "Offer",
            price: p.checkoutPrice ?? 0,
            priceCurrency: "USD",
          },
        },
      })),
    },
  });

  const featured = useMemo(() => PRODUCTS.filter((p) => p.featured), []);
  const filtered = useMemo(
    () => (filter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter)),
    [filter]
  );

  const counts = useMemo(() => {
    const map: Record<Filter, number> = { all: PRODUCTS.length, plugin: 0, theme: 0, script: 0, saas: 0 };
    PRODUCTS.forEach((p) => { map[p.category] += 1; });
    return map;
  }, []);

  return (
    <main className="pt-20">
      {/* ============================== Hero ============================== */}
      <section className="relative py-20 px-4 sm:px-6 overflow-hidden bg-gradient-to-br from-surface-950 via-surface-900 to-surface-950">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute inset-0 opacity-5 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-500/20 mb-6"
          >
            <FaStore className="w-3 h-3" />
            Digital Product Store
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight"
          >
            Plugins, Themes, Scripts{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-purple-400">
              &amp; SaaS
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-5 text-lg text-white/50 max-w-2xl mx-auto leading-relaxed"
          >
            Plugins, scripts and tools I built, several of them first made for client projects.
            Support comes straight from me, the developer.
          </motion.p>

          {/* Stats strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {PRODUCT_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm p-4"
              >
                <div className="text-2xl font-bold bg-gradient-to-r from-brand-300 to-purple-300 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-xs text-white/40 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ======================== Featured spotlight ======================= */}
      <section className="relative -mt-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {featured.map((product, idx) => {
            const Icon = ICONS[product.icon] ?? FaCode;
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + idx * 0.1 }}
                className="group relative bg-surface-0 dark:bg-surface-900/60 rounded-3xl border border-surface-100 dark:border-white/10 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-premium)] overflow-hidden transition-all duration-300"
              >
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-500 to-purple-500" />
                <div className="p-6 md:p-8 grid md:grid-cols-[auto_1fr_auto] gap-6 items-center">
                  {product.logo ? (
                    <img src={product.logo} alt={`${product.name} logo`} width={64} height={64} className="w-16 h-16 rounded-[11px] shadow-lg group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${product.gradient} shadow-lg group-hover:scale-105 transition-transform duration-300`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                  )}

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-300 border border-brand-500/20 text-[11px] font-semibold uppercase tracking-wider">
                        {product.badge}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-50 dark:bg-white/5 text-surface-900/50 dark:text-white/40 border border-surface-100 dark:border-white/10 text-[11px] font-medium">
                        {CATEGORY_META[product.category].label}
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-surface-900 dark:text-white">
                      {product.name}
                    </h2>
                    <p className="text-sm text-surface-900/60 dark:text-white/50 mt-2 leading-relaxed max-w-xl">
                      {product.description}
                    </p>
                    {product.stats && (
                      <div className="flex flex-wrap gap-5 mt-4">
                        {product.stats.map((s) => (
                          <div key={s.label} className="flex items-baseline gap-1.5">
                            <span className="text-lg font-bold text-brand-600 dark:text-brand-300">{s.value}</span>
                            <span className="text-xs text-surface-900/40 dark:text-white/40">{s.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-stretch md:items-end gap-3 min-w-[150px]">
                    <div className="text-2xl font-bold text-surface-900 dark:text-white text-left md:text-right">
                      {product.price}
                    </div>
                    <ProductCTA product={product} />
                    {product.docsLink && (
                      <Link
                        to={product.docsLink}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-surface-900/70 dark:text-white/60 border border-surface-100 dark:border-white/10 hover:border-brand-500/40 hover:text-brand-600 dark:hover:text-brand-300 transition-all"
                      >
                        <FaBookOpen className="w-3.5 h-3.5" />
                        Documentation
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ====================== Filter + product grid ====================== */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-surface-900 dark:text-white tracking-tight">
              Browse all products
            </h2>
            <p className="mt-3 text-surface-900/60 dark:text-white/50">
              {PRODUCTS.length} products across plugins, themes, scripts, and SaaS.
            </p>
          </div>

          {/* Filter pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {(["all", "plugin", "theme", "script", "saas"] as Filter[]).map((key) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                  filter === key
                    ? "bg-gradient-to-r from-brand-500 to-brand-700 text-white border-transparent shadow-[var(--shadow-glow)]"
                    : "bg-surface-0 dark:bg-surface-900/60 text-surface-900/60 dark:text-white/60 border-surface-100 dark:border-white/10 hover:border-brand-500/40 hover:text-surface-900 dark:hover:text-white"
                }`}
              >
                {key === "all" ? "All Products" : CATEGORY_META[key].plural}
                <span className={`ml-2 text-xs ${filter === key ? "text-white/70" : "text-surface-900/30 dark:text-white/30"}`}>
                  {counts[key]}
                </span>
              </button>
            ))}
          </div>

          {/* Grid */}
          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((product) => {
                const Icon = ICONS[product.icon] ?? FaCode;
                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    className="group flex flex-col bg-surface-0 dark:bg-surface-900/60 rounded-2xl border border-surface-100 dark:border-white/10 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-premium)] hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                  >
                    <div className="p-6 flex-1">
                      <div className="flex items-start justify-between mb-4">
                        {product.logo ? (
                          <img src={product.logo} alt={`${product.name} logo`} width={44} height={44} loading="lazy" className="w-11 h-11 rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300" />
                        ) : (
                          <div className={`p-3 rounded-xl bg-gradient-to-br ${product.gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                        )}
                        <div className="flex flex-col items-end gap-1.5">
                          <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${STATUS_STYLES[product.status]}`}>
                            {product.status === "live" ? "Live" : product.status === "beta" ? "Beta" : "Coming Soon"}
                          </span>
                          {product.badge && (
                            <span className="px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-300 border border-brand-500/20 text-[11px] font-semibold">
                              {product.badge}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-[11px] font-semibold uppercase tracking-wider text-surface-900/40 dark:text-white/40 mb-1">
                        {CATEGORY_META[product.category].label}
                      </div>
                      <h3 className="text-lg font-bold text-surface-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs text-brand-600 dark:text-brand-400 font-medium mt-0.5 mb-2">{product.tagline}</p>
                      <p className="text-sm text-surface-900/60 dark:text-white/50 leading-relaxed mb-4">
                        {product.description}
                      </p>

                      <ul className="space-y-2">
                        {product.features.map((feature) => (
                          <li key={feature} className="flex items-center gap-2 text-xs text-surface-900/60 dark:text-white/50">
                            <FaCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="px-6 pb-6 flex items-center justify-between gap-3 border-t border-surface-100 dark:border-white/5 pt-4 mt-2">
                      <div className="text-lg font-bold text-surface-900 dark:text-white">{product.price}</div>
                      <ProductCTA product={product} small />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* =========================== Trust strip =========================== */}
      <section className="py-16 px-4 sm:px-6 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-500/20 mb-5">
              <FaShieldAlt className="w-3 h-3" />
              Why buy from me
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-surface-900 dark:text-white tracking-tight">
              Built on real client work
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(idx * 0.05, 0.3) }}
                  className="group bg-surface-0 dark:bg-surface-900/60 rounded-2xl p-6 border border-surface-100 dark:border-white/10 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-premium)] hover:-translate-y-1 transition-all duration-300"
                >
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${item.color} shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-base font-semibold text-surface-900 dark:text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-surface-900/60 dark:text-white/50 leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-3xl p-10 md:p-14 shadow-[var(--shadow-premium)]">
            <FaLaptopCode className="w-10 h-10 text-white/80 mx-auto mb-5" />
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
              Need something custom?
            </h2>
            <p className="text-white/70 text-lg mb-8 max-w-2xl mx-auto">
              Every product here started as a client request. If you need a custom plugin,
              theme, scraper, or SaaS platform built for your business — let's talk.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/start-a-project"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-brand-700 font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                Start a Custom Project
                <FaArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/10 backdrop-blur border border-white/30 text-white font-bold rounded-xl hover:bg-white/20 transition-all"
              >
                <FaDownload className="w-4 h-4" />
                Email Me
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*  Product CTA — internal Link vs external anchor, sized variants     */
/* ------------------------------------------------------------------ */
function ProductCTA({ product, small = false }: { product: Product; small?: boolean }) {
  const base = small
    ? "px-4 py-2 text-xs"
    : "px-5 py-2.5 text-sm";
  const cls = `${base} inline-flex items-center justify-center gap-2 font-semibold rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 text-white shadow-[var(--shadow-glow)] hover:shadow-[var(--shadow-premium)] hover:-translate-y-0.5 transition-all whitespace-nowrap`;

  if (product.external) {
    return (
      <a href={product.link} target="_blank" rel="noopener noreferrer" className={cls}>
        View {small && "Site"}
        {!small && "Product"}
        <FaExternalLinkAlt className={small ? "w-2.5 h-2.5" : "w-3 h-3"} />
      </a>
    );
  }

  return (
    <Link to={product.link} className={cls}>
      {product.link.startsWith("/checkout") ? (
        <>
          Buy Now
          <FaArrowRight className={small ? "w-2.5 h-2.5" : "w-3 h-3"} />
        </>
      ) : product.price === "Free" ? (
        <>
          Get Started
          <FaDownload className={small ? "w-2.5 h-2.5" : "w-3 h-3"} />
        </>
      ) : (
        <>
          View Details
          <FaArrowRight className={small ? "w-2.5 h-2.5" : "w-3 h-3"} />
        </>
      )}
    </Link>
  );
}
