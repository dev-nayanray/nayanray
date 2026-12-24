import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import api from "../services/api";
import { FACTS, PROFILE } from "../data/profile";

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
}

const DEFAULTS: SiteSettings = {
  profile: { ...PROFILE },
  facts: FACTS.map((f) => ({ value: f.value, label: f.label })),
  availability: { open: true, text: "Open to remote roles" },
};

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
        if (!cancelled && res.data && typeof res.data === "object") setSettings(merge(res.data));
      })
      .catch(() => {
        // Keep the built-in values.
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
