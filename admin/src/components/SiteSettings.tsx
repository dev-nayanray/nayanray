import React, { useEffect, useRef, useState } from 'react';
import { FaSave, FaUpload, FaPlus, FaTrash, FaFilePdf, FaExternalLinkAlt, FaDownload } from 'react-icons/fa';
import { settingsAPI, exportAPI, getErrorMessage } from '../services/api';
import type { SiteSettings as Settings } from '../services/api';

/* The values the public site uses when a field here is left empty.
 * Kept in step with src/data/profile.ts in the site code. */
const SITE_DEFAULTS = {
  name: 'Nayan Ray',
  role: 'Full Stack Engineer',
  email: 'wpnayanray@gmail.com',
  phone: '+8801981308611',
  location: 'Jashore, Bangladesh',
  timezone: 'UTC+6',
  whatsapp: 'https://wa.me/8801981308611',
  telegram: 'https://t.me/nayanray',
  github: 'https://github.com/dev-nayanray',
  linkedin: 'https://www.linkedin.com/in/dev-nayanray',
  resumeUrl: '/resume/Nayan-Ray-Resume.pdf',
  availabilityText: 'Open to remote roles',
};

const SITE_URL = 'https://nayanray.com';
const MAX_FACTS = 6;

type TextKey = 'name' | 'role' | 'email' | 'phone' | 'location' | 'timezone' | 'whatsapp' | 'telegram' | 'github' | 'linkedin';

const PROFILE_FIELDS: { key: TextKey; label: string; type?: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'phone', label: 'Phone' },
  { key: 'location', label: 'Location' },
  { key: 'timezone', label: 'Time zone' },
];

const LINK_FIELDS: { key: TextKey; label: string }[] = [
  { key: 'github', label: 'GitHub' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'whatsapp', label: 'WhatsApp link' },
  { key: 'telegram', label: 'Telegram link' },
];

const inputClass =
  'w-full rounded-xl border border-surface-200 bg-surface-0 px-3 py-2 text-sm text-surface-900 placeholder:text-surface-900/35 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-white/10 dark:bg-surface-950 dark:text-white dark:placeholder:text-white/30';
const labelClass = 'mb-1 block text-xs font-medium text-surface-900/70 dark:text-white/60';
const cardClass = 'rounded-2xl border border-surface-100 bg-surface-0 p-6 shadow-soft dark:border-white/5 dark:bg-surface-900';

/* Empty strings mean "use the site's built-in value", so they're dropped
 * before saving rather than stored as blanks. */
const clean = (s: Settings): Settings => {
  const out: Settings = {};
  (Object.keys(s) as (keyof Settings)[]).forEach((key) => {
    const v = s[key];
    if (typeof v === 'string') {
      if (v.trim()) (out as Record<string, unknown>)[key] = v.trim();
    } else if (v !== undefined) {
      (out as Record<string, unknown>)[key] = v;
    }
  });
  if (out.facts) {
    out.facts = out.facts
      .map((f) => ({ value: f.value.trim(), label: f.label.trim() }))
      .filter((f) => f.value && f.label);
    if (out.facts.length === 0) delete out.facts;
  }
  if (out.availability) {
    out.availability = {
      open: out.availability.open !== false,
      ...(out.availability.text?.trim() ? { text: out.availability.text.trim() } : {}),
    };
  }
  return out;
};

const fullResumeUrl = (url: string) => (url.startsWith('/') ? `${SITE_URL}${url}` : url);

const SiteSettings: React.FC = () => {
  const [settings, setSettings] = useState<Settings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    setError('');
    try {
      await exportAPI.download();
    } catch (err) {
      setError(getErrorMessage(err, 'Backup download failed'));
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    settingsAPI
      .get()
      .then((data) => setSettings(data || {}))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load site settings')))
      .finally(() => setLoading(false));
  }, []);

  const setField = (key: keyof Settings, value: unknown) => {
    setNotice('');
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const facts = settings.facts || [];
  const setFact = (index: number, part: 'value' | 'label', value: string) =>
    setField(
      'facts',
      facts.map((f, i) => (i === index ? { ...f, [part]: value } : f))
    );

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const saved = await settingsAPI.save(clean(settings));
      setSettings(saved);
      setNotice('Saved. The site shows the new details within about a minute.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save site settings'));
    } finally {
      setSaving(false);
    }
  };

  const handleResumeFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setError('Choose a PDF file for the resume.');
      return;
    }
    setError('');
    setNotice('');
    setUploadPercent(0);
    try {
      const { url } = await settingsAPI.uploadResume(file, setUploadPercent);
      setField('resumeUrl', url);
      setNotice('Resume uploaded. Press Save settings to put it on the site.');
    } catch (err) {
      setError(getErrorMessage(err, 'Resume upload failed'));
    } finally {
      setUploadPercent(null);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  if (loading) {
    return <p className="text-sm text-surface-900/60 dark:text-white/50">Loading site settings…</p>;
  }

  const availabilityOpen = settings.availability?.open !== false;
  const resumeUrl = settings.resumeUrl || '';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Site settings</h2>
          <p className="mt-1 text-sm text-surface-900/60 dark:text-white/50">
            Details shown across nayanray.com. Leave a field empty to keep the site's current value.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving || uploadPercent !== null}
          className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-glow transition-colors hover:bg-brand-700 disabled:opacity-60"
        >
          <FaSave />
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
          {notice}
        </div>
      )}

      {/* Availability */}
      <section className={cardClass}>
        <h3 className="text-base font-semibold text-surface-900 dark:text-white">Availability</h3>
        <p className="mt-1 text-xs text-surface-900/60 dark:text-white/50">
          The badge visitors see, like "Open to remote roles". Switch it off when you're not looking.
        </p>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={availabilityOpen}
              onChange={(e) => setField('availability', { ...settings.availability, open: e.target.checked })}
              className="h-5 w-5 rounded accent-brand-600"
            />
            <span className="text-sm font-medium text-surface-900 dark:text-white">
              {availabilityOpen ? 'Showing as available' : 'Hidden on the site'}
            </span>
          </label>
          <div className="flex-1">
            <label className={labelClass} htmlFor="availability-text">Badge text</label>
            <input
              id="availability-text"
              className={inputClass}
              maxLength={160}
              value={settings.availability?.text || ''}
              placeholder={SITE_DEFAULTS.availabilityText}
              onChange={(e) => setField('availability', { ...settings.availability, text: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Resume */}
      <section className={cardClass}>
        <h3 className="text-base font-semibold text-surface-900 dark:text-white">Resume</h3>
        <p className="mt-1 text-xs text-surface-900/60 dark:text-white/50">
          Used by both Download resume buttons. Upload a new PDF (up to 10MB) or paste a link.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className={labelClass} htmlFor="resume-url">Resume link</label>
            <input
              id="resume-url"
              className={inputClass}
              value={resumeUrl}
              placeholder={SITE_DEFAULTS.resumeUrl}
              onChange={(e) => setField('resumeUrl', e.target.value)}
            />
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handleResumeFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploadPercent !== null}
            className="flex items-center justify-center gap-2 rounded-xl border border-surface-200 px-4 py-2 text-sm font-medium text-surface-900 transition-colors hover:bg-surface-50 disabled:opacity-60 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
          >
            <FaUpload />
            {uploadPercent !== null ? `Uploading ${uploadPercent}%` : 'Upload PDF'}
          </button>
        </div>
        <a
          href={fullResumeUrl(resumeUrl || SITE_DEFAULTS.resumeUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm text-brand-600 hover:underline dark:text-brand-300"
        >
          <FaFilePdf /> Open the {resumeUrl ? 'new' : 'current'} resume <FaExternalLinkAlt size={10} />
        </a>
      </section>

      {/* Profile */}
      <section className={cardClass}>
        <h3 className="text-base font-semibold text-surface-900 dark:text-white">Profile and contact</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PROFILE_FIELDS.map((f) => (
            <div key={f.key}>
              <label className={labelClass} htmlFor={`field-${f.key}`}>{f.label}</label>
              <input
                id={`field-${f.key}`}
                type={f.type || 'text'}
                className={inputClass}
                value={(settings[f.key] as string) || ''}
                placeholder={SITE_DEFAULTS[f.key]}
                onChange={(e) => setField(f.key, e.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Links */}
      <section className={cardClass}>
        <h3 className="text-base font-semibold text-surface-900 dark:text-white">Links</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {LINK_FIELDS.map((f) => (
            <div key={f.key}>
              <label className={labelClass} htmlFor={`field-${f.key}`}>{f.label}</label>
              <input
                id={`field-${f.key}`}
                type="url"
                className={inputClass}
                value={(settings[f.key] as string) || ''}
                placeholder={SITE_DEFAULTS[f.key]}
                onChange={(e) => setField(f.key, e.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Facts */}
      <section className={cardClass}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-surface-900 dark:text-white">Facts row</h3>
            <p className="mt-1 text-xs text-surface-900/60 dark:text-white/50">
              The short facts under your intro, like "UTC+6 · Time zone". Only add facts you can prove.
              Leave empty to keep the current four.
            </p>
          </div>
          <button
            type="button"
            disabled={facts.length >= MAX_FACTS}
            onClick={() => setField('facts', [...facts, { value: '', label: '' }])}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-surface-200 px-3 py-2 text-sm font-medium text-surface-900 hover:bg-surface-50 disabled:opacity-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
          >
            <FaPlus size={12} /> Add fact
          </button>
        </div>
        {facts.length > 0 && (
          <ul className="mt-4 space-y-3">
            {facts.map((fact, i) => (
              <li key={i} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  aria-label={`Fact ${i + 1} value`}
                  className={`${inputClass} sm:w-40`}
                  maxLength={40}
                  value={fact.value}
                  placeholder="UTC+6"
                  onChange={(e) => setFact(i, 'value', e.target.value)}
                />
                <input
                  aria-label={`Fact ${i + 1} label`}
                  className={inputClass}
                  maxLength={60}
                  value={fact.label}
                  placeholder="Time zone (Bangladesh)"
                  onChange={(e) => setFact(i, 'label', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setField('facts', facts.filter((_, j) => j !== i))}
                  className="flex items-center gap-1 self-start rounded-lg px-2 py-2 text-sm text-rose-600 hover:bg-rose-50 sm:self-auto dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <FaTrash size={12} /> Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Backup */}
      <section className={cardClass}>
        <h3 className="text-base font-semibold text-surface-900 dark:text-white">Backup</h3>
        <p className="mt-1 text-xs text-surface-900/60 dark:text-white/50">
          Download one file with your projects, blog posts, services, settings, portfolio content and media list.
          Messages, proposals, users and licenses aren't included, since they hold other people's details.
        </p>
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="mt-4 flex items-center gap-2 rounded-xl border border-surface-200 px-4 py-2 text-sm font-medium text-surface-900 hover:bg-surface-50 disabled:opacity-60 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
        >
          <FaDownload /> {exporting ? 'Preparing…' : 'Download backup'}
        </button>
      </section>
    </form>
  );
};

export default SiteSettings;
