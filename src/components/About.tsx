import { motion } from "framer-motion";
import { FaMapMarkerAlt, FaEnvelope, FaGlobeAsia, FaDownload, FaCode, FaWordpress, FaDatabase, FaLinkedin, FaGithub, FaNodeJs, FaPython, FaPhp, FaLaravel, FaCloudflare, FaDocker, FaGitAlt, FaLightbulb, FaClock, FaCheckCircle, FaStar, FaCertificate, FaBriefcase, FaGem, FaCrown, FaShoppingCart } from "react-icons/fa";
import { useRef } from "react";
import { useSiteSettings } from "../contexts/SiteSettingsContext";



const techStack = [
  { name: "React", icon: FaCode, color: "text-blue-500", bg: "bg-blue-50" },
  { name: "TypeScript", icon: FaCode, color: "text-blue-600", bg: "bg-blue-50" },
  { name: "Node.js", icon: FaNodeJs, color: "text-green-500", bg: "bg-green-50" },
  { name: "Python", icon: FaPython, color: "text-yellow-500", bg: "bg-yellow-50" },
  { name: "PHP", icon: FaPhp, color: "text-indigo-500", bg: "bg-indigo-50" },
  { name: "Laravel", icon: FaLaravel, color: "text-red-500", bg: "bg-red-50" },
  { name: "Docker", icon: FaDocker, color: "text-blue-600", bg: "bg-blue-50" },
  { name: "Git", icon: FaGitAlt, color: "text-red-500", bg: "bg-red-50" },
  { name: "WordPress", icon: FaWordpress, color: "text-blue-500", bg: "bg-blue-50" },
  { name: "WooCommerce", icon: FaShoppingCart, color: "text-purple-500", bg: "bg-purple-50" },
  { name: "PostgreSQL", icon: FaDatabase, color: "text-blue-700", bg: "bg-blue-50" },
  { name: "Cloudflare", icon: FaCloudflare, color: "text-orange-500", bg: "bg-orange-50" }
];

// Real roles only. Add a start year to "year" when you want it shown.
const experience = [
  {
    year: "Present",
    title: "WordPress Development Lead",
    company: "Godevs (web development and digital agency)",
    description: "I run the WordPress development department and take client themes and plugins from the brief to the handover. I lead Cartiva, a free WooCommerce block theme for the WordPress.org directory.",
    achievements: ["Department lead", "WooCommerce themes and plugins", "WordPress.org themes"],
    icon: FaWordpress,
    color: "from-blue-500 to-purple-500"
  },
  {
    year: "Present",
    title: "Freelance Full Stack Developer",
    company: "Fiverr",
    description: "I deliver WordPress, WooCommerce and custom web projects for clients abroad, working directly with each client from scoping to launch.",
    achievements: ["Direct client work", "Integrations and payments", "Custom web apps"],
    icon: FaBriefcase,
    color: "from-blue-600 to-indigo-500"
  }
];

const personalInfo = [
  {
    label: "Full Name",
    value: "Nayan Ray",
    icon: FaCrown,
    color: "text-amber-500"
  },
  {
    label: "Location",
    value: "Jashore, Bangladesh",
    icon: FaMapMarkerAlt,
    color: "text-red-400"
  },
  {
    label: "Email",
    value: "wpnayanray@gmail.com",
    link: "mailto:wpnayanray@gmail.com",
    icon: FaEnvelope,
    color: "text-blue-400"
  },
  {
    label: "Time zone",
    value: "UTC+6, open to remote",
    icon: FaGlobeAsia,
    color: "text-green-400"
  },
];

// Things I'm building now. Each one is in my GitHub.
const currentProjects = [
  { name: "WooCommerce support agent", tech: "AI support chat in English and Bangla; refunds wait for staff approval. TypeScript, Claude API, React", status: "In Progress" },
  { name: "Cartiva", tech: "Free WooCommerce block theme for the WordPress.org directory", status: "In Progress" },
  { name: "Davance Resolve", tech: "AI-assisted video production pipeline with owner approval. Python, FastAPI, Next.js", status: "In Progress" }
];

const About = () => {
  const { profile: PROFILE, facts: FACTS, availability } = useSiteSettings();
  // Details edited in the admin panel's Site settings replace the built-in ones.
  const info = personalInfo.map((item) => {
    if (item.label === "Full Name") return { ...item, value: PROFILE.name };
    if (item.label === "Location") return { ...item, value: PROFILE.location };
    if (item.label === "Email") return { ...item, value: PROFILE.email, link: `mailto:${PROFILE.email}` };
    if (item.label === "Time zone") return { ...item, value: `${PROFILE.timezone}, open to remote` };
    return item;
  });
  const ref = useRef(null);

  return (
    <section
      id="about"
      ref={ref}
      className="relative py-24 bg-gradient-to-br from-surface-50 via-surface-0 to-brand-50/20 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950 text-surface-900/80 dark:text-white/70 overflow-hidden"
    >
      {/* Premium Background — simplified.
          Previously: 20 Math.random() particles (re-randomized every
          render, causing hydration mismatch + CPU burn on low-end
          devices). Replaced with 2 static gradient orbs + subtle grid.
          Much cleaner, better performance. */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Single gradient orb — brand violet, low opacity */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-700/5 rounded-full blur-3xl"></div>

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(0,0,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.1)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:60px_60px]"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Premium Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            whileInView={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-brand-50 to-brand-100 border border-brand-200/50 text-brand-700 dark:from-brand-500/10 dark:to-brand-500/10 dark:border-brand-500/30 dark:text-brand-300 text-sm font-semibold mb-8 shadow-lg backdrop-blur-sm"
          >
            <FaStar className="w-4 h-4 animate-pulse" />
            Professional Overview
            <FaStar className="w-4 h-4 animate-pulse" />
          </motion.div>
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-surface-900 dark:text-white">
            About{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-700">
              Me
            </span>
          </h2>
          <motion.div
            className="w-32 h-2 bg-gradient-to-r from-brand-500 to-brand-700 mx-auto rounded-full mb-8"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          />
          <p className="text-xl text-surface-900/60 dark:text-white/50 max-w-3xl mx-auto leading-relaxed">
            I turn a business's messy workflow into software its team uses every day
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-16 items-start">
          {/* Left Column - Profile + Tech Stack + Professional Journey */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-5 space-y-10"
          >
            {/* Enhanced Profile Section */}
            <div className="flex justify-center lg:justify-start">
              <div className="relative group">
                {/* Multi-layered Background Animation */}
                <div className="absolute -inset-6 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-3xl blur-2xl opacity-20 group-hover:opacity-30 transition-opacity duration-700 animate-pulse" />
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-400 to-purple-500 rounded-3xl opacity-30 group-hover:opacity-40 transition-opacity duration-700" />
                <div className="absolute -inset-2 bg-gradient-to-r from-purple-400 to-pink-500 rounded-3xl opacity-40 group-hover:opacity-50 transition-opacity duration-700" />

                {/* Main Image Container */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/80 dark:border-white/10 bg-surface-0 dark:bg-surface-900 transform group-hover:scale-105 transition-all duration-700 backdrop-blur-sm">
                  <img
                    src="/profile.jpg"
                    alt="Nayan Ray, Full Stack Engineer"
                    className="w-80 h-80 md:w-96 md:h-96 object-cover"
                  />

                  {/* Premium Status Badge */}
                  {availability.open && (
                  <motion.div
                    className="absolute bottom-6 right-6 bg-surface-0/95 dark:bg-surface-900/95 backdrop-blur-md rounded-2xl px-4 py-3 shadow-2xl border border-surface-100 dark:border-white/10"
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                        <div className="absolute inset-0 w-3 h-3 bg-green-400 rounded-full animate-ping opacity-75" />
                      </div>
                      <span className="text-sm font-bold text-surface-900 dark:text-white">Available for work</span>
                    </div>
                  </motion.div>
                  )}

                  {/* Enhanced Social Links */}
                  <div className="absolute top-6 left-6 flex flex-col gap-3">
                    <motion.a
                      href={PROFILE.linkedin}
                      whileHover={{ scale: 1.2, rotate: 5 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-3 bg-surface-0/95 dark:bg-surface-900/95 backdrop-blur-md rounded-2xl shadow-xl border border-surface-100 dark:border-white/10 text-surface-900/80 dark:text-white/70 hover:text-brand-600 dark:hover:text-brand-400 transition-all duration-300 hover:shadow-2xl"
                    >
                      <FaLinkedin className="w-5 h-5" />
                    </motion.a>
                    <motion.a
                      href={PROFILE.github}
                      whileHover={{ scale: 1.2, rotate: -5 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-3 bg-surface-0/95 dark:bg-surface-900/95 backdrop-blur-md rounded-2xl shadow-xl border border-surface-100 dark:border-white/10 text-surface-900/80 dark:text-white/70 hover:text-surface-900 dark:hover:text-white transition-all duration-300 hover:shadow-2xl"
                    >
                      <FaGithub className="w-5 h-5" />
                    </motion.a>
                  </div>
                </div>

                {/* Premium Experience Badge */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                  className="absolute -top-6 -right-6 bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 text-white px-6 py-4 rounded-3xl shadow-2xl border-4 border-white"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  <div className="text-center">
                    <div className="text-2xl font-bold flex items-center gap-2">
                      <FaCrown className="w-5 h-5" />
                      Remote
                    </div>
                    <div className="text-sm font-semibold">Ready, UTC+6</div>
                  </div>
                </motion.div>

                {/* Decorative Elements */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute -bottom-8 -left-8 w-40 h-40 border-2 border-blue-200/30 rounded-full"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                  className="absolute -top-8 -right-8 w-32 h-32 border-2 border-purple-200/30 rounded-full"
                />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                  className="absolute -bottom-4 -right-4 w-24 h-24 border-2 border-pink-200/30 rounded-full"
                />
              </div>
            </div>

            {/* Tech Stack Showcase */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-3">
                  <FaGem className="w-6 h-6 text-purple-500" />
                  Tech Stack
                </h4>
                <span className="text-sm text-surface-900/40 dark:text-white/40 font-medium">Core Technologies</span>
              </div>
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-3 gap-4">
                {techStack.map((tech, index) => {
                  const IconComponent = tech.icon;
                  return (
                    <motion.div
                      key={tech.name}
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.1, y: -5 }}
                      className={`p-4 rounded-2xl ${tech.bg} dark:bg-white/5 border border-surface-100 dark:border-white/10 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer`}
                    >
                      <div className="text-center space-y-2">
                        <motion.div
                          className={`mx-auto w-8 h-8 ${tech.color} group-hover:scale-110 transition-transform duration-300`}
                          whileHover={{ rotate: 5 }}
                        >
                          <IconComponent className="w-full h-full" />
                        </motion.div>
                        <div className="text-xs font-semibold text-surface-900/80 dark:text-white/70 group-hover:text-surface-900 dark:group-hover:text-white transition-colors">
                          {tech.name}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Professional Experience Timeline */}
            <div className="space-y-6">
              <h4 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-3">
                <FaBriefcase className="w-6 h-6 text-blue-500" />
                Professional Journey
              </h4>
              <div className="space-y-6">
                {experience.map((exp, index) => {
                  const IconComponent = exp.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.2 }}
                      className="relative pl-8 pb-8 border-l-2 border-brand-200 dark:border-brand-500/30 last:border-l-0 last:pb-0"
                    >
                      <div className="absolute -left-4 top-0 w-8 h-8 bg-gradient-to-r from-brand-500 to-brand-700 rounded-full flex items-center justify-center shadow-lg">
                        <IconComponent className="w-4 h-4 text-white" />
                      </div>
                      <div className="bg-surface-0/80 dark:bg-surface-900/80 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-surface-100 dark:border-white/10 hover:shadow-xl transition-all duration-300">
                        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                          <div>
                            <h5 className="text-xl font-bold text-surface-900 dark:text-white">{exp.title}</h5>
                            <p className="text-brand-600 dark:text-brand-400 font-semibold">{exp.company}</p>
                          </div>
                          <span className="px-3 py-1 bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300 rounded-full text-sm font-medium">
                            {exp.year}
                          </span>
                        </div>
                        <p className="text-surface-900/60 dark:text-white/50 mb-4">{exp.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {exp.achievements.map((achievement, i) => (
                            <span key={i} className="px-3 py-1 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 rounded-full text-xs font-medium flex items-center gap-2">
                              <FaCheckCircle className="w-3 h-3" />
                              {achievement}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right Column - Introduction + Stats + Currently Working On + Skills + Personal Info & CTA */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-7 space-y-10"
          >
            {/* Professional Introduction */}
            <div className="space-y-6">
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-surface-900 dark:text-white leading-tight">
                From a Loose Problem to{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-700">
                  Software People Use
                </span>
              </h3>
              <div className="space-y-4 text-surface-900/80 dark:text-white/70 leading-relaxed">
                <p className="text-lg">
                  I'm <span className="font-bold text-surface-900 dark:text-white">Nayan Ray</span>, a{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-700 font-bold">
                    Full Stack Engineer
                  </span>{" "}
                  in Bangladesh. Most of my projects start as a loose business problem and end as software a team uses every day. At Godevs I run the WordPress development department, and on Fiverr I work directly with clients from the first call to launch.
                </p>
                <p className="text-lg">
                  Lately I've been building AI agents that do the routine work, like answering order questions, while anything that moves money waits for a person to approve it. I'm looking for remote full stack, solutions and forward deployed engineering roles.
                </p>
              </div>
            </div>

            {/* Facts — only things that are true and easy to check */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="text-center p-6 rounded-3xl bg-surface-0/80 dark:bg-surface-900/80 backdrop-blur-md border border-surface-100 dark:border-white/10 shadow-lg"
                >
                  <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-brand-500 to-brand-700 text-transparent bg-clip-text mb-1">
                    {fact.value}
                  </div>
                  <div className="text-sm text-surface-900/60 dark:text-white/50 font-semibold">{fact.label}</div>
                </div>
              ))}
            </div>

            {/* Currently Working On */}
            <div className="space-y-6">
              <h4 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-3">
                <FaClock className="w-6 h-6 text-orange-500" />
                Currently Working On
              </h4>
              <div className="grid md:grid-cols-1 gap-4">
                {currentProjects.map((project, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-surface-0/80 dark:bg-surface-900/80 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-surface-100 dark:border-white/10 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h5 className="text-lg font-bold text-surface-900 dark:text-white mb-2">{project.name}</h5>
                        <p className="text-surface-900/60 dark:text-white/50 text-sm mb-3">{project.tech}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        project.status === 'In Progress' ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300' :
                        project.status === 'Review Phase' ? 'bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' :
                        'bg-surface-50 dark:bg-white/5 text-surface-900/60 dark:text-white/50'
                      }`}>
                        {project.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>


            {/* Enhanced Personal Info & CTA */}
            <div className="grid md:grid-cols-2 gap-8 pt-6">
              {/* Personal Info Cards */}
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-surface-900 dark:text-white mb-6 flex items-center gap-3">
                  <FaCertificate className="w-5 h-5 text-green-500" />
                  Personal Information
                </h4>
                <div className="space-y-4">
                  {info.map((info, index) => {
                    const IconComponent = info.icon;
                    return (
                      <motion.div
                        key={info.label}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, x: 5 }}
                        className="flex items-center gap-4 p-4 rounded-2xl bg-surface-0/80 dark:bg-surface-900/80 backdrop-blur-md border border-surface-100 dark:border-white/10 shadow-sm hover:shadow-lg transition-all duration-300 group"
                      >
                        <div className={`p-3 rounded-xl bg-surface-50 dark:bg-white/5 group-hover:bg-white dark:group-hover:bg-white/10 transition-colors duration-300 ${info.color}`}>
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm text-surface-900/60 dark:text-white/50 font-medium">{info.label}</div>
                          {info.link ? (
                            <a
                              href={info.link}
                              className="text-surface-900/80 dark:text-white/70 font-bold hover:text-brand-600 dark:hover:text-brand-400 transition-colors duration-300"
                            >
                              {info.value}
                            </a>
                          ) : (
                            <div className="text-surface-900/80 dark:text-white/70 font-bold">{info.value}</div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Enhanced CTA Section */}
              <div className="flex flex-col gap-6 justify-center">
                <motion.a
                  href="/projects"
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-5 bg-gradient-to-r from-brand-500 to-brand-700 text-white font-bold rounded-3xl shadow-glow hover:shadow-3xl transition-all duration-300 text-center group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  <div className="relative z-10 flex items-center justify-center gap-3">
                    <FaLightbulb className="w-5 h-5" />
                    View My Projects
                  </div>
                </motion.a>
                <motion.a
                  href={PROFILE.resumeUrl || `mailto:${PROFILE.email}?subject=Resume%20request`}
                  download={PROFILE.resumeUrl ? "Nayan-Ray-Resume.pdf" : undefined}
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-5 bg-surface-0 dark:bg-surface-900 text-surface-900/80 dark:text-white/70 font-bold rounded-3xl border-2 border-surface-100 dark:border-white/10 shadow-xl hover:shadow-2xl hover:border-brand-300 dark:hover:border-brand-500/40 transition-all duration-300 text-center flex items-center justify-center gap-3 group"
                >
                  {PROFILE.resumeUrl ? (
                    <FaDownload className="w-5 h-5 group-hover:animate-bounce transition-transform" />
                  ) : (
                    <FaEnvelope className="w-5 h-5" />
                  )}
                  {PROFILE.resumeUrl ? "Download Resume" : "Email Me for My Resume"}
                </motion.a>
                <div className="flex gap-4 justify-center mt-4">
                  <motion.a
                    href={PROFILE.linkedin}
                    aria-label="LinkedIn"
                    whileHover={{ scale: 1.2, y: -3, rotate: 5 }}
                    className="p-4 bg-surface-50 dark:bg-white/5 rounded-2xl text-surface-900/60 dark:text-white/50 hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-400 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <FaLinkedin className="w-6 h-6" />
                  </motion.a>
                  <motion.a
                    href={PROFILE.github}
                    aria-label="GitHub"
                    whileHover={{ scale: 1.2, y: -3, rotate: -5 }}
                    className="p-4 bg-surface-50 dark:bg-white/5 rounded-2xl text-surface-900/60 dark:text-white/50 hover:bg-surface-100 dark:hover:bg-white/10 hover:text-surface-900 dark:hover:text-white transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <FaGithub className="w-6 h-6" />
                  </motion.a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default About;
