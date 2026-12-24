import React, { useEffect, useState } from 'react';
import { FaSave, FaPlus, FaTrash, FaArrowUp, FaArrowDown, FaUndo, FaExternalLinkAlt } from 'react-icons/fa';
import { contentAPI, getErrorMessage } from '../services/api';
import type { CaseStudy, ContentKey, CurrentWorkItem, ExperienceItem } from '../services/api';
import ImageUpload from './ui/ImageUpload';

/* ------------------------------------------------------------------ */
/*  The site's built-in copy of each section (src/data in the site).   */
/*  Shown here until a section is saved, so editing starts from what   */
/*  visitors see today.                                                */
/* ------------------------------------------------------------------ */
const BUILT_IN: { caseStudies: CaseStudy[]; experience: ExperienceItem[]; currentWork: CurrentWorkItem[] } = {
  caseStudies: [
    {
      name: 'CODSure',
      slug: 'codsure',
      image: '/work/codsure-1.webp',
      problem: 'Cash-on-delivery orders often fail at the door, and the store pays the courier both ways.',
      built: 'A WooCommerce plugin, a hosted service and a dashboard that confirm each order and score its fraud risk before it ships.',
      stack: ['Cloudflare Workers', 'Hono', 'D1', 'React', 'PHP'],
      github: 'https://github.com/dev-nayanray/codsure',
    },
    {
      name: 'WooCommerce support agent',
      problem: 'Store staff spend their day answering "where is my order?" in two languages.',
      built: "An AI support chat that answers order and policy questions in English, Bangla and Banglish. Refunds and cancellations are only drafted; staff approve them in a dashboard, and a double click can't refund twice.",
      stack: ['TypeScript', 'Claude API', 'Cloudflare Workers', 'React', 'PHP'],
      note: 'Code available on request',
    },
    {
      name: 'Davance Resolve',
      slug: 'davance-resolve',
      image: '/work/davance-1.webp',
      problem: 'Producing a video in DaVinci Resolve takes many manual steps, and one wrong step means redoing work.',
      built: 'An AI-assisted pipeline for DaVinci Resolve with a fixed workflow engine and owner approval at every critical step.',
      stack: ['Python', 'FastAPI', 'SQLAlchemy', 'Redis', 'Next.js'],
      github: 'https://github.com/dev-nayanray/davance-resolve',
    },
    {
      name: 'UniSphere',
      slug: 'unisphere',
      image: '/work/unisphere-1.webp',
      problem: 'Students and teachers juggled a university portal and a separate classroom tool.',
      built: 'One login for the university portal and a virtual classroom; classroom grades flow straight into official results.',
      stack: ['Laravel 12', 'React', 'Docker', 'GitHub Actions'],
      github: 'https://github.com/dev-nayanray/unisphere',
    },
  ],
  experience: [
    {
      year: 'Present',
      title: 'WordPress Development Lead',
      company: 'Godevs (web development and digital agency)',
      description:
        'I run the WordPress development department and take client themes and plugins from the brief to the handover. I lead Cartiva, a free WooCommerce block theme for the WordPress.org directory.',
      achievements: ['Department lead', 'WooCommerce themes and plugins', 'WordPress.org themes'],
    },
    {
      year: 'Present',
      title: 'Freelance Full Stack Developer',
      company: 'Fiverr',
      description:
        'I deliver WordPress, WooCommerce and custom web projects for clients abroad, working directly with each client from scoping to launch.',
      achievements: ['Direct client work', 'Integrations and payments', 'Custom web apps'],
    },
  ],
  currentWork: [
    { name: 'WooCommerce support agent', tech: 'AI support chat in English and Bangla; refunds wait for staff approval. TypeScript, Claude API, React', status: 'In Progress' },
    { name: 'Cartiva', tech: 'Free WooCommerce block theme for the WordPress.org directory', status: 'In Progress' },
    { name: 'Davance Resolve', tech: 'AI-assisted video production pipeline with owner approval. Python, FastAPI, Next.js', status: 'In Progress' },
  ],
};

type FieldType = 'text' | 'textarea' | 'list' | 'url' | 'image';

interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  max?: number;
}

interface SectionConfig {
  key: ContentKey;
  label: string;
  intro: string;
  itemLabel: (item: Record<string, unknown>) => string;
  fields: Field[];
  blank: Record<string, unknown>;
  max: number;
  where: string;
}

const SECTIONS: SectionConfig[] = [
  {
    key: 'caseStudies',
    label: 'Case studies',
    intro: 'The big cards at the top of Featured Projects: the problem, what you built and the code.',
    itemLabel: (i) => String(i.name || 'New case study'),
    where: '/#projects',
    max: 12,
    blank: { name: '', slug: '', image: '', problem: '', built: '', result: '', stack: [], github: '', liveUrl: '', note: '' },
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true, max: 120 },
      { key: 'problem', label: 'Problem', type: 'textarea', required: true, max: 600 },
      { key: 'built', label: 'What I built', type: 'textarea', required: true, max: 1000 },
      { key: 'result', label: 'Result', type: 'text', max: 300, hint: 'Only a real, provable result. Leave empty if you have none yet.' },
      { key: 'stack', label: 'Tech stack', type: 'list', hint: 'Separate with commas.' },
      { key: 'image', label: 'Screenshot', type: 'image' },
      { key: 'slug', label: 'Project page slug', type: 'text', max: 255, hint: 'Links the screenshot to /projects/<slug>. Leave empty for no page.' },
      { key: 'github', label: 'Code link', type: 'url' },
      { key: 'liveUrl', label: 'Live link', type: 'url' },
      { key: 'note', label: 'Note when there is no code link', type: 'text', max: 120, hint: 'For example "Code available on request".' },
    ],
  },
  {
    key: 'experience',
    label: 'Experience',
    intro: 'The Professional Journey list in About. Real roles only.',
    itemLabel: (i) => `${String(i.title || 'New role')}${i.company ? ` · ${String(i.company)}` : ''}`,
    where: '/about',
    max: 12,
    blank: { year: '', title: '', company: '', description: '', achievements: [] },
    fields: [
      { key: 'title', label: 'Role', type: 'text', required: true, max: 120 },
      { key: 'company', label: 'Company', type: 'text', required: true, max: 160 },
      { key: 'year', label: 'When', type: 'text', required: true, max: 40, hint: 'For example "2023 to Present" or "Present".' },
      { key: 'description', label: 'What you do', type: 'textarea', required: true, max: 1000 },
      { key: 'achievements', label: 'Highlights', type: 'list', hint: 'Short tags, separated with commas. Up to 6.' },
    ],
  },
  {
    key: 'currentWork',
    label: 'Currently working on',
    intro: 'The short list in About of what you are building now.',
    itemLabel: (i) => String(i.name || 'New item'),
    where: '/about',
    max: 8,
    blank: { name: '', tech: '', status: 'In Progress' },
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true, max: 120 },
      { key: 'tech', label: 'One line about it', type: 'text', required: true, max: 300 },
      { key: 'status', label: 'Status', type: 'text', required: true, max: 40 },
    ],
  },
];

const SITE_URL = 'https://nayanray.com';
const inputClass =
  'w-full rounded-xl border border-surface-200 bg-surface-0 px-3 py-2 text-sm text-surface-900 placeholder:text-surface-900/35 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-white/10 dark:bg-surface-950 dark:text-white dark:placeholder:text-white/30';
const labelClass = 'mb-1 block text-xs font-medium text-surface-900/70 dark:text-white/60';

type Item = Record<string, unknown>;

/* Empty optional fields are dropped so the backend doesn't store blanks. */
const cleanItem = (item: Item, fields: Field[]): Item => {
  const out: Item = {};
  for (const f of fields) {
    const v = item[f.key];
    if (f.type === 'list') {
      out[f.key] = (Array.isArray(v) ? v : []).map((x) => String(x).trim()).filter(Boolean);
    } else if (typeof v === 'string' && v.trim()) {
      out[f.key] = v.trim();
    }
  }
  return out;
};

const SectionEditor: React.FC<{ config: SectionConfig }> = ({ config }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [saved, setSaved] = useState<boolean>(false); // false = showing the built-in copy
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const [listDrafts, setListDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    setLoading(true);
    setError('');
    setNotice('');
    setOpen(null);
    setListDrafts({});
    contentAPI
      .get<Item>(config.key)
      .then((value) => {
        setSaved(Array.isArray(value) && value.length > 0);
        setItems(Array.isArray(value) && value.length > 0 ? value : (BUILT_IN[config.key] as unknown as Item[]));
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load this section')))
      .finally(() => setLoading(false));
  }, [config.key]);

  const change = (index: number, key: string, value: unknown) => {
    setNotice('');
    setItems((list) => list.map((it, i) => (i === index ? { ...it, [key]: value } : it)));
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    setOpen(open === index ? target : open === target ? index : open);
    setNotice('');
  };

  const remove = (index: number) => {
    if (!window.confirm(`Remove "${config.itemLabel(items[index])}" from this list? Nothing changes on the site until you save.`)) return;
    setItems((list) => list.filter((_, i) => i !== index));
    setOpen(null);
    setNotice('');
  };

  const add = () => {
    setItems((list) => [...list, { ...config.blank }]);
    setOpen(items.length);
    setNotice('');
  };

  const save = async () => {
    // Required fields first, so the error names the item.
    for (const [i, item] of items.entries()) {
      for (const f of config.fields) {
        if (f.required && !String(item[f.key] ?? '').trim()) {
          setOpen(i);
          setError(`${config.itemLabel(item)}: ${f.label} is required.`);
          return;
        }
      }
    }
    setBusy(true);
    setError('');
    try {
      const value = await contentAPI.save(config.key, items.map((it) => cleanItem(it, config.fields)));
      setItems(value);
      setSaved(true);
      setNotice('Saved. The site shows it within about a minute.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save'));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!window.confirm('Go back to the version built into the site? Your saved edits to this section will be removed.')) return;
    setBusy(true);
    setError('');
    try {
      await contentAPI.reset(config.key);
      setItems(BUILT_IN[config.key] as unknown as Item[]);
      setSaved(false);
      setNotice('Back to the built-in version.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to reset'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="text-sm text-surface-900/60 dark:text-white/50">Loading…</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-surface-900/70 dark:text-white/60">{config.intro}</p>
          <p className="mt-1 text-xs text-surface-900/50 dark:text-white/40">
            {saved ? 'Showing your saved version.' : "Showing the site's built-in version. Saving makes it yours to edit."}{' '}
            <a href={`${SITE_URL}${config.where}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:underline dark:text-brand-300">
              See it on the site <FaExternalLinkAlt size={9} />
            </a>
          </p>
        </div>
        <div className="flex gap-2">
          {saved && (
            <button
              type="button"
              onClick={reset}
              disabled={busy}
              className="flex items-center gap-2 rounded-xl border border-surface-200 px-3 py-2 text-sm text-surface-900 hover:bg-surface-50 disabled:opacity-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
            >
              <FaUndo size={12} /> Use built-in
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-glow hover:bg-brand-700 disabled:opacity-60"
          >
            <FaSave /> {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400">{error}</div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">{notice}</div>
      )}

      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="rounded-2xl border border-surface-100 bg-surface-0 shadow-soft dark:border-white/5 dark:bg-surface-900">
            <div className="flex items-center gap-2 px-4 py-3">
              <button
                type="button"
                onClick={() => setOpen(open === index ? null : index)}
                className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-surface-900 dark:text-white"
              >
                {index + 1}. {config.itemLabel(item)}
              </button>
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up" className="rounded-md p-1.5 text-surface-900/60 hover:bg-surface-100 disabled:opacity-30 dark:text-white/60 dark:hover:bg-white/10">
                <FaArrowUp size={12} />
              </button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down" className="rounded-md p-1.5 text-surface-900/60 hover:bg-surface-100 disabled:opacity-30 dark:text-white/60 dark:hover:bg-white/10">
                <FaArrowDown size={12} />
              </button>
              <button type="button" onClick={() => remove(index)} aria-label="Remove" className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10">
                <FaTrash size={12} />
              </button>
            </div>
            {open === index && (
              <div className="grid grid-cols-1 gap-4 border-t border-surface-100 px-4 py-4 sm:grid-cols-2 dark:border-white/5">
                {config.fields.map((f) => {
                  const id = `${config.key}-${index}-${f.key}`;
                  const wide = f.type === 'textarea' || f.type === 'image' || f.type === 'list';
                  const value = item[f.key];
                  return (
                    <div key={f.key} className={wide ? 'sm:col-span-2' : ''}>
                      {f.type === 'image' ? (
                        <ImageUpload label={f.label} value={String(value || '')} onChange={(url) => change(index, f.key, url)} />
                      ) : (
                        <>
                          <label htmlFor={id} className={labelClass}>
                            {f.label}
                            {f.required && ' *'}
                          </label>
                          {f.type === 'textarea' ? (
                            <textarea id={id} rows={3} maxLength={f.max} className={inputClass} value={String(value || '')} onChange={(e) => change(index, f.key, e.target.value)} />
                          ) : f.type === 'list' ? (
                            <input
                              id={id}
                              className={inputClass}
                              value={listDrafts[id] ?? (Array.isArray(value) ? value.join(', ') : '')}
                              onChange={(e) => {
                                setListDrafts((d) => ({ ...d, [id]: e.target.value }));
                                change(index, f.key, e.target.value.split(',').map((s) => s.trim()).filter(Boolean));
                              }}
                            />
                          ) : (
                            <input
                              id={id}
                              type={f.type === 'url' ? 'url' : 'text'}
                              maxLength={f.max}
                              className={inputClass}
                              value={String(value || '')}
                              onChange={(e) => change(index, f.key, e.target.value)}
                            />
                          )}
                        </>
                      )}
                      {f.hint && <p className="mt-1 text-xs text-surface-900/50 dark:text-white/40">{f.hint}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={add}
        disabled={items.length >= config.max}
        className="flex items-center gap-2 rounded-xl border border-dashed border-surface-300 px-4 py-2 text-sm font-medium text-surface-900 hover:bg-surface-50 disabled:opacity-50 dark:border-white/20 dark:text-white dark:hover:bg-white/5"
      >
        <FaPlus size={12} /> Add
      </button>
    </div>
  );
};

const PortfolioContent: React.FC = () => {
  const [tab, setTab] = useState<ContentKey>('caseStudies');
  const config = SECTIONS.find((s) => s.key === tab)!;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Portfolio content</h2>
        <p className="mt-1 text-sm text-surface-900/60 dark:text-white/50">
          Edit the sections that used to need a code change. Nothing changes on the site until you press Save.
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={tab === s.key}
            onClick={() => setTab(s.key)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              tab === s.key
                ? 'bg-brand-600 text-white shadow-glow'
                : 'border border-surface-200 text-surface-900/70 hover:bg-surface-50 dark:border-white/10 dark:text-white/60 dark:hover:bg-white/5'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <SectionEditor key={config.key} config={config} />
    </div>
  );
};

export default PortfolioContent;
