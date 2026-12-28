import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getIcon } from '../utils/icons';
import { trackTelemetry } from '../lib/telemetry';
import { FREE_TIER_DEMO_NOTICE } from '../lib/demoNotice';

interface LeadGenModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LeadRecord {
  placeId?: string;
  title?: string;
  categoryName?: string;
  price?: string;
  rating?: string | number;
  reviewsCount?: number;
  phone?: string;
  website?: string;
  emails?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  countryCode?: string;
  googleMapsUrl?: string;
  leadQualityScore?: string | number;
  searchKeyword?: string;
  searchLocation?: string;
  scrapedAt?: string;
}

interface UsageInfo {
  used: number;
  max: number;
  remaining: number;
  isAdmin: boolean;
}

interface LeadGenResponse {
  ok?: boolean;
  count?: number;
  keyword?: string;
  location?: string;
  leads?: LeadRecord[];
  usage?: UsageInfo;
  code?: string;
  error?: string;
}

const LEAD_PRESETS = [
  { label: 'Dentists · Austin, TX', keyword: 'Dentists', location: 'Austin, TX', maxResults: 10 },
  { label: 'Software Agencies · Dhaka', keyword: 'Software Agency', location: 'Dhaka, Bangladesh', maxResults: 10 },
  { label: 'Coffee Shops · Seattle', keyword: 'Coffee Shops', location: 'Seattle, WA', maxResults: 10 },
  { label: 'Real Estate · Dubai', keyword: 'Real Estate Agency', location: 'Dubai, UAE', maxResults: 10 },
];

export const LeadGenModal: React.FC<LeadGenModalProps> = ({ isOpen, onClose }) => {
  const { user, session, openAuthModal } = useAuth();
  const [keyword, setKeyword] = useState('Dentists');
  const [location, setLocation] = useState('Austin, TX');
  const [maxResults, setMaxResults] = useState(10);
  const [minRating, setMinRating] = useState(4.0);
  const [enrichContacts, setEnrichContacts] = useState(true);
  const [skipClosedPlaces, setSkipClosedPlaces] = useState(true);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [lastRunCount, setLastRunCount] = useState<number | null>(null);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedRowKey, setCopiedRowKey] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    if (!session?.access_token) return;
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/lead-gen', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
      const payload: LeadGenResponse | null = await res.json().catch(() => null);
      if (res.ok && payload?.ok) {
        setLeads(payload.leads || []);
        if (payload.usage) setUsage(payload.usage);
      }
    } catch {
      // Non-blocking history fetch
    } finally {
      setHistoryLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    if (user && session?.access_token) {
      loadHistory();
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, user, session?.access_token, loadHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !session?.access_token) {
      openAuthModal('login');
      return;
    }

    if (usage && !usage.isAdmin && usage.remaining <= 0) {
      setErrorMsg(
        `You have used all ${usage.max} free Lead Generation runs. Contact PK to unlock unlimited lead generation.`
      );
      return;
    }

    if (!keyword.trim() || !location.trim()) {
      setErrorMsg('Please enter both a Target Niche / Keyword and a Location.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    const startedAt = performance.now();

    try {
      const res = await fetch('/api/lead-gen', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          keyword: keyword.trim(),
          location: location.trim(),
          maxResults,
          minRating,
          enrichContacts,
          skipClosedPlaces,
        }),
      });

      const payload: LeadGenResponse | null = await res.json().catch(() => null);
      const latencyMs = Math.round(performance.now() - startedAt);

      trackTelemetry({
        eventType: 'demo_query',
        target: 'multi-platform-leads',
        latencyMs,
        statusCode: res.status,
      });

      if (payload?.usage) {
        setUsage(payload.usage);
      }

      if (!res.ok || !payload || payload.ok === false) {
        throw new Error(payload?.error || `Lead generation failed (HTTP ${res.status})`);
      }

      setLeads(payload.leads || []);
      setLastRunCount(payload.count ?? 0);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach Lead Generation workflow.'
      );
    } finally {
      setLoading(false);
    }
  };

  const sanitizeCell = (val: unknown) =>
    String(val ?? '')
      .replace(/[\t\r\n]+/g, ' ')
      .trim();

  const handleCopyAll = async () => {
    if (leads.length === 0) return;
    const headers = [
      'Title',
      'Category',
      'Score',
      'Rating',
      'Reviews',
      'Phone',
      'Emails',
      'Website',
      'Address',
      'City',
      'Google Maps URL',
      'Search Query',
    ];
    const rows = leads.map((l) =>
      [
        l.title,
        l.categoryName,
        l.leadQualityScore,
        l.rating,
        l.reviewsCount,
        l.phone,
        l.emails,
        l.website,
        l.address,
        l.city,
        l.googleMapsUrl,
        l.searchKeyword && l.searchLocation ? `${l.searchKeyword} (${l.searchLocation})` : '',
      ]
        .map(sanitizeCell)
        .join('\t')
    );
    const tsv = [headers.join('\t'), ...rows].join('\n');
    await navigator.clipboard.writeText(tsv);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleCopyRow = async (lead: LeadRecord, key: string) => {
    const tsv = [
      lead.title,
      lead.categoryName,
      lead.leadQualityScore,
      lead.rating,
      lead.phone,
      lead.emails,
      lead.website,
      lead.address,
      lead.googleMapsUrl,
    ]
      .map(sanitizeCell)
      .join('\t');
    await navigator.clipboard.writeText(tsv);
    setCopiedRowKey(key);
    setTimeout(() => setCopiedRowKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const limitReached = Boolean(usage && !usage.isAdmin && usage.remaining <= 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-zinc-950/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-3xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-zinc-50/80 dark:bg-zinc-900/60">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                  {getIcon('MapPin', { className: 'w-5 h-5' })}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                      Location-Based Lead Generation &amp; Enrichment
                    </h3>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                      LIVE n8n + Apify
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Private Per-User Lead Vault &bull; Apify Google Maps Scraper &bull; Copy-Only Export
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {user && usage && (
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-mono font-semibold border ${
                      usage.isAdmin
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                        : usage.remaining > 0
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
                          : 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25'
                    }`}
                  >
                    {usage.isAdmin
                      ? 'Admin • Unlimited'
                      : `Runs Remaining: ${usage.remaining} / ${usage.max}`}
                  </span>
                )}
                <button
                  onClick={onClose}
                  aria-label="Close lead generation modal"
                  className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                >
                  {getIcon('X', { className: 'w-4 h-4' })}
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {!user ? (
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-50/70 dark:bg-emerald-950/20 p-8 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                    {getIcon('Lock', { className: 'w-6 h-6' })}
                  </div>
                  <div className="max-w-lg mx-auto space-y-2">
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white">
                      Sign in for 5 Free Location-Based Lead Generation Runs
                    </h4>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      Sign in with Google or create a free demo user account to launch real Apify Google Maps scrapes, store your leads in your private vault, and copy them directly into any spreadsheet.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors"
                    >
                      Sign In / Demo Login
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('signup')}
                      className="px-5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-sm font-semibold transition-colors"
                    >
                      Create Free Account
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Quick Presets */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 mr-1">
                      Quick Presets:
                    </span>
                    {LEAD_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setKeyword(preset.keyword);
                          setLocation(preset.location);
                          setMaxResults(preset.maxResults);
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Target Niche / Keyword *
                      </label>
                      <input
                        type="text"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        placeholder="e.g. Dentists, Software Agency"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Location *
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Austin, TX or Dhaka"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Max Results (1-50)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={maxResults}
                        onChange={(e) => setMaxResults(Math.max(1, Math.min(50, Number(e.target.value) || 10)))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Min Rating (0-5)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={5}
                        step={0.5}
                        value={minRating}
                        onChange={(e) => setMinRating(Math.max(0, Math.min(5, Number(e.target.value) || 0)))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-4 pt-1">
                      <div className="flex flex-wrap items-center gap-5">
                        <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enrichContacts}
                            onChange={(e) => setEnrichContacts(e.target.checked)}
                            className="rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>Enrich Website Emails &amp; Socials</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={skipClosedPlaces}
                            onChange={(e) => setSkipClosedPlaces(e.target.checked)}
                            className="rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>Skip Permanently Closed Places</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={loading || limitReached}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition-colors"
                      >
                        {loading ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Scraping &amp; Enriching Leads...</span>
                          </>
                        ) : limitReached ? (
                          <>
                            {getIcon('Lock', { className: 'w-4 h-4' })}
                            <span>Demo Quota Exhausted (0 / 5)</span>
                          </>
                        ) : (
                          <>
                            {getIcon('Sparkles', { className: 'w-4 h-4' })}
                            <span>Generate Leads</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {/* Error Banner */}
                  {errorMsg && (
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-50 dark:bg-rose-950/30 p-4 text-sm text-rose-800 dark:text-rose-200 space-y-1.5">
                      <div className="font-semibold flex items-center gap-2">
                        {getIcon('AlertCircle', { className: 'w-4 h-4 text-rose-500' })}
                        <span>{errorMsg}</span>
                      </div>
                      <p className="text-xs text-rose-700/90 dark:text-rose-300/90">
                        {FREE_TIER_DEMO_NOTICE}
                      </p>
                    </div>
                  )}

                  {/* Results / Private History */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-500/20 px-4 py-3">
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="font-bold text-emerald-800 dark:text-emerald-300">
                          {historyLoading
                            ? 'Loading your saved leads...'
                            : `${leads.length} Saved Leads in Your Private Vault`}
                        </span>
                        {lastRunCount !== null && (
                          <span className="text-zinc-500 dark:text-zinc-400 text-xs">
                            Last run added/updated {lastRunCount} leads
                          </span>
                        )}
                      </div>
                      {leads.length > 0 && (
                        <button
                          type="button"
                          onClick={handleCopyAll}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                        >
                          {getIcon(copiedAll ? 'Check' : 'Copy', { className: 'w-3.5 h-3.5' })}
                          <span>
                            {copiedAll
                              ? 'Copied All (Paste into Sheets/Excel)!'
                              : 'Copy All Leads (Spreadsheet Format)'}
                          </span>
                        </button>
                      )}
                    </div>

                    {!historyLoading && leads.length === 0 ? (
                      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                        No leads generated yet. Enter a niche and location above to run your first scrape.
                      </div>
                    ) : leads.length > 0 ? (
                      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-zinc-50 dark:bg-zinc-900/80 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 uppercase font-mono">
                              <th className="py-3 px-3.5">Business</th>
                              <th className="py-3 px-3.5">Score</th>
                              <th className="py-3 px-3.5">Rating</th>
                              <th className="py-3 px-3.5">Phone</th>
                              <th className="py-3 px-3.5">Email / Web</th>
                              <th className="py-3 px-3.5">Address</th>
                              <th className="py-3 px-3.5 text-right">Copy</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                            {leads.map((lead, idx) => {
                              const rowKey = lead.placeId || `${lead.title}-${idx}`;
                              const isCopied = copiedRowKey === rowKey;
                              return (
                                <tr
                                  key={rowKey}
                                  className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40"
                                >
                                  <td className="py-3 px-3.5">
                                    <div className="font-semibold text-zinc-900 dark:text-white">
                                      {lead.title || 'Unnamed Business'}
                                    </div>
                                    <div className="text-[11px] text-zinc-500">
                                      {lead.categoryName || 'Local Business'}
                                      {lead.searchKeyword ? ` • ${lead.searchKeyword}` : ''}
                                    </div>
                                  </td>
                                  <td className="py-3 px-3.5">
                                    <span className="inline-flex px-2 py-0.5 rounded-full font-mono font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                                      {lead.leadQualityScore || '0/100'}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3.5 text-zinc-700 dark:text-zinc-300">
                                    {lead.rating ? `${lead.rating} ★` : '—'}
                                    {lead.reviewsCount ? (
                                      <span className="text-zinc-400 ml-1">({lead.reviewsCount})</span>
                                    ) : null}
                                  </td>
                                  <td className="py-3 px-3.5 font-mono text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                                    {lead.phone || '—'}
                                  </td>
                                  <td className="py-3 px-3.5 space-y-0.5 max-w-[200px] truncate">
                                    {lead.emails && (
                                      <div className="text-emerald-700 dark:text-emerald-400 truncate">
                                        {lead.emails}
                                      </div>
                                    )}
                                    {lead.website && (
                                      <a
                                        href={lead.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-zinc-500 hover:text-emerald-600 underline truncate block"
                                      >
                                        {lead.website.replace(/^https?:\/\//, '')}
                                      </a>
                                    )}
                                    {!lead.emails && !lead.website && <span className="text-zinc-400">—</span>}
                                  </td>
                                  <td className="py-3 px-3.5 text-zinc-600 dark:text-zinc-400 max-w-[220px]">
                                    <div className="truncate">{lead.address || lead.city || '—'}</div>
                                    {lead.googleMapsUrl && (
                                      <a
                                        href={lead.googleMapsUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[11px] text-emerald-600 hover:underline"
                                      >
                                        View on Maps
                                      </a>
                                    )}
                                  </td>
                                  <td className="py-3 px-3.5 text-right">
                                    <button
                                      type="button"
                                      onClick={() => handleCopyRow(lead, rowKey)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:border-emerald-500/40 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                                    >
                                      {getIcon(isCopied ? 'Check' : 'Copy', { className: 'w-3 h-3' })}
                                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
