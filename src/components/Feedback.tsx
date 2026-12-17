import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getIcon } from '../utils/icons';

interface FeedbackItem {
  id: string;
  author_name: string;
  comment: string;
  created_at: string;
}

function formatFeedbackDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const Feedback: React.FC = () => {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [authorName, setAuthorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/feedback')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load'))))
      .then((data) => {
        if (active && Array.isArray(data?.items)) {
          setItems(data.items);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedComment = comment.trim();
    if (trimmedComment.length < 3) {
      setErrorMsg('Please enter a comment of at least 3 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: isAnonymous ? 'Anonymous' : authorName.trim(),
          isAnonymous,
          comment: trimmedComment,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.item) {
        throw new Error(data?.error || 'Could not post feedback right now.');
      }

      setItems((prev) => [data.item as FeedbackItem, ...prev]);
      setComment('');
      if (!isAnonymous) setAuthorName('');
      setSuccessMsg('Thank you! Your feedback has been posted.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not post feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="feedback" className="py-24 px-4 sm:px-6 lg:px-12 relative max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="mb-14">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-700 dark:text-emerald-400 uppercase mb-3"
        >
          <span className="w-6 h-[1px] bg-emerald-600 dark:bg-emerald-500" />
          <span>06 — VISITOR FEEDBACK</span>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display font-extrabold text-3xl sm:text-5xl text-[#0F2419] dark:text-white tracking-tight"
        >
          Public <span className="text-gradient">Feedback</span> &amp; Notes
        </motion.h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 max-w-2xl">
          Share your thoughts, suggestions, or impressions about the workflows and demos — post with your name or stay Anonymous.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Feedback Submission Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/25 bg-white/90 dark:bg-slate-950/85 space-y-4"
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono text-slate-600 dark:text-slate-300 uppercase">
                  Name (Optional)
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-emerald-500/40 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Post as Anonymous</span>
                </label>
              </div>
              <input
                type="text"
                maxLength={80}
                disabled={isAnonymous || submitting}
                value={isAnonymous ? 'Anonymous' : authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name (leave blank for Anonymous)"
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900/70 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 disabled:opacity-60"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono text-slate-600 dark:text-slate-300 uppercase">
                  Your Comment *
                </label>
                <span className="text-[11px] font-mono text-slate-400">
                  {comment.length}/1000
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={1000}
                disabled={submitting}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Leave a general comment, review, or suggestion..."
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900/70 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 resize-none disabled:opacity-60"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-500/40 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
                {getIcon('AlertCircle', { size: 15, className: 'shrink-0 text-rose-600 dark:text-rose-400' })}
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                {getIcon('CheckCircle2', { size: 15, className: 'shrink-0 text-emerald-600 dark:text-emerald-400' })}
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl font-display font-bold text-sm text-white bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 shadow-lg shadow-emerald-600/20 hover:opacity-95 transition-opacity disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {getIcon('MessageSquare', { size: 16 })}
              <span>{submitting ? 'Posting...' : 'Post Feedback'}</span>
            </button>
          </form>
        </div>

        {/* Right: Recent Feedback Feed */}
        <div className="lg:col-span-7 space-y-4">
          {loadingList ? (
            <div className="glass-panel p-8 rounded-3xl border border-emerald-500/15 text-center text-xs font-mono text-slate-500 dark:text-slate-400">
              Loading visitor feedback...
            </div>
          ) : items.length === 0 ? (
            <div className="glass-panel p-8 rounded-3xl border border-emerald-500/15 text-center space-y-2">
              <p className="text-sm font-medium text-[#0F2419] dark:text-white">
                No feedback yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Be the first to share a note — anonymously or with your name!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 max-h-[460px] overflow-y-auto pr-1">
              {items.map((item) => {
                const isAnon = item.author_name.toLowerCase() === 'anonymous';
                const initial = isAnon ? 'A' : item.author_name.charAt(0).toUpperCase();
                return (
                  <div
                    key={item.id}
                    className="glass-panel p-5 rounded-2xl border border-emerald-900/10 dark:border-white/10 bg-white/80 dark:bg-slate-950/70 flex items-start gap-3.5"
                  >
                    <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      {initial}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-[#0F2419] dark:text-white truncate">
                          {item.author_name}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 shrink-0">
                          {formatFeedbackDate(item.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                        {item.comment}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
