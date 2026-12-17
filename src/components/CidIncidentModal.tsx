import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getIcon } from '../utils/icons';
import { trackTelemetry } from '../lib/telemetry';
import { FREE_TIER_DEMO_NOTICE } from '../lib/demoNotice';

interface CidIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CID_WEBHOOK_URL = '/api/cid-incident';

const formatNow = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const CidIncidentModal: React.FC<CidIncidentModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    phone: '',
    fullName: '',
    email: '',
    incidentLocation: '',
    incidentTimestamp: formatNow(),
    incidentDescription: '',
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{
    urgency_level?: string;
    priority_flag?: string;
    geo_category?: string;
    triage_summary?: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.phone.trim() ||
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.incidentLocation.trim() ||
      !formData.incidentTimestamp.trim() ||
      !formData.incidentDescription.trim()
    ) {
      setErrorMsg('Please fill in all 6 required CID incident fields.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    const startedAt = performance.now();

    try {
      const res = await fetch(CID_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: formData.phone.trim(),
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          incidentLocation: formData.incidentLocation.trim(),
          incidentTimestamp: formData.incidentTimestamp.trim(),
          incidentDescription: formData.incidentDescription.trim(),
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok || (payload && payload.ok === false)) {
        throw new Error(payload?.message || `Dispatch failed (HTTP ${res.status})`);
      }

      setResult(payload?.incident || {});
      trackTelemetry({
        eventType: 'demo_query',
        target: 'cid-incident-reporting',
        latencyMs: Math.round(performance.now() - startedAt),
        statusCode: res.status,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to dispatch CID incident report right now.');
      trackTelemetry({
        eventType: 'demo_query',
        target: 'cid-incident-reporting',
        latencyMs: Math.round(performance.now() - startedAt),
        statusCode: 500,
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-panel-glow rounded-3xl border border-emerald-500/30 bg-[#FAFBF7] dark:bg-slate-950/95 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-emerald-900/10 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                {getIcon('ShieldAlert', { size: 20 })}
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#0F2419] dark:text-white">
                  CID Incident Reporting &amp; Dispatch (তদন্তকারী অভিযোগ ফর্ম)
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Live n8n Pipeline (1ysSLooyOASl69rq) • AI Triage + cid_incidents DB + Telegram &amp; Gmail
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#F4F7F0] dark:bg-white/10 hover:bg-emerald-500/15 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close CID Incident Form"
            >
              {getIcon('X', { size: 18 })}
            </button>
          </div>

          <div className="p-6">
            {result ? (
              <div className="py-6 space-y-5 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
                  {getIcon('CheckCircle2', { size: 32 })}
                </div>
                <div>
                  <h4 className="font-display font-bold text-xl text-[#0F2419] dark:text-white">
                    Incident Logged &amp; Dispatched!
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    Stored in <code>cid_incidents</code> Data Table and alerted via Telegram &amp; Gmail.
                  </p>
                </div>

                <div className="text-left p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-emerald-900/10 dark:border-white/10 space-y-2 text-xs">
                  <div className="flex flex-wrap gap-2">
                    {result.urgency_level && (
                      <span className="px-2.5 py-0.5 rounded-full font-mono font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                        Urgency: {result.urgency_level}
                      </span>
                    )}
                    {result.priority_flag && (
                      <span className="px-2.5 py-0.5 rounded-full font-mono bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                        {result.priority_flag}
                      </span>
                    )}
                    {result.geo_category && (
                      <span className="px-2.5 py-0.5 rounded-full font-mono bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
                        {result.geo_category}
                      </span>
                    )}
                  </div>
                  {result.triage_summary && (
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                      <strong>AI Triage Summary:</strong> {result.triage_summary}
                    </p>
                  )}
                </div>

                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      setFormData({
                        phone: '',
                        fullName: '',
                        email: '',
                        incidentLocation: '',
                        incidentTimestamp: formatNow(),
                        incidentDescription: '',
                      });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-600 text-white font-mono text-xs font-bold cursor-pointer"
                  >
                    Submit Another Report
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl bg-[#F4F7F0] dark:bg-white/10 text-slate-700 dark:text-slate-200 font-mono text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                      পূর্ণ নাম (Full Name) *
                    </label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="অভিযোগকারী বা কর্মকর্তার পূর্ণ নাম"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                      ফোন নম্বর (Phone Number) *
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+880 17XX-XXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                      ইমেইল (Email) *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="officer@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                      ঘটনার সময় (Timestamp) *
                    </label>
                    <input
                      type="text"
                      value={formData.incidentTimestamp}
                      onChange={(e) => setFormData({ ...formData, incidentTimestamp: e.target.value })}
                      placeholder="2026-12-14 01:45"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-sm font-mono text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                    ঘটনাস্থল (Incident Location) *
                  </label>
                  <input
                    type="text"
                    value={formData.incidentLocation}
                    onChange={(e) => setFormData({ ...formData, incidentLocation: e.target.value })}
                    placeholder="থানা, জেলা বা সুনির্দিষ্ট ঠিকানা"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                    ঘটনার বিবরণ (Incident Description) *
                  </label>
                  <textarea
                    rows={4}
                    value={formData.incidentDescription}
                    onChange={(e) => setFormData({ ...formData, incidentDescription: e.target.value })}
                    placeholder="ঘটনার বিস্তারিত বিবরণ লিখুন..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600 resize-none"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-mono text-rose-700 dark:text-rose-300 space-y-1.5">
                    <p>{errorMsg}</p>
                    <p className="text-[11px] font-sans opacity-85">{FREE_TIER_DEMO_NOTICE}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white font-display font-bold text-sm shadow-lg shadow-emerald-700/20 hover:opacity-95 transition-opacity disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Triaging &amp; Dispatching...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit CID Incident Report</span>
                      {getIcon('Send', { size: 15 })}
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
