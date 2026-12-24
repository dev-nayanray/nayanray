import { useSiteSettings } from "../contexts/SiteSettingsContext";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useInView } from "framer-motion";
import { FaBriefcase, FaArrowRight, FaCode, FaWordpress, FaPlug, FaRobot, FaCloud, FaGlobeAsia } from "react-icons/fa";

// Roles — previously fetched from i18n translation files, but i18n
// was only wired to the Hero component (the LanguageToggle in the
// header only translated the hero, not the rest of the page). Now
// hardcoded as English strings — re-add i18n when the full site is
// translated, not before.
const roles = [
  { text: "Full Stack Engineer", icon: FaCode, color: "from-cyan-500 to-blue-500" },
  { text: "Integration Engineer", icon: FaPlug, color: "from-blue-500 to-indigo-500" },
  { text: "AI Workflow Builder", icon: FaRobot, color: "from-purple-500 to-pink-500" },
  { text: "WooCommerce Specialist", icon: FaWordpress, color: "from-amber-500 to-orange-500" }
];

export default function Hero() {
  const { profile, facts, availability } = useSiteSettings();
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [blink, setBlink] = useState(true);
  const [reverse, setReverse] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  // Enhanced typing effect
  useEffect(() => {
    const current = roles[index].text;
    if (subIndex === current.length + 1 && !reverse) {
      const pause = setTimeout(() => setReverse(true), 1500);
      return () => clearTimeout(pause);
    }

    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((i) => (i + 1) % roles.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIndex((s) => s + (reverse ? -1 : 1));
    }, reverse ? 40 : 100);

    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse]);

  // Cursor blink
  useEffect(() => {
    const id = setInterval(() => setBlink((b) => !b), 530);
    return () => clearInterval(id);
  }, []);

  // Mouse position for interactive background
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 25, stiffness: 300 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  const handleMouseMove = (event: React.MouseEvent) => {
    const { clientX, clientY } = event;
    const target = event.currentTarget.getBoundingClientRect();
    mouseX.set(clientX - target.left);
    mouseY.set(clientY - target.top);
  };

  const currentRole = roles[index];
  const CurrentIcon = currentRole.icon;

  // Bento grid items configuration — brand-cohesive, no rainbow gradients.
  // Previously used `border-gradient-to-r` which is NOT a real Tailwind
  // class — it silently rendered nothing. Now using a single brand accent.
  const bentoItems = [
    { title: "Integrations", description: "WooCommerce, bKash and SSLCommerz payments, Telegram bots, REST APIs and webhooks", icon: FaPlug, color: "from-violet-500/15 to-purple-500/15", delay: 0.1 },
    { title: "AI workflows", description: "LLM agents that do the routine work, with a person approving anything that moves money", icon: FaRobot, color: "from-amber-500/15 to-orange-500/15", delay: 0.2 },
    { title: "Full stack", description: "TypeScript, React, Next.js, PHP, Laravel and Python", icon: FaCode, color: "from-blue-500/15 to-cyan-500/15", delay: 0.3 },
    { title: "Edge and cloud", description: "Cloudflare Workers and D1, Supabase, Docker, Vercel", icon: FaCloud, color: "from-emerald-500/15 to-green-500/15", delay: 0.4 },
  ];

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 py-12 bg-gradient-to-br from-surface-50 via-brand-50/30 to-brand-100/30 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950 overflow-hidden"
      aria-label="Intro — Nayan Ray"
      onMouseMove={handleMouseMove}
      ref={ref}
    >
      {/* Premium Full-Screen Code Animation Background */}
      <div className="pointer-events-none absolute top-0 left-0 w-full h-full overflow-hidden">
        {/* Interactive mouse-following gradient overlay */}
        <motion.div
          className="absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle at ${cursorX}px ${cursorY}px, rgba(124, 92, 255, 0.15) 0%, rgba(139, 92, 246, 0.1) 25%, rgba(236, 72, 153, 0.05) 50%, transparent 70%)`,
          }}
        />

        {/* Concentric circles — centered on the SECTION (50% of SVG),
            not the browser viewport. Previously used viewport.width/2
            which placed rings off-center on wide screens. */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          <defs>
            <linearGradient id="line-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7c5cff" />
              <stop offset="50%" stopColor="#5a2fd8" />
              <stop offset="100%" stopColor="#3d2389" />
            </linearGradient>
          </defs>

          {/* Multiple concentric circles with path animations */}
          {[1, 2, 3].map((ring) => {
            const radius = 80 + ring * 60;
            return (
              <motion.circle
                key={`ring-${ring}`}
                cx="50%"
                cy="50%"
                r={radius}
                fill="none"
                stroke="url(#line-gradient)"
                strokeWidth="1"
                strokeDasharray="15 25"
                initial={{ strokeDashoffset: 0 }}
                animate={{
                  strokeDashoffset: [-40, 0],
                  strokeOpacity: [0.05, 0.15, 0.05]
                }}
                transition={{
                  duration: 8 + ring * 3,
                  repeat: Infinity,
                  ease: "linear",
                  delay: ring * 1
                }}
              />
            );
          })}

          {/* Outer ring with flowing light */}
          <motion.circle
            cx="50%"
            cy="50%"
            r="400"
            fill="none"
            stroke="url(#line-gradient)"
            strokeWidth="1"
            strokeDasharray="10 30"
            initial={{ strokeDashoffset: 0 }}
            animate={{
              strokeDashoffset: [-40, 0],
              strokeOpacity: [0.05, 0.15, 0.05]
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        </svg>

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(rgba(0,0,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.1)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:40px_40px]" />
        {/* Removed opacity-3 (not a real Tailwind class) */}
      </div>

      <div className="relative z-10 max-w-7xl w-full">
        {/* Main content grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-center">
          {/* Left: Main content - spans 7 columns on xl screens */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="xl:col-span-7 space-y-8"
            role="region"
            aria-labelledby="hero-heading"
          >
            {/* Trust badge */}
            {availability.open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-0/60 dark:bg-surface-900/50 backdrop-blur-xl border border-surface-100/40 dark:border-white/10 shadow-lg shadow-brand-500/10"
            >
              <span className="relative flex w-2.5 h-2.5" aria-hidden>
                <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full w-2.5 h-2.5 bg-green-500" />
              </span>
              <span className="text-sm font-medium text-surface-900/70 dark:text-white/60">{availability.text} • {profile.timezone}</span>
            </motion.div>
            )}

            {/* Main heading */}
            <div className="space-y-4">
              <h1
                id="hero-heading"
                className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-surface-900 dark:text-white leading-tight"
              >
                {"Hi, I'm"}{" "}
                <motion.span
                  className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-700"
                  initial={{ opacity: 0 }}
                  animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {"Nayan Ray"}
                </motion.span>
              </h1>

              {/* Enhanced role display */}
              <motion.div
                className="text-xl md:text-2xl font-semibold text-surface-900/80 dark:text-white/70 flex items-center gap-3 min-h-[2.5rem]"
                aria-live="polite"
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                transition={{ delay: 0.4 }}
              >
                <CurrentIcon className={`text-gradient ${currentRole.color} w-6 h-6`} />
                <span className={`bg-gradient-to-r ${currentRole.color} text-transparent bg-clip-text font-bold`}>
                  {currentRole.text.slice(0, subIndex)}
                </span>
                <span className="h-6 w-1 inline-block align-middle" aria-hidden>
                  {blink ? (
                    <span className={`inline-block w-1 h-6 bg-gradient-to-b ${currentRole.color} rounded-sm`} />
                  ) : (
                    <span className="inline-block w-1 h-6" />
                  )}
                </span>
              </motion.div>
            </div>

            {/* Description */}
            <motion.p
              className="text-surface-900/60 dark:text-white/50 max-w-2xl text-lg leading-relaxed"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ delay: 0.6 }}
            >
              {"I build the software that connects a business's tools, and stay until its team uses it every day. I lead WordPress development at Godevs and build integrations and AI workflows for stores and teams."}
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              className="flex flex-wrap gap-4 items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ delay: 0.8 }}
            >
              <motion.a
                href="#projects"
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-700 text-white font-bold rounded-2xl shadow-glow hover:shadow-xl transform hover:scale-[1.03] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-brand-300/50"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <FaArrowRight />
                <span>{"See My Work"}</span>
              </motion.a>

              <motion.a
                href="#hiring"
                className="inline-flex items-center gap-3 px-8 py-4 bg-surface-0/60 dark:bg-surface-900/50 backdrop-blur-xl border border-surface-100/40 dark:border-white/10 text-surface-900 dark:text-white font-bold rounded-2xl hover:bg-surface-0/80 dark:hover:bg-surface-900/80 transform hover:scale-[1.03] transition-all duration-300 shadow-lg shadow-brand-500/10 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-brand-300/30"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <FaBriefcase />
                <span>{"Hiring? Let's Talk"}</span>
              </motion.a>
            </motion.div>
          </motion.div>

          {/* Right: Bento grid - spans 5 columns on xl screens */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="xl:col-span-5"
          >
            <div className="grid grid-cols-2 gap-4">
              {bentoItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                    transition={{ duration: 0.6, delay: item.delay }}
                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    className={`bg-gradient-to-br ${item.color} dark:bg-surface-900/40 backdrop-blur-md border border-surface-100 dark:border-white/10 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 cursor-default`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${item.color.replace('/15', '/20')}`}>
                          <IconComponent className="w-4 h-4 text-surface-900/80 dark:text-white/80" />
                        </div>
                        <h3 className="font-semibold text-surface-900 dark:text-white text-sm">{item.title}</h3>
                      </div>
                      <p className="text-surface-900/60 dark:text-white/50 text-xs leading-relaxed">{item.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Stats card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-4 bg-surface-0/60 dark:bg-surface-900/50 backdrop-blur-xl border border-surface-100/40 dark:border-white/10 rounded-2xl p-5 shadow-lg shadow-brand-500/10"
            >
              <div className="grid grid-cols-3 gap-4 text-center">
                {facts.slice(0, 3).map((fact) => (
                  <div key={fact.label}>
                    <div className="text-xl font-bold text-surface-900 dark:text-white">{fact.value}</div>
                    <div className="text-xs text-surface-900/40 dark:text-white/40 mt-1">{fact.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Enhanced location/availability line */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 1.2 }}
        >
          <p className="text-surface-900/60 dark:text-white/50 text-lg">
            <FaGlobeAsia className="inline w-4 h-4 mr-2 align-[-2px]" aria-hidden />
            Open to <span className="text-surface-900 dark:text-white font-semibold">remote full stack and forward deployed roles</span> and freelance projects • Based in Bangladesh (UTC+6)
          </p>
        </motion.div>
      </div>
    </section>
  );
}
