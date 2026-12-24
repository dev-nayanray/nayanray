import { useState, useRef } from "react";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  FaCode,
  FaReact,
  FaWordpress,
  FaNodeJs,
  FaCloud,
  FaGraduationCap,
  FaRocket,
  FaChartLine,
  FaBook,
  FaFire,
  FaSeedling,
  FaTree,
  FaMountain,
  FaUsers
} from "react-icons/fa";

const Learningp = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const [activeSkill, setActiveSkill] = useState(0);
  const [activeTimeline, setActiveTimeline] = useState(0);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [100, 0, 0, -100]);

  // Skill areas. No percentages or month counts: nothing to back them up.
  const skillCategories = [
    {
      id: 1,
      title: "Frontend Development",
      icon: FaReact,
      color: "from-cyan-500 to-blue-500",
      description: "React and TypeScript front ends: dashboards, storefronts and this site",
      skills: [
        { name: "React" },
        { name: "TypeScript" },
        { name: "Tailwind CSS" },
        { name: "Vite" },
        { name: "Framer Motion" }
      ]
    },
    {
      id: 2,
      title: "WordPress Development",
      icon: FaWordpress,
      color: "from-blue-500 to-purple-500",
      description: "Themes, plugins and WooCommerce stores, which I lead at Godevs",
      skills: [
        { name: "Custom Themes" },
        { name: "Plugin Development" },
        { name: "WooCommerce" },
        { name: "REST API" },
        { name: "Performance" }
      ]
    },
    {
      id: 3,
      title: "Backend & DevOps",
      icon: FaNodeJs,
      color: "from-green-500 to-emerald-500",
      description: "APIs, databases and deployment for web apps and integrations",
      skills: [
        { name: "Node.js" },
        { name: "Laravel" },
        { name: "MySQL & PostgreSQL" },
        { name: "Cloudflare Workers" },
        { name: "Docker" }
      ]
    },
    {
      id: 4,
      title: "Tools & Technologies",
      icon: FaCode,
      color: "from-amber-500 to-orange-500",
      description: "Development tools, version control, and modern workflows",
      skills: [
        { name: "Git & GitHub" },
        { name: "VS Code" },
        { name: "Python" },
        { name: "Vitest" },
        { name: "Claude API" }
      ]
    }
  ];

  // Learning timeline
  const learningTimeline = [
    {
      year: "Start",
      title: "Web Foundations",
      description: "Diploma in Computer Engineering. HTML, CSS, JavaScript and PHP, then first WordPress themes and responsive layouts.",
      technologies: ["HTML5", "CSS3", "JavaScript", "PHP", "WordPress"],
      icon: FaSeedling,
      color: "from-green-400 to-emerald-500"
    },
    {
      year: "Freelance",
      title: "Client Work on Fiverr",
      description: "WordPress and WooCommerce builds for clients: custom themes, plugins, payment gateways and speed fixes.",
      technologies: ["WooCommerce", "Custom Plugins", "bKash / Nagad", "REST API"],
      icon: FaTree,
      color: "from-blue-400 to-cyan-500"
    },
    {
      year: "Godevs",
      title: "WordPress Development Lead",
      description: "Running the WordPress department at Godevs, plus React and Node.js apps and integrations for stores.",
      technologies: ["React", "TypeScript", "Node.js", "MySQL", "Tailwind CSS"],
      icon: FaMountain,
      color: "from-purple-400 to-pink-500"
    },
    {
      year: "Now",
      title: "Integrations & AI Workflows",
      description: "Edge APIs, courier and payment integrations, and LLM tools with human approval, while finishing a BSc in CSE.",
      technologies: ["Cloudflare Workers", "Laravel", "Claude API", "Docker"],
      icon: FaRocket,
      color: "from-orange-400 to-red-500"
    }
  ];

  // What I'm learning now, by building real projects (no made-up progress numbers)
  const currentGoals = [
    {
      title: "AI agents with the Claude API",
      note: "Tool use, evals and human approval, in a WooCommerce support agent",
      icon: FaChartLine
    },
    {
      title: "Cloudflare Workers and D1",
      note: "Edge APIs for CODSure and the support agent",
      icon: FaCloud
    },
    {
      title: "Laravel 12 and Docker",
      note: "UniSphere, a university portal and virtual classroom",
      icon: FaBook
    }
  ];

  const currentCategory = skillCategories[activeSkill];
  const CurrentCategoryIcon = currentCategory.icon;

  return (
    <section
      id="learning-journey"
      className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-surface-50 via-surface-0 to-brand-50/20 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950 overflow-hidden"
      ref={ref}
    >
      {/* Animated Background — uses brand tokens, not hardcoded slate/purple */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-brand-700/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-px bg-gradient-to-r from-transparent via-surface-900/10 to-transparent dark:via-white/10" />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] bg-[linear-gradient(rgba(0,0,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.1)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />
      </div>

      <motion.div
        className="relative z-10 max-w-7xl mx-auto"
        style={{ opacity, y }}
      >
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <motion.span
            className="inline-block px-4 py-2 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-300 font-medium text-sm mb-4"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ delay: 0.2 }}
          >
            CONTINUOUS GROWTH
          </motion.span>
          <h2 className="text-3xl md:text-4xl font-bold text-surface-900 dark:text-white mb-4 tracking-tight">
            My Learning{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-700">
              Journey
            </span>
          </h2>
          <p className="text-lg text-surface-900/60 dark:text-white/50 max-w-3xl mx-auto leading-relaxed">
            How I got from first WordPress themes to integrations and AI workflows,
            and what I'm learning now by building real projects.
          </p>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Skill Categories */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              {skillCategories.map((category, index) => {
                const CategoryIcon = category.icon;
                const isActive = index === activeSkill;

                return (
                  <motion.div
                    key={category.id}
                    className={`relative p-6 rounded-2xl border-2 transition-all duration-500 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                      isActive
                        ? "bg-surface-100 dark:bg-white/10 border-brand-400/50 shadow-2xl shadow-brand-500/20 scale-105"
                        : "bg-surface-50 dark:bg-white/5 border-surface-100 dark:border-white/10 shadow-lg hover:shadow-xl hover:border-surface-200 dark:border-white/20"
                    }`}
                    onClick={() => setActiveSkill(index)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveSkill(index);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isActive}
                    aria-label={`Select skill category: ${category.title}`}
                    whileHover={{ scale: isActive ? 1.05 : 1.02 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className="flex items-center gap-4">
                      {/* Category Icon */}
                      <div
                        className={`flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-r ${category.color} flex items-center justify-center shadow-lg`}
                      >
                        <CategoryIcon className="w-6 h-6 text-surface-900 dark:text-white" />
                      </div>

                      {/* Category Info */}
                      <div className="flex-1">
                        <h3 className={`font-semibold text-lg transition-colors duration-300 ${
                          isActive ? "text-surface-900 dark:text-white" : "text-surface-900/70 dark:text-white/50"
                        }`}>
                          {category.title}
                        </h3>
                        <div className="text-sm text-surface-900/50 dark:text-white/40 mt-1">
                          {category.skills.map((sk) => sk.name).slice(0, 3).join(" · ")}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-surface-900/60 dark:text-white/50 mt-3 text-sm leading-relaxed"
                        >
                          {category.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Center: Skills Details */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-surface-50 dark:bg-white/5 backdrop-blur-lg rounded-3xl border border-surface-100 dark:border-white/10 p-8 shadow-2xl"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className={`p-3 rounded-2xl bg-gradient-to-r ${currentCategory.color} shadow-lg`}>
                  <CurrentCategoryIcon className="w-6 h-6 text-surface-900 dark:text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-surface-900 dark:text-white">
                    {currentCategory.title}
                  </h3>
                  <p className="text-brand-500 dark:text-brand-300 text-sm">
                    {currentCategory.skills.length} core skills
                  </p>
                </div>
              </div>

              {/* Skills */}
              <div className="flex flex-wrap gap-2">
                {currentCategory.skills.map((skill, index) => (
                  <motion.span
                    key={skill.name}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="px-3 py-1.5 rounded-lg bg-surface-0 dark:bg-white/10 border border-surface-100 dark:border-white/10 text-sm font-medium text-surface-900/80 dark:text-white/80"
                  >
                    {skill.name}
                  </motion.span>
                ))}
              </div>
            </motion.div>

            {/* Current Learning Goals */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ delay: 0.4 }}
              className="mt-8"
            >
              <h3 className="text-xl font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
                <FaRocket className="text-amber-500 dark:text-amber-400" />
                Learning by Building Now
              </h3>
              <div className="space-y-4">
                {currentGoals.map((goal, index) => {
                  const GoalIcon = goal.icon;
                  return (
                    <motion.div
                      key={goal.title}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="bg-surface-50 dark:bg-white/5 rounded-2xl p-4 border border-surface-100 dark:border-white/10"
                    >
                      <div className="flex items-center gap-3 mb-1">
                        <GoalIcon className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                        <span className="text-surface-900 dark:text-white font-medium">{goal.title}</span>
                      </div>
                      <p className="text-sm text-surface-900/60 dark:text-white/50 pl-8">{goal.note}</p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Right: Learning Timeline */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-6"
            >
              <h3 className="text-xl font-bold text-surface-900 dark:text-white mb-6 flex items-center gap-2">
                <FaChartLine className="text-brand-600 dark:text-brand-400" />
                Learning Timeline
              </h3>

              {learningTimeline.map((period, index) => {
                const PeriodIcon = period.icon;
                const isActive = index === activeTimeline;

                return (
                  <motion.div
                    key={period.year}
                    className={`relative p-6 rounded-2xl border-2 transition-all duration-500 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                      isActive
                        ? "bg-surface-100 dark:bg-white/10 border-purple-400/50 shadow-2xl shadow-purple-500/20"
                        : "bg-surface-50 dark:bg-white/5 border-surface-100 dark:border-white/10 hover:border-surface-200 dark:border-white/20"
                    }`}
                    onClick={() => setActiveTimeline(index)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveTimeline(index);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isActive}
                    aria-label={`View timeline for ${period.year}: ${period.title}`}
                    whileHover={{ scale: 1.02 }}
                  >
                    {/* Timeline connector */}
                    {index < learningTimeline.length - 1 && (
                      <div className="absolute left-8 top-full w-0.5 h-6 bg-gradient-to-b from-purple-500/50 to-transparent" />
                    )}

                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${period.color} shadow-lg flex-shrink-0`}>
                        <PeriodIcon className="w-5 h-5 text-surface-900 dark:text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-brand-500 dark:text-brand-300 text-sm font-medium">
                            {period.year}
                          </span>
                        </div>
                        <h4 className="text-surface-900 dark:text-white font-semibold mb-2">
                          {period.title}
                        </h4>
                        <p className="text-surface-900/60 dark:text-white/50 text-sm leading-relaxed">
                          {period.description}
                        </p>
                        
                        {/* Technologies */}
                        <div className="flex flex-wrap gap-1 mt-3">
                          {period.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-1 bg-surface-50 dark:bg-white/5 rounded-lg text-surface-900/70 dark:text-white/60 text-xs border border-surface-100 dark:border-white/10"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* Learning Philosophy */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 0.8 }}
          className="mt-16 text-center"
        >
          <div className="bg-surface-50 dark:bg-white/5 backdrop-blur-lg rounded-3xl border border-surface-100 dark:border-white/10 p-8 max-w-4xl mx-auto">
            <FaGraduationCap className="w-12 h-12 text-brand-500 dark:text-brand-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-surface-900 dark:text-white mb-4">
              Learning Philosophy
            </h3>
            <p className="text-surface-900/70 dark:text-white/70 text-lg leading-relaxed max-w-3xl mx-auto">
              "I believe in <span className="text-brand-500 dark:text-brand-300">continuous learning</span> through building real projects, 
              contributing to open source, and staying curious about emerging technologies. 
              Every challenge is an opportunity to grow, and every project teaches something new."
            </p>
            <div className="flex justify-center gap-6 mt-6 text-sm text-surface-900/60 dark:text-white/50">
              <span className="flex items-center gap-2">
                <FaFire className="text-amber-500 dark:text-amber-400" />
                Always Learning
              </span>
              <span className="flex items-center gap-2">
                <FaCode className="text-emerald-500 dark:text-emerald-400" />
                Build to Learn
              </span>
              <span className="flex items-center gap-2">
                <FaUsers className="text-brand-600 dark:text-brand-400" />
                Community Driven
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Learningp;