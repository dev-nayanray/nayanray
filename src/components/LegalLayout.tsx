import { useEffect, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaFileAlt } from "react-icons/fa";
import { useSeo } from "../hooks/useSeo";
import { PROFILE } from "../data/profile";

/* ------------------------------------------------------------------ */
/*  LegalLayout — shared shell for /privacy and /terms so both pages   */
/*  read as one product: dark hero, sticky section nav, prose body.   */
/* ------------------------------------------------------------------ */

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

interface LegalLayoutProps {
  title: string;
  seoTitle: string;
  description: string;
  canonical: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export default function LegalLayout({
  title, seoTitle, description, canonical, updated, intro, sections,
}: LegalLayoutProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  useSeo({ title: seoTitle, description, canonical, ogType: "website" });

  return (
    <main className="pt-20">
      {/* Hero */}
      <section className="relative py-16 px-4 sm:px-6 overflow-hidden bg-gradient-to-br from-surface-950 via-surface-900 to-surface-950">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-brand-300 transition-colors mb-8"
          >
            <FaArrowLeft className="w-3 h-3" />
            Back to home
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-4"
          >
            <div className="p-3 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg">
              <FaFileAlt className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">{title}</h1>
          </motion.div>

          <p className="text-white/50 leading-relaxed max-w-2xl">{intro}</p>
          <p className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/40">
            Last updated: <span className="text-white/70 font-medium">{updated}</span>
          </p>
        </div>
      </section>

      {/* Body — sticky TOC + content */}
      <section className="py-14 px-4 sm:px-6 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[240px_1fr] gap-10">
          {/* TOC */}
          <aside className="hidden lg:block">
            <nav className="sticky top-28 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-surface-900/40 dark:text-white/40 mb-3 px-3">
                On this page
              </p>
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="block px-3 py-2 rounded-lg text-sm text-surface-900/60 dark:text-white/50 hover:text-brand-600 dark:hover:text-brand-300 hover:bg-surface-0 dark:hover:bg-white/5 transition-colors"
                >
                  {s.title}
                </a>
              ))}
            </nav>
          </aside>

          {/* Sections */}
          <div className="space-y-6 max-w-3xl">
            {sections.map((s, idx) => (
              <motion.article
                key={s.id}
                id={s.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: Math.min(idx * 0.03, 0.2) }}
                className="scroll-mt-28 bg-surface-0 dark:bg-surface-900/60 rounded-2xl border border-surface-100 dark:border-white/10 shadow-[var(--shadow-card)] p-6 md:p-8"
              >
                <h2 className="text-xl font-bold text-surface-900 dark:text-white mb-4 flex items-baseline gap-3">
                  <span className="text-sm font-bold text-brand-500 font-mono">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {s.title}
                </h2>
                <div className="text-sm md:text-[0.95rem] text-surface-900/70 dark:text-white/60 leading-relaxed space-y-3 legal-prose">
                  {s.body}
                </div>
              </motion.article>
            ))}

            {/* Contact card */}
            <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl p-6 md:p-8 shadow-[var(--shadow-premium)]">
              <h2 className="text-lg font-bold text-white mb-2">Questions?</h2>
              <p className="text-sm text-white/70 leading-relaxed mb-4">
                If anything in this document is unclear, contact me directly — I respond
                within 24 hours.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-brand-700 text-sm font-semibold rounded-xl shadow hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  {PROFILE.email}
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur border border-white/30 text-white text-sm font-semibold rounded-xl hover:bg-white/20 transition-all"
                >
                  Contact Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
