import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { personalInfo } from '../data';
import { getIcon } from '../utils/icons';
import { submitContactInquiry } from '../lib/supabase';
import { trackTelemetry } from '../lib/telemetry';

const CONTACT_TRANSMIT_WEBHOOK_URL = 'https://guss009.app.n8n.cloud/webhook/website-contact-transmit';

const initialFormState = {
  name: '',
  email: '',
  company: '',
  phone: '',
  subject: 'AI Agent & Automation Project',
  budget: '$1,000 - $3,000',
  timeline: 'Immediate',
  message: '',
};

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState(initialFormState);

  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = 'Please enter a valid email address';
    }
    if (!formData.message.trim() || formData.message.length < 10) {
      errs.message = 'Please provide a brief message (at least 10 characters)';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(personalInfo.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setSubmitError(null);
    const startedAt = performance.now();

    try {
      const response = await fetch(CONTACT_TRANSMIT_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          company: formData.company.trim() || undefined,
          phone: formData.phone.trim() || undefined,
          subject: formData.subject,
          budget: formData.budget || undefined,
          timeline: formData.timeline || undefined,
          message: formData.message.trim(),
        }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || (payload && payload.ok === false)) {
        const msg = payload?.message || payload?.error || `Transmission failed (HTTP ${response.status})`;
        throw new Error(msg);
      }

      // Best-effort log to Supabase without blocking confirmed email delivery
      submitContactInquiry({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject,
        message: formData.message.trim(),
      }).catch((err) => console.warn('Supabase contact log warning:', err));

      setSubmitted(true);
      trackTelemetry({
        eventType: 'contact_submit',
        target: formData.subject,
        latencyMs: Math.round(performance.now() - startedAt),
        statusCode: 200,
      });

      // Trigger celebratory confetti burst
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#059669', '#10B981', '#047857', '#34D399'],
      });
    } catch (err) {
      console.error('Transmission error:', err);
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not transmit message right now. Please try again or email directly.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 px-4 sm:px-6 lg:px-12 relative max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="mb-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-700 dark:text-emerald-400 uppercase mb-3"
        >
          <span className="w-6 h-[1px] bg-emerald-600 dark:bg-emerald-500" />
          <span>08 — CONTACT &amp; COLLABORATION</span>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl text-[#0F2419] dark:text-white tracking-tight"
        >
          Initiate Your <span className="text-gradient">Next Project</span>
        </motion.h2>
        <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3 max-w-2xl">
          Have an automation requirement or need a modern web application? Send a direct message below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Column: Direct Inquiries & Details */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
          {/* Email Action Card */}
          <div className="glass-panel-glow p-8 rounded-3xl border border-emerald-500/25">
            <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block mb-2">
              DIRECT EMAIL
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <a
                href={`mailto:${personalInfo.email}`}
                className="font-display font-bold text-lg sm:text-xl text-[#0F2419] dark:text-white hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors break-all"
              >
                {personalInfo.email}
              </a>
              <button
                onClick={handleCopyEmail}
                className="self-start sm:self-center px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 dark:bg-white/5 dark:hover:bg-white/10 text-xs font-mono text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 border border-emerald-500/20 dark:border-white/10 transition-colors shrink-0"
              >
                {copied ? getIcon('Check', { size: 14 }) : getIcon('Copy', { size: 14 })}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Quick Contact Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* WhatsApp */}
            <a
              href={`https://wa.me/${personalInfo.whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel p-5 rounded-2xl border border-emerald-900/10 dark:border-white/5 hover:border-emerald-500/40 transition-all flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                {getIcon('MessageSquare', { size: 20 })}
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase block">WhatsApp</span>
                <span className="text-xs font-bold text-[#0F2419] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                  {personalInfo.whatsapp}
                </span>
              </div>
            </a>

            {/* Phone Call */}
            <a
              href={`tel:${personalInfo.phone}`}
              className="glass-panel p-5 rounded-2xl border border-emerald-900/10 dark:border-white/5 hover:border-teal-500/40 transition-all flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                {getIcon('Phone', { size: 20 })}
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase block">Phone</span>
                <span className="text-xs font-bold text-[#0F2419] dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                  {personalInfo.phone}
                </span>
              </div>
            </a>
          </div>

          {/* Location & Availability Badge */}
          <div className="glass-panel p-6 rounded-2xl border border-emerald-900/10 dark:border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                {getIcon('MapPin', { size: 20 })}
              </div>
              <div>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase block">Based in</span>
                <span className="text-sm font-bold text-[#0F2419] dark:text-white">{personalInfo.location}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-[11px] font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>&lt; 2hr Response</span>
            </div>
          </div>

          {/* Social Profiles */}
          <div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-3">
              OFFICIAL SOCIAL PROFILES
            </span>
            <div className="flex flex-wrap gap-3">
              {personalInfo.socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white hover:border-emerald-500/40 transition-colors text-xs font-mono"
                >
                  {getIcon(social.icon, { size: 16 })}
                  <span>{social.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Glass Contact Form with Confetti */}
        <div className="lg:col-span-7">
          <div className="glass-panel-glow p-8 sm:p-10 rounded-3xl border border-emerald-500/25 bg-white/90 dark:bg-slate-950/85">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 text-center flex flex-col items-center justify-center"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 flex items-center justify-center mb-6 animate-bounce">
                  {getIcon('CheckCircle2', { size: 40 })}
                </div>
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#0F2419] dark:text-white mb-2">
                  Message Transmitted!
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm max-w-md mb-8">
                  Thank you, <span className="text-emerald-700 dark:text-emerald-300 font-bold">{formData.name}</span>. Your inquiry for &ldquo;{formData.subject}&rdquo; has been received and stored. I will respond within 2 to 6 hours.
                </p>
                <div className="flex gap-4">
                  <a
                    href={`mailto:${personalInfo.email}?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(`From: ${formData.name} (${formData.email})\n\n${formData.message}`)}`}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-600 text-white font-mono text-xs font-bold shadow-lg"
                  >
                    Open Mail App
                  </a>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setSubmitError(null);
                      setFormData(initialFormState);
                    }}
                    className="px-6 py-2.5 rounded-xl glass-panel text-[#0F2419] dark:text-slate-300 text-xs font-mono"
                  >
                    Send Another
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="font-display font-bold text-2xl text-[#0F2419] dark:text-white mb-1">
                    Send a Direct Message
                  </h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Fill out the parameters below to launch our collaboration.
                  </p>
                </div>

                {/* Name & Email Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 mb-2 uppercase">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Alex Rahman"
                      className="w-full px-4 py-3.5 rounded-2xl glass-panel bg-white/80 dark:bg-slate-900/60 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-1 focus:ring-emerald-600 dark:focus:ring-emerald-400 transition-all"
                    />
                    {errors.name && <p className="text-xs text-rose-600 dark:text-rose-400 font-mono mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 mb-2 uppercase">
                      Your Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. founder@company.com"
                      className="w-full px-4 py-3.5 rounded-2xl glass-panel bg-white/80 dark:bg-slate-900/60 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-1 focus:ring-emerald-600 dark:focus:ring-emerald-400 transition-all"
                    />
                    {errors.email && <p className="text-xs text-rose-600 dark:text-rose-400 font-mono mt-1">{errors.email}</p>}
                  </div>
                </div>

                {/* Company & Phone Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 mb-2 uppercase">
                      Company / Business
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="e.g. Northstar Retail"
                      className="w-full px-4 py-3.5 rounded-2xl glass-panel bg-white/80 dark:bg-slate-900/60 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-1 focus:ring-emerald-600 dark:focus:ring-emerald-400 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 mb-2 uppercase">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. +880 1700 000000"
                      className="w-full px-4 py-3.5 rounded-2xl glass-panel bg-white/80 dark:bg-slate-900/60 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-1 focus:ring-emerald-600 dark:focus:ring-emerald-400 transition-all"
                    />
                  </div>
                </div>

                {/* Subject, Budget & Timeline */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 mb-2 uppercase">
                      Project Type
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl glass-panel bg-white/80 dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-1 focus:ring-emerald-600 dark:focus:ring-emerald-400 transition-all"
                    >
                      <option value="AI Agent & Automation Project">AI Agent &amp; LangChain Workflow</option>
                      <option value="AI Customer Support Automation">AI Customer Support Automation</option>
                      <option value="WhatsApp Business Automation">WhatsApp Business Automation (WaSenderAPI)</option>
                      <option value="Facebook Messenger Sales Bot">Facebook Messenger Sales Bot</option>
                      <option value="Telegram Automation / Voice AI">Telegram Automation / Voice AI</option>
                      <option value="SaaS Backend / Full-Stack Web App">SaaS Backend / Full-Stack Web App</option>
                      <option value="Consulting & Workflow Audit">General Consulting &amp; Audit</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 mb-2 uppercase">
                      Budget Range
                    </label>
                    <select
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl glass-panel bg-white/80 dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-1 focus:ring-emerald-600 dark:focus:ring-emerald-400 transition-all"
                    >
                      <option value="Under $1,000">Under $1,000</option>
                      <option value="$1,000 - $3,000">$1,000 - $3,000</option>
                      <option value="$3,000 - $5,000">$3,000 - $5,000</option>
                      <option value="$5,000+">$5,000+</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 mb-2 uppercase">
                      Timeline
                    </label>
                    <select
                      value={formData.timeline}
                      onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl glass-panel bg-white/80 dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-1 focus:ring-emerald-600 dark:focus:ring-emerald-400 transition-all"
                    >
                      <option value="Immediate">Immediate</option>
                      <option value="1 - 2 Weeks">1 - 2 Weeks</option>
                      <option value="1 - 3 Months">1 - 3 Months</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>
                </div>

                {/* Message Field */}
                <div>
                  <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 mb-2 uppercase">
                    Project Scope or Message *
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Briefly describe what tasks you would like to automate or the application you want to build..."
                    className="w-full px-4 py-3 rounded-2xl glass-panel bg-white/80 dark:bg-slate-900/60 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-1 focus:ring-emerald-600 dark:focus:ring-emerald-400 transition-all resize-none"
                  />
                  {errors.message && <p className="text-xs text-rose-600 dark:text-rose-400 font-mono mt-1">{errors.message}</p>}
                </div>

                {submitError && (
                  <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-mono">
                    {submitError}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 dark:from-emerald-600 dark:via-emerald-500 dark:to-teal-500 font-display font-bold text-sm text-white shadow-glow-primary hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Transmitting Payload...</span>
                    </>
                  ) : (
                    <>
                      <span>Transmit Message</span>
                      {getIcon('Send', { size: 16 })}
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
