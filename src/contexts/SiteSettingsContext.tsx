import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import api from "../services/api";
import { FACTS, PROFILE } from "../data/profile";
import { CASE_STUDIES, type CaseStudy } from "../data/caseStudies";
import { CURRENT_WORK, EXPERIENCE, type CurrentWorkItem, type ExperienceItem } from "../data/about";

/* ------------------------------------------------------------------ */
/*  Site settings edited in the admin panel (contact details, links,  */
/*  availability, facts, resume). The site renders right away with    */
/*  the built-in values in data/profile.ts, then swaps in whatever    */
/*  was saved. If the backend is asleep or down, nothing changes.     */
/* ------------------------------------------------------------------ */

type Profile = { -readonly [K in keyof typeof PROFILE]: string };
type Fact = { value: string; label: string };

interface SavedSettings extends Partial<Profile> {
  availability?: { open?: boolean; text?: string };
  facts?: Fact[];
}

export interface SiteSettings {
  profile: Profile;
  facts: Fact[];
  availability: { open: boolean; text: string };
  caseStudies: CaseStudy[];
  experience: ExperienceItem[];
  currentWork: CurrentWorkItem[];
}

/* Sections saved in the admin panel's Portfolio content page. */
interface SavedContent {
  caseStudies?: CaseStudy[];
  experience?: ExperienceItem[];
  currentWork?: CurrentWorkItem[];
}

const DEFAULTS: SiteSettings = {
  profile: { ...PROFILE },
  facts: FACTS.map((f) => ({ value: f.value, label: f.label })),
  availability: { open: true, text: "Open to remote roles" },
  caseStudies: CASE_STUDIES,
  experience: EXPERIENCE,
  currentWork: CURRENT_WORK,
};

// A saved list replaces the built-in one only if it's a non-empty array.
const list = <T,>(saved: unknown, fallback: T[]): T[] =>
  Array.isArray(saved) && saved.length > 0 ? (saved as T[]) : fallback;

const mergeContent = (current: SiteSettings, saved: SavedContent): SiteSettings => ({
  ...current,
  caseStudies: list(saved.caseStudies, DEFAULTS.caseStudies).map((cs) => ({ ...cs, stack: cs.stack || [] })),
  experience: list(saved.experience, DEFAULTS.experience).map((e) => ({ ...e, achievements: e.achievements || [] })),
  currentWork: list(saved.currentWork, DEFAULTS.currentWork),
});

const PROFILE_KEYS = Object.keys(PROFILE) as (keyof Profile)[];

const merge = (saved: SavedSettings): SiteSettings => {
  const profile = { ...DEFAULTS.profile };
  for (const key of PROFILE_KEYS) {
    const value = saved[key];
    if (typeof value === "string" && value.trim()) profile[key] = value.trim();
  }
  const facts = Array.isArray(saved.facts)
    ? saved.facts.filter((f) => f && typeof f.value === "string" && typeof f.label === "string" && f.value && f.label)
    : [];
  return {
    ...DEFAULTS,
    profile,
    facts: facts.length > 0 ? facts : DEFAULTS.facts,
    availability: {
      open: saved.availability?.open !== false,
      text: saved.availability?.text?.trim() || DEFAULTS.availability.text,
    },
  };
};

const SiteSettingsContext = createContext<SiteSettings>(DEFAULTS);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULTS);

  useEffect(() => {
    let cancelled = false;
    api
      .get<SavedSettings>("/settings")
      .then((res) => {
        if (!cancelled && res.data && typeof res.data === "object") {
          const merged = merge(res.data);
          // Keep any content sections that already arrived.
          setSettings((prev) => ({ ...merged, caseStudies: prev.caseStudies, experience: prev.experience, currentWork: prev.currentWork }));
        }
      })
      .catch(() => {
        // Keep the built-in values.
      });
    api
      .get<SavedContent>("/content")
      .then((res) => {
        if (!cancelled && res.data && typeof res.data === "object") setSettings((prev) => mergeContent(prev, res.data));
      })
      .catch(() => {
        // Keep the built-in sections.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSiteSettings = () => useContext(SiteSettingsContext);

/* Phone number as digits only, for tel: and wa.me links. */
// eslint-disable-next-line react-refresh/only-export-components
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
