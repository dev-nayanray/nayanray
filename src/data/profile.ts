/* ------------------------------------------------------------------ */
/*  Shared profile data — single source of truth for contact info,    */
/*  stats, and other data that was previously duplicated across       */
/*  5+ components (Contact, Header, Footer, Service, Faq, index.html) */
/*                                                                    */
/*  Update values here and they propagate everywhere. No more         */
/*  "phone number changed but I forgot to update the footer."        */
/* ------------------------------------------------------------------ */

export const PROFILE = {
  name: "Nayan Ray",
  role: "Full Stack Engineer",
  email: "wpnayanray@gmail.com",
  phone: "+8801981308611",
  location: "Jashore, Bangladesh",
  whatsapp: "https://wa.me/8801981308611",
  telegram: "https://t.me/nayanray",
  github: "https://github.com/dev-nayanray",
  linkedin: "https://www.linkedin.com/in/dev-nayanray",
  website: "https://nayanray.com",
  timezone: "UTC+6",
  // Put your resume at public/resume.pdf and set this to "/resume.pdf"
  // to show the Download resume buttons. Empty hides them.
  resumeUrl: "/resume/Nayan-Ray-Resume.pdf",
} as const;

/* ------------------------------------------------------------------ */
/*  Facts shown in the stat rows. Only things that are true and easy  */
/*  to check. Add a number here only if you can prove it (for        */
/*  example from your Fiverr profile).                                */
/* ------------------------------------------------------------------ */
export const FACTS = [
  { value: "UTC+6", label: "Time zone (Bangladesh)" },
  { value: "EN · বাংলা", label: "Languages" },
  { value: "Remote", label: "Full time or contract" },
  { value: "Direct", label: "You work with me, not a team" },
] as const;

/* ------------------------------------------------------------------ */
/*  Contact info array — used by the Contact component.               */
/*  Previously duplicated as a local const inside Contact.tsx.       */
/* ------------------------------------------------------------------ */
export const CONTACT_INFO = [
  {
    label: "Email Address",
    value: PROFILE.email,
    link: `mailto:${PROFILE.email}`,
    color: "from-blue-500 to-cyan-500",
    iconKey: "email" as const,
  },
  {
    label: "Phone Number",
    value: PROFILE.phone,
    link: `tel:${PROFILE.phone}`,
    color: "from-green-500 to-emerald-500",
    iconKey: "phone" as const,
  },
  {
    label: "Location",
    value: PROFILE.location,
    link: "https://maps.google.com/?q=Jashore,Bangladesh",
    color: "from-purple-500 to-pink-500",
    iconKey: "location" as const,
  },
  {
    label: "WhatsApp",
    value: PROFILE.phone,
    link: PROFILE.whatsapp,
    color: "from-green-500 to-teal-500",
    iconKey: "whatsapp" as const,
  },
];

/* ------------------------------------------------------------------ */
/*  Social links — used by Contact and Footer components.            */
/* ------------------------------------------------------------------ */
export const SOCIAL_LINKS = [
  {
    label: "LinkedIn",
    url: PROFILE.linkedin,
    color: "hover:bg-blue-600 hover:text-white",
    iconKey: "linkedin" as const,
  },
  {
    label: "GitHub",
    url: PROFILE.github,
    color: "hover:bg-gray-800 hover:text-white",
    iconKey: "github" as const,
  },
  {
    label: "Telegram",
    url: PROFILE.telegram,
    color: "hover:bg-blue-500 hover:text-white",
    iconKey: "telegram" as const,
  },
  {
    label: "Email",
    url: `mailto:${PROFILE.email}`,
    color: "hover:bg-red-500 hover:text-white",
    iconKey: "email" as const,
  },
];
