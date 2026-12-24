import { useSiteSettings, telHref } from "../contexts/SiteSettingsContext";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaLinkedin, FaGithub, FaPaperPlane, FaWhatsapp, FaTelegram, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import { submitContactMessage } from "../services/api";

interface SubmitStatus {
  type: "success" | "error";
  message: string;
}

const Contact = () => {
  const { profile } = useSiteSettings();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null); // clear any previous status

    try {
      await submitContactMessage(formData);
      setSubmitStatus({
        type: "success",
        message: "Thank you! Your message has been sent. I'll get back to you within 24 hours.",
      });
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      let errorMessage = "Something went wrong. Please try again or email me directly.";
      // Safely extract the server error message without `as any`
      if (error && typeof error === "object" && "response" in error) {
        const resp = error as { response?: { data?: { error?: string } } };
        if (resp.response?.data?.error) {
          errorMessage = resp.response.data.error;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      setSubmitStatus({
        type: "error",
        message: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  const contactInfo = [
    {
      icon: <FaEnvelope className="w-6 h-6" />,
      label: "Email Address",
      value: profile.email,
      link: `mailto:${profile.email}`,
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: <FaPhone className="w-6 h-6" />,
      label: "Phone Number",
      value: profile.phone,
      link: telHref(profile.phone),
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: <FaMapMarkerAlt className="w-6 h-6" />,
      label: "Location",
      value: profile.location,
      link: `https://maps.google.com/?q=${encodeURIComponent(profile.location)}`,
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: <FaWhatsapp className="w-6 h-6" />,
      label: "WhatsApp",
      value: profile.phone,
      link: profile.whatsapp,
      color: "from-green-500 to-teal-500"
    }
  ];

  const socialLinks = [
    {
      icon: <FaLinkedin className="w-5 h-5" />,
      label: "LinkedIn",
      url: profile.linkedin,
      color: "hover:bg-blue-600 hover:text-white"
    },
    {
      icon: <FaGithub className="w-5 h-5" />,
      label: "GitHub",
      url: profile.github,
      color: "hover:bg-gray-800 hover:text-white"
    },
    {
      icon: <FaTelegram className="w-5 h-5" />,
      label: "Telegram",
      url: profile.telegram,
      color: "hover:bg-blue-500 hover:text-white"
    },
    {
      icon: <FaEnvelope className="w-5 h-5" />,
      label: "Email",
      url: `mailto:${profile.email}`,
      color: "hover:bg-red-500 hover:text-white"
    }
  ];

  return (
    <section
      id="contact"
      className="relative py-20 bg-gradient-to-br from-surface-50 via-surface-0 to-brand-50/30 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950 overflow-hidden"
    >
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-blue-200/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-200/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-200/10 rounded-full blur-3xl"></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(0,0,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.1)_1px,transparent_1px)] bg-[size:60px_60px]"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-200 text-brand-700 dark:bg-brand-500/10 dark:border-brand-500/30 dark:text-brand-300 text-sm font-medium mb-6"
          >
            <FaPaperPlane className="w-4 h-4" />
            Get In Touch
          </motion.div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-surface-900 dark:text-white">
            Let's <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-700">Work Together</span>
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-brand-500 to-brand-700 mx-auto rounded-full mb-8"></div>

          <p className="text-xl text-surface-900/60 dark:text-white/50 max-w-3xl mx-auto leading-relaxed">
            Ready to bring your ideas to life? Let's discuss your project and create something amazing together. 
            I'm always excited to take on new challenges and help businesses grow.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            {/* Contact Info Cards */}
            <div className="space-y-4">
              {contactInfo.map((info, index) => (
                <motion.a
                  key={index}
                  href={info.link}
                  target={info.link.startsWith("http") ? "_blank" : undefined}
                  rel={info.link.startsWith("http") ? "noopener noreferrer" : undefined}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group relative block"
                >
                  {/* Background Gradient Effect */}
                  <div className={`absolute -inset-0.5 bg-gradient-to-r ${info.color} rounded-2xl blur opacity-30 group-hover:opacity-70 transition duration-300`}></div>
                  
                  {/* Contact Card */}
                  <div className="relative bg-surface-0/80 dark:bg-surface-900/80 backdrop-blur-sm rounded-2xl p-6 border border-surface-100 dark:border-white/10 shadow-sm hover:shadow-xl transition-all duration-500">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${info.color} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        {info.icon}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm text-surface-900/60 dark:text-white/50 font-medium">{info.label}</div>
                        <div className="text-surface-900 dark:text-white font-semibold">{info.value}</div>
                      </div>
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>

            {/* Social Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-surface-0/80 dark:bg-surface-900/80 backdrop-blur-sm rounded-2xl p-6 border border-surface-100 dark:border-white/10 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Follow Me</h3>
              <div className="flex gap-3">
                {socialLinks.map((social, index) => (
                  <motion.a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center justify-center w-12 h-12 rounded-xl bg-surface-50 dark:bg-white/5 text-surface-900/60 dark:text-white/50 border border-surface-100 dark:border-white/10 shadow-sm transition-all duration-300 ${social.color}`}
                    title={social.label}
                  >
                    {social.icon}
                  </motion.a>
                ))}
              </div>
            </motion.div>

            {/* Availability Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="bg-gradient-to-r from-brand-50 to-brand-100 dark:from-brand-500/10 dark:to-brand-500/10 rounded-2xl p-6 border border-brand-100/50 dark:border-brand-500/20 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-semibold text-surface-900 dark:text-white">Currently Available</span>
              </div>
              <p className="text-surface-900/60 dark:text-white/50 text-sm">
                I'm currently accepting new projects and would love to hear about yours. 
                Get in touch and let's discuss how we can work together.
              </p>
            </motion.div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            {/* Background Gradient Effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-500 to-brand-700 rounded-3xl blur opacity-30 transition duration-300"></div>

            {/* Form Container */}
            <div className="relative bg-surface-0/80 dark:bg-surface-900/80 backdrop-blur-sm rounded-3xl p-8 border border-surface-100 dark:border-white/10 shadow-xl">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Success / Error banner */}
                <AnimatePresence>
                  {submitStatus && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -10, height: 0 }}
                      className={`flex items-start gap-3 p-4 rounded-xl border ${
                        submitStatus.type === "success"
                          ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
                          : "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300"
                      }`}
                    >
                      {submitStatus.type === "success" ? (
                        <FaCheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      ) : (
                        <FaExclamationTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                      )}
                      <p className="text-sm leading-relaxed">{submitStatus.message}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
                {/* Name & Email Row */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-surface-900/80 dark:text-white/70 mb-2">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-300 outline-none"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-surface-900/80 dark:text-white/70 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-300 outline-none"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-surface-900/80 dark:text-white/70 mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-300 outline-none"
                    placeholder="What's this about?"
                  />
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-surface-900/80 dark:text-white/70 mb-2">
                    Your Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full px-4 py-3 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-300 outline-none resize-none"
                    placeholder="Tell me about your project..."
                  />
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                  whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                  className="w-full px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold rounded-2xl shadow-glow hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group/btn relative overflow-hidden"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <span className="relative z-10">Send Message</span>
                      <FaPaperPlane className="w-4 h-4 relative z-10 group-hover/btn:translate-x-1 transition-transform duration-300" />
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                    </>
                  )}
                </motion.button>
              </form>

              {/* Form Footer */}
              <p className="text-center text-surface-900/40 dark:text-white/40 text-sm mt-6">
                I typically respond within 24 hours. Your information is safe with me.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;