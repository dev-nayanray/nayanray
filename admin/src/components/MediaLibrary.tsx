import React, { useEffect, useState } from 'react';
import { FaCopy, FaTrash, FaFilePdf, FaCheck, FaExternalLinkAlt } from 'react-icons/fa';
import { mediaAPI, getErrorMessage } from '../services/api';
import type { MediaItem } from '../services/api';

const formatSize = (bytes?: number) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const MediaLibrary: React.FC = () => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'unused'>('all');

  const load = () => {
    setLoading(true);
    mediaAPI
      .getAll()
      .then(setItems)
      .catch((err) => setError(getErrorMessage(err, 'Failed to load the media library')))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const copy = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(item.id);
      setTimeout(() => setCopied((c) => (c === item.id ? null : c)), 1500);
    } catch {
      window.prompt('Copy this link:', item.url);
    }
  };

  const remove = async (item: MediaItem) => {
    if (!window.confirm(`Delete ${item.filename} for good? It can't be brought back.`)) return;
    setError('');
    try {
      await mediaAPI.delete(item.id);
      setItems((list) => list.filter((i) => i.id !== item.id));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete the file'));
    }
  };

  const shown = filter === 'unused' ? items.filter((i) => i.usedIn.length === 0) : items;
  const unusedCount = items.filter((i) => i.usedIn.length === 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Media library</h2>
          <p className="mt-1 text-sm text-surface-900/60 dark:text-white/50">
            Every image and PDF uploaded through the admin from now on. Copy a link to reuse a file, or delete one nothing uses.
          </p>
        </div>
        <div className="flex gap-2">
          {(['all', 'unused'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-xl px-3 py-1.5 text-sm font-medium ${
                filter === f
                  ? 'bg-brand-600 text-white'
                  : 'border border-surface-200 text-surface-900/70 hover:bg-surface-50 dark:border-white/10 dark:text-white/60 dark:hover:bg-white/5'
              }`}
            >
              {f === 'all' ? `All (${items.length})` : `Not used (${unusedCount})`}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400">{error}</div>
      )}

      {loading ? (
        <p className="text-sm text-surface-900/60 dark:text-white/50">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-surface-200 p-10 text-center text-sm text-surface-900/50 dark:border-white/10 dark:text-white/40">
          {items.length === 0 ? 'No uploads yet. Files you upload in projects, posts or settings will show here.' : 'Every file is in use.'}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-2xl border border-surface-100 bg-surface-0 shadow-soft dark:border-white/5 dark:bg-surface-900">
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="block aspect-[16/10] bg-surface-50 dark:bg-white/5">
                {item.kind === 'image' ? (
                  <img src={item.url} alt={item.filename} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-rose-500">
                    <FaFilePdf size={40} />
                  </span>
                )}
              </a>
              <div className="space-y-2 p-3">
                <p className="truncate text-xs font-medium text-surface-900 dark:text-white" title={item.filename}>{item.filename}</p>
                <p className="text-xs text-surface-900/50 dark:text-white/40">
                  {new Date(item.createdAt).toLocaleDateString()} {formatSize(item.size) && `· ${formatSize(item.size)}`}
                </p>
                <p className="text-xs text-surface-900/60 dark:text-white/50">
                  {item.usedIn.length > 0 ? `Used in: ${item.usedIn.join(', ')}` : 'Not used anywhere'}
                </p>
                <div className="flex gap-2 pt-1">
                  <button onClick={() => copy(item)} className="flex items-center gap-1.5 rounded-lg border border-surface-200 px-2.5 py-1.5 text-xs font-medium text-surface-900 hover:bg-surface-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5">
                    {copied === item.id ? <FaCheck className="text-emerald-500" /> : <FaCopy />} {copied === item.id ? 'Copied' : 'Copy link'}
                  </button>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label="Open" className="flex items-center rounded-lg border border-surface-200 px-2.5 py-1.5 text-xs text-surface-900 hover:bg-surface-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5">
                    <FaExternalLinkAlt size={10} />
                  </a>
                  {item.usedIn.length === 0 && (
                    <button onClick={() => remove(item)} className="ml-auto flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10">
                      <FaTrash /> Delete
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MediaLibrary;
