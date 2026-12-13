import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getIcon } from '../utils/icons';
import { trackTelemetry } from '../lib/telemetry';

interface ScopeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TIMELINE_OPTIONS = [
  'Immediate (1-2 weeks)',
  '1-3 Months',
  '3-6 Months',
  'Just Exploring',
] as const;

const N8N_SCOPE_FALLBACK_URL =
  'https://guss009.app.n8n.cloud/webhook/ai-automation-scope-inquiry';

export const ScopeFormModal: React.FC<ScopeFormModalProps> = ({ isOpen, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [automationScope, setAutomationScope] = useState('');
  const [timeline, setTimeline] = useState<string>('Immediate (1-2 weeks)');
  const [phone, setPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setCompanyName('');
    setIndustry('');
    setAutomationScope('');
    setTimeline('Immediate (1-2 weeks)');
    setPhone('');
    setSubmitted(false);
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !email.trim() || !companyName.trim() || !automationScope.trim()) {
      setErrorMsg('Please fill in all required fields marked with *.');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      companyName: companyName.trim(),
      industry: industry.trim(),
      automationScope: automationScope.trim(),
      timeline,
      phone: phone.trim(),
    };

    setSubmitting(true);
    const startedAt = performance.now();
    let statusCode = 0;

    try {
      let res = await fetch('/api/scope-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      // Fallback directly to n8n webhook if /api/scope-inquiry returns 404 in local Vite dev
      if (res.status === 404) {
        res = await fetch(N8N_SCOPE_FALLBACK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      statusCode = res.status;
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Submission failed (HTTP ${res.status}).`);
      }

      trackTelemetry({
        eventType: 'contact_submit',
        target: 'application-confirmation-email',
        latencyMs: Math.round(performance.now() - startedAt),
        statusCode,
      });

      setSubmitted(true);
    } catch (err: any) {
      trackTelemetry({
        eventType: 'contact_submit',
        target: 'application-confirmation-email',
        latencyMs: Math.round(performance.now() - startedAt),
        statusCode: statusCode || 500,
      });
      setErrorMsg(err.message || 'Unable to submit your scope inquiry. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        data-lenis-prevent
        className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0F2419]/50 dark:bg-slate-950/85 backdrop-blur-xl"
        />

        <motion.div
          data-lenis-prevent
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 24 }}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white/95 dark:bg-slate-950/95 border border-emerald-600/25 dark:border-emerald-500/35 z-10 shadow-2xl"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-emerald-900/10 dark:border-white/10 bg-[#F4F7F0]/95 dark:bg-slate-900/70 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-[1.5px] shrink-0">
                <div className="w-full h-full rounded-[14px] bg-white dark:bg-slate-950 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                  {getIcon('Mail', { size: 20 })}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#0F2419] dark:text-white">
                    AI Automation Scope Form
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100/90 dark:bg-emerald-500/15 border border-emerald-600/25 dark:border-emerald-400/30 text-[10px] font-mono text-emerald-800 dark:text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                    LIVE Gmail OAuth2
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  Submit to receive an instant automated HTML confirmation email
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close scope form"
              className="p-2 rounded-full bg-emerald-950/5 hover:bg-emerald-950/10 dark:bg-white/5 dark:hover:bg-white/15 text-[#0F2419] dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer"
            >
              {getIcon('X', { size: 18 })}
            </button>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-7">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600/10 dark:bg-emerald-500/20 border border-emerald-600/30 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
                  {getIcon('CheckCircle2', { size: 28 })}
                </div>
                <h4 className="font-display font-bold text-xl text-[#0F2419] dark:text-white">
                  Scope Inquiry Submitted!
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  Your automation scope has been dispatched to our n8n Gmail OAuth2 pipeline. Check{' '}
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    {email}
                  </span>{' '}
                  for your automated HTML confirmation receipt.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-5 py-2.5 rounded-xl bg-[#F4F7F0] hover:bg-emerald-950/10 dark:bg-white/5 dark:hover:bg-white/10 border border-emerald-900/10 dark:border-white/10 text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 cursor-pointer"
                  >
                    Submit Another
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-600 text-white text-xs font-mono font-bold shadow-lg cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-500/40 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
                    {getIcon('AlertCircle', {
                      size: 15,
                      className: 'shrink-0 mt-0.5 text-rose-600 dark:text-rose-400',
                    })}
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 mb-1.5">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Nusrat Jahan"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFBF7] dark:bg-slate-900 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 mb-1.5">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFBF7] dark:bg-slate-900 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 mb-1.5">
                      Company Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g., Dhaka Boutique Ltd."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFBF7] dark:bg-slate-900 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 mb-1.5">
                      Industry
                    </label>
                    <input
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g., E-Commerce, Healthcare, SaaS"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFBF7] dark:bg-slate-900 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 mb-1.5">
                      Target Timeline
                    </label>
                    <select
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFBF7] dark:bg-slate-900 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400"
                    >
                      {TIMELINE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFBF7] dark:bg-slate-900 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 mb-1.5">
                    Automation Scope &amp; Requirements <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={automationScope}
                    onChange={(e) => setAutomationScope(e.target.value)}
                    placeholder="Describe the workflow, channels (WhatsApp, Messenger, Gmail, Google Sheets), or AI agents you want to automate..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFBF7] dark:bg-slate-900 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 resize-y"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-[#F4F7F0] hover:bg-emerald-950/10 dark:bg-white/5 dark:hover:bg-white/10 border border-emerald-900/10 dark:border-white/10 text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white text-xs font-mono font-bold flex items-center gap-2 shadow-lg shadow-emerald-700/20 hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        {getIcon('Send', { size: 14 })}
                        <span>Submit Scope Inquiry</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
