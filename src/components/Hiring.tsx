import { FaBriefcase, FaDownload, FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import { useSiteSettings } from "../contexts/SiteSettingsContext";

/* "Hiring for a remote role?" — the path for employers, shown above  */
/* the freelance packages so it isn't missed.                         */
export default function Hiring() {
  const { profile: PROFILE } = useSiteSettings();
  const links = [
    PROFILE.resumeUrl
      ? { href: PROFILE.resumeUrl, label: "Download resume", icon: FaDownload, primary: true }
      : { href: `mailto:${PROFILE.email}?subject=Resume%20request`, label: "Email me for my resume", icon: FaEnvelope, primary: true },
    { href: PROFILE.linkedin, label: "LinkedIn", icon: FaLinkedin, primary: false },
    { href: PROFILE.github, label: "GitHub", icon: FaGithub, primary: false },
  ];

  return (
    <section id="hiring" aria-labelledby="hiring-heading" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto rounded-3xl border border-brand-200/60 dark:border-brand-500/30 bg-gradient-to-br from-brand-50 to-surface-0 dark:from-brand-500/10 dark:to-surface-900 p-8 md:p-12 shadow-lg">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-100/70 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 text-sm font-semibold mb-6">
          <FaBriefcase className="w-4 h-4" aria-hidden />
          For employers
        </div>
        <h2 id="hiring-heading" className="text-3xl md:text-4xl font-bold text-surface-900 dark:text-white mb-4 tracking-tight">
          Hiring for a remote role?
        </h2>
        <p className="text-lg text-surface-900/70 dark:text-white/60 leading-relaxed mb-8 max-w-2xl">
          I'm looking for full stack, solutions and forward deployed engineering work, full time or contract. I'm in
          Bangladesh ({PROFILE.timezone}), which overlaps with Europe, the Gulf and Asia, and I write and speak English and Bangla.
        </p>
        <div className="flex flex-wrap gap-3">
          {links.map(({ href, label, icon: Icon, primary }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              download={href.endsWith(".pdf") ? "Nayan-Ray-Resume.pdf" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className={
                primary
                  ? "inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold shadow-lg hover:-translate-y-0.5 transition-all"
                  : "inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-0 dark:bg-surface-900 border border-surface-100 dark:border-white/10 text-surface-900 dark:text-white font-semibold hover:border-brand-300 transition-all"
              }
            >
              <Icon className="w-4 h-4" aria-hidden />
              {label}
            </a>
          ))}
        </div>
        <p className="mt-6 text-sm text-surface-900/50 dark:text-white/40">
          Or write to <a className="underline" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>.
        </p>
      </div>
    </section>
  );
}
