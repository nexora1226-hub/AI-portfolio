import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  personalInfo,
  stats,
  services,
  experiences,
  education,
  testimonials,
  processSteps,
  type ProjectItem,
} from '../data';
import { projects } from '../data/projects';
import { getIcon } from '../utils/icons';
import { useAuth } from '../contexts/AuthContext';
import { trackTelemetry } from '../lib/telemetry';
import { ScopeFormModal } from './ScopeFormModal';
import { StockAnalyzerModal } from './StockAnalyzerModal';
import { CidIncidentModal } from './CidIncidentModal';

const SIDEBAR_NAV = [
  { id: 'agency-home', label: 'Home', icon: 'Sparkles' },
  { id: 'agency-about', label: 'About Us', icon: 'User' },
  { id: 'agency-services', label: 'Services', icon: 'Layers' },
  { id: 'agency-works', label: 'Works', icon: 'Briefcase' },
  { id: 'agency-pricing', label: 'Pricing', icon: 'Zap' },
  { id: 'agency-faqs', label: 'FAQs', icon: 'AlertCircle' },
  { id: 'agency-testimonials', label: 'Testimonials', icon: 'Star' },
  { id: 'agency-contact', label: 'Customer Support', icon: 'MessageSquare' },
];

const TECHNICAL_SKILLS = [
  { name: 'n8n Workflows', level: 98, icon: 'Workflow' },
  { name: 'AI Agents & LLMs', level: 95, icon: 'Bot' },
  { name: 'React & TypeScript', level: 92, icon: 'Code2' },
  { name: 'Supabase & APIs', level: 94, icon: 'Database' },
];

const CREATIVE_TOOLKIT = [
  { name: 'n8n Cloud', pct: 98, icon: 'Workflow' },
  { name: 'Gemini AI', pct: 94, icon: 'Sparkles' },
  { name: 'ChatGPT', pct: 90, icon: 'Bot' },
  { name: 'Claude', pct: 92, icon: 'Cpu' },
  { name: 'Supabase', pct: 93, icon: 'Database' },
  { name: 'React / TS', pct: 91, icon: 'Code2' },
  { name: 'Python', pct: 86, icon: 'Terminal' },
  { name: 'Vercel', pct: 95, icon: 'Globe' },
];

const FAQS = [
  {
    q: 'How can I test your live AI automation demos?',
    a: 'Click any live demo card in the Work Showcase (Doctor AI Chatbot, Sales AI, Stock Analyzer, or Scope Form). Sign in with Google or a quick email account to start testing immediately.',
  },
  {
    q: 'Can your n8n workflows integrate with our existing CRM, Sheets, or WhatsApp?',
    a: 'Yes. Every workflow is built on modular webhooks, REST APIs, Google Sheets, Supabase, WhatsApp Cloud/WaSenderAPI, and Facebook Messenger so it connects cleanly with your stack.',
  },
  {
    q: 'Can automation plans be upgraded or customized later?',
    a: 'Absolutely. You can start with a single starter workflow and expand into multi-agent customer support, CRM sync, and custom dashboards anytime.',
  },
  {
    q: 'Do you provide handover documentation and ongoing support?',
    a: 'Yes. Every delivery includes production deployment, video walkthroughs, credential setup guidance, and dedicated post-launch support.',
  },
];

const N8N_CONTACT_WEBHOOK =
  'https://guss009.app.n8n.cloud/webhook/website-contact-transmit';

export const AgencyLayout: React.FC = () => {
  const {
    user,
    profile,
    isAdmin,
    openAuthModal,
    openDemoModal,
    openAdminModal,
    signOut,
  } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('agency-home');
  const [workIndex, setWorkIndex] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [scopeFormOpen, setScopeFormOpen] = useState(false);
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [cidModalOpen, setCidModalOpen] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState<
    'idle' | 'sending' | 'sent' | 'error'
  >('idle');
  const [contactError, setContactError] = useState('');

  const featuredWorks = projects.filter((p) => p.featured || p.demoAvailable);
  const currentWork = featuredWorks[workIndex % featuredWorks.length] || projects[0];

  const scrollToSection = (id: string) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLaunchProject = (project: ProjectItem) => {
    if (project.id === 'automated-application-confirmation-email') {
      setScopeFormOpen(true);
      return;
    }
    if (project.id === 'stock-market-vision-analysis') {
      setStockModalOpen(true);
      return;
    }
    if (project.id === 'cid-incident-reporting-dispatch') {
      setCidModalOpen(true);
      return;
    }
    if (project.demoAvailable) {
      openDemoModal(project);
      return;
    }
    setScopeFormOpen(true);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return;
    }
    setContactStatus('sending');
    setContactError('');
    const started = performance.now();
    try {
      const res = await fetch(N8N_CONTACT_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactForm.name.trim(),
          email: contactForm.email.trim(),
          subject: contactForm.subject.trim() || 'Agency Portfolio Inquiry',
          message: contactForm.message.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to transmit message.');
      }
      trackTelemetry({
        eventType: 'contact_submit',
        target: 'agency_contact_form',
        latencyMs: Math.round(performance.now() - started),
        statusCode: res.status,
      });
      setContactStatus('sent');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) {
      setContactStatus('error');
      setContactError(err.message || 'Unable to send message right now.');
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-5">
      <div>
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center pb-5 border-b border-white/[0.07]">
          <div className="w-20 h-20 rounded-full p-[2px] bg-gradient-to-tr from-cyan-400 to-teal-500 mb-3 shadow-lg shadow-cyan-500/20">
            <img
              src={personalInfo.photo}
              alt={personalInfo.name}
              className="w-full h-full rounded-full object-cover bg-[#0D131F]"
            />
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            AI Automation Expert
          </span>
          <h2 className="font-display font-bold text-lg text-white mt-0.5">
            {personalInfo.name}
          </h2>

          {/* Social Pills */}
          <div className="flex items-center gap-2 mt-3">
            {personalInfo.socialLinks.slice(0, 4).map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                title={s.name}
                className="w-7 h-7 rounded-full bg-white/[0.04] hover:bg-cyan-400/15 border border-white/[0.08] hover:border-cyan-400/40 text-slate-300 hover:text-cyan-300 flex items-center justify-center transition-colors"
              >
                {getIcon(s.icon, { size: 13 })}
              </a>
            ))}
          </div>

          {/* Primary CTAs */}
          <div className="grid grid-cols-2 gap-2 w-full mt-4">
            <button
              type="button"
              onClick={() => scrollToSection('agency-contact')}
              className="px-3 py-2 rounded-full bg-cyan-400 hover:bg-cyan-300 text-[#06090F] font-bold text-[11px] transition-colors cursor-pointer"
            >
              Hire Me Now
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('agency-works')}
              className="px-3 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-slate-200 font-semibold text-[11px] transition-colors cursor-pointer"
            >
              Live Demos
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 space-y-1">
          {SIDEBAR_NAV.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-400/10 text-cyan-300 border border-cyan-400/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                {getIcon(item.icon, {
                  size: 14,
                  className: active ? 'text-cyan-300' : 'text-slate-500',
                })}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Account & Admin Bar */}
      <div className="pt-4 mt-4 border-t border-white/[0.07] space-y-2">
        {isAdmin && (
          <button
            type="button"
            onClick={openAdminModal}
            className="w-full px-3.5 py-2 rounded-xl bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-400/35 text-cyan-200 text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {getIcon('ShieldCheck', { size: 14 })}
            <span>Admin &amp; Theme Toggle</span>
          </button>
        )}

        {user ? (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.07]">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-white truncate">
                {profile?.full_name || user.email}
              </p>
              <p className="text-[10px] font-mono text-cyan-400">
                {isAdmin ? 'Admin' : 'Demo User'}
              </p>
            </div>
            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 cursor-pointer"
            >
              {getIcon('LogOut', { size: 14 })}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-mono font-semibold text-slate-200 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {getIcon('LogIn', { size: 14 })}
            <span>Sign In / Demo Access</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#06090F] text-slate-100 font-sans selection:bg-cyan-400/30">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-[#0A0F18]/95 backdrop-blur-md border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <img
            src={personalInfo.photo}
            alt={personalInfo.name}
            className="w-8 h-8 rounded-full object-cover border border-cyan-400/50"
          />
          <span className="font-display font-bold text-sm text-white">
            PK<span className="text-cyan-400">.ai</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={openAdminModal}
              className="px-2.5 py-1.5 rounded-lg bg-cyan-400/15 border border-cyan-400/30 text-cyan-300 text-[11px] font-mono font-bold cursor-pointer"
            >
              Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-200 cursor-pointer"
          >
            {getIcon(mobileMenuOpen ? 'X' : 'Menu', { size: 18 })}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            className="lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-[#0A0F18] border-r border-white/10 overflow-y-auto"
          >
            {renderSidebarContent()}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Shell */}
      <div className="max-w-[1440px] mx-auto flex">
        {/* Left Fixed Sidebar */}
        <aside className="hidden lg:block w-[270px] shrink-0 sticky top-0 h-screen bg-[#0A0F18]/90 border-r border-white/[0.07] overflow-y-auto">
          {renderSidebarContent()}
        </aside>

        {/* Main Right Canvas */}
        <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-12">
          {/* 1. HERO CARD */}
          <section
            id="agency-home"
            className="rounded-3xl bg-[#0D131F] border border-white/[0.08] overflow-hidden grid grid-cols-1 md:grid-cols-12"
          >
            <div className="md:col-span-5 relative min-h-[260px] bg-gradient-to-br from-slate-900 to-[#080D16] overflow-hidden">
              <img
                src={personalInfo.photo}
                alt={personalInfo.name}
                className="w-full h-full object-cover object-center opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D131F] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0D131F]" />
            </div>

            <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <span className="text-xs font-mono text-slate-400 mb-2">
                Hey There, I&apos;m
              </span>
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.02]">
                {personalInfo.name}
              </h1>
              <p className="text-xs sm:text-sm font-mono text-slate-400 mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>{personalInfo.profession}</span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Based in Bangladesh</span>
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={() => scrollToSection('agency-contact')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-[#06090F] font-bold text-xs transition-colors cursor-pointer"
                >
                  <span>Hire Me Now</span>
                  <span className="w-5 h-5 rounded-full bg-[#06090F]/15 flex items-center justify-center">
                    {getIcon('ArrowUpRight', { size: 13 })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('agency-works')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <span>Explore Live AI Demos</span>
                </button>
              </div>
            </div>
          </section>

          {/* 2. SEEN ACROSS STRIP */}
          <div className="rounded-2xl bg-[#0D131F] border border-white/[0.07] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-mono text-slate-500">Seen Across :</span>
            <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-display font-semibold text-slate-400">
              <span>n8n Cloud</span>
              <span>OpenAI</span>
              <span>Google Gemini</span>
              <span>Supabase</span>
              <span>Vercel</span>
              <span>WhatsApp API</span>
            </div>
          </div>

          {/* 3. BIOGRAPHY + STATS */}
          <section id="agency-about" className="space-y-6">
            <div className="rounded-3xl bg-[#0D131F] border border-white/[0.07] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Biography
                </span>
              </div>
              <div className="lg:col-span-9">
                <p className="font-display font-semibold text-xl sm:text-2xl lg:text-3xl text-white leading-snug">
                  {personalInfo.aboutStory.lead}
                </p>
                <p className="text-sm text-slate-400 mt-4 leading-relaxed">
                  {personalInfo.shortBio}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((st) => (
                <div
                  key={st.label}
                  className="rounded-2xl bg-[#0D131F] border border-white/[0.07] p-5"
                >
                  <div className="font-display font-bold text-3xl sm:text-4xl text-white">
                    {st.value}
                    <span className="text-cyan-400">{st.suffix}</span>
                  </div>
                  <div className="text-xs font-mono text-slate-400 mt-2">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. MY TECHNICAL SKILLS */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Work Tools
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                My Technical Skills
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TECHNICAL_SKILLS.map((skill) => (
                <div
                  key={skill.name}
                  className="rounded-2xl bg-[#0D131F] border border-white/[0.07] p-5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-cyan-400/10 border border-cyan-400/25 text-cyan-300 flex items-center justify-center">
                      {getIcon(skill.icon, { size: 20 })}
                    </div>
                    <span className="font-display font-bold text-lg text-white">
                      {skill.name}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-cyan-300">
                    {skill.level}%
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 5. MY CORE SERVICES */}
          <section id="agency-services" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Our Services
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                My Core Services
              </h2>
            </div>

            <div className="space-y-3">
              {services.slice(0, 4).map((srv, idx) => (
                <div
                  key={srv.id}
                  className="rounded-2xl bg-[#0D131F] border border-white/[0.07] hover:border-cyan-400/35 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono text-slate-500">
                      [00{idx + 1}]
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-cyan-400/10 border border-cyan-400/25 text-cyan-300 flex items-center justify-center shrink-0">
                      {getIcon(srv.icon, { size: 18 })}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">
                        {srv.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5 max-w-md">
                        {srv.shortDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 justify-between md:justify-end">
                    <div className="flex flex-wrap gap-1.5">
                      {srv.technologies.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[10px] font-mono text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setScopeFormOpen(true)}
                      aria-label={`Inquire about ${srv.title}`}
                      className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-cyan-400 text-slate-200 hover:text-[#06090F] border border-white/10 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      {getIcon('ArrowUpRight', { size: 15 })}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. MY CREATIVE TOOLKIT */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Dev Tools
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                My Creative Toolkit
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {CREATIVE_TOOLKIT.map((tool) => (
                <div
                  key={tool.name}
                  className="rounded-2xl bg-[#0D131F] border border-white/[0.07] p-5 flex flex-col items-center text-center"
                >
                  <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-cyan-400/25 flex items-center justify-center text-cyan-300 mb-3">
                    {getIcon(tool.icon, { size: 22 })}
                  </div>
                  <span className="text-sm font-mono font-bold text-white">
                    {tool.pct}%
                  </span>
                  <span className="text-xs text-slate-400 mt-0.5">{tool.name}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 7. MY WORKFLOW PROCESS */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Working Process
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                My Workflow Process
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {processSteps.map((step, i) => (
                <div
                  key={step.number}
                  className="rounded-2xl bg-[#0D131F] border border-white/[0.08] p-5 flex flex-col justify-between min-h-[190px] hover:border-cyan-400/35 transition-colors"
                >
                  <div>
                    <h3 className="font-display font-bold text-base text-white">
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed line-clamp-4">
                      {step.description}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-cyan-400 mt-4">
                    [00{i + 1}]
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 8. MY WORK SHOWCASE (INTERACTIVE DEMOS) */}
          <section id="agency-works" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Featured Work
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                My Work Showcase
              </h2>
            </div>

            <div className="rounded-3xl bg-[#0D131F] border border-white/[0.08] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/25 text-[11px] font-mono text-cyan-300">
                  {currentWork.category}
                </span>
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                  {currentWork.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {currentWork.shortDescription}
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/[0.07]">
                  {currentWork.metrics.slice(0, 2).map((m) => (
                    <div key={m.label}>
                      <div className="text-[11px] font-mono text-slate-500">
                        {m.label}
                      </div>
                      <div className="text-sm font-bold text-white">{m.value}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleLaunchProject(currentWork)}
                    className="px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-[#06090F] font-bold text-xs cursor-pointer transition-colors"
                  >
                    Launch Interactive Demo
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous project"
                      onClick={() =>
                        setWorkIndex((i) =>
                          (i - 1 + featuredWorks.length) % featuredWorks.length
                        )
                      }
                      className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-cyan-400/20 border border-white/10 text-cyan-300 flex items-center justify-center cursor-pointer"
                    >
                      {getIcon('ChevronRight', { size: 16, className: 'rotate-180' })}
                    </button>
                    <button
                      type="button"
                      aria-label="Next project"
                      onClick={() =>
                        setWorkIndex((i) => (i + 1) % featuredWorks.length)
                      }
                      className="w-9 h-9 rounded-full bg-cyan-400 text-[#06090F] flex items-center justify-center cursor-pointer"
                    >
                      {getIcon('ChevronRight', { size: 16 })}
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900 aspect-[4/3]">
                  <img
                    src={currentWork.image}
                    alt={currentWork.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Quick Live Demo Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {projects
                .filter((p) => p.demoAvailable)
                .slice(0, 4)
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleLaunchProject(p)}
                    className="text-left p-4 rounded-2xl bg-[#0D131F] hover:bg-[#11192A] border border-white/[0.07] hover:border-cyan-400/35 transition-colors cursor-pointer"
                  >
                    <div className="text-[10px] font-mono text-cyan-400 uppercase">
                      {p.demoBadge || 'Live Demo'}
                    </div>
                    <div className="text-sm font-display font-bold text-white mt-1 line-clamp-1">
                      {p.title}
                    </div>
                  </button>
                ))}
            </div>
          </section>

          {/* 9. FLEXIBLE PRICING PLAN */}
          <section id="agency-pricing" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Smart Pricing
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Our Flexible Pricing Plan
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Starter */}
              <div className="rounded-3xl bg-[#0D131F] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-xl text-white">
                    Starter Automation
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Best for small startups &amp; single-channel bots.
                  </p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-display font-extrabold text-4xl text-white">
                      $119
                    </span>
                    <span className="text-xs font-mono text-slate-400">/mo</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('agency-contact')}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-bold text-white cursor-pointer"
                  >
                    <span>Send Message</span>
                    {getIcon('ArrowUpRight', { size: 14 })}
                  </button>
                  <ul className="mt-6 space-y-2.5 text-xs text-slate-300 border-t border-white/[0.07] pt-5">
                    <li>• 1 Production n8n AI Workflow</li>
                    <li>• Google Sheets / Webhook Sync</li>
                    <li>• Bengali + English Prompt Guardrails</li>
                    <li>• Email &amp; Chat Support</li>
                  </ul>
                </div>
              </div>

              {/* Growth (Most Popular) */}
              <div className="relative rounded-3xl bg-[#0D131F] border border-cyan-400/40 p-6 sm:p-8 flex flex-col justify-between shadow-lg shadow-cyan-500/10">
                <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-cyan-400 text-[#06090F] text-[10px] font-mono font-extrabold uppercase">
                  Most Popular
                </span>
                <div>
                  <h3 className="font-display font-bold text-xl text-white">
                    Growth AI Suite
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Best for scaling businesses &amp; omnichannel sales.
                  </p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-display font-extrabold text-4xl text-white">
                      $450
                    </span>
                    <span className="text-xs font-mono text-slate-400">/mo</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('agency-contact')}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-[#06090F] text-xs font-bold cursor-pointer"
                  >
                    <span>Send Message</span>
                    {getIcon('ArrowUpRight', { size: 14 })}
                  </button>
                  <ul className="mt-6 space-y-2.5 text-xs text-slate-200 border-t border-white/[0.07] pt-5">
                    <li>• WhatsApp + Messenger + Web AI Agents</li>
                    <li>• Supabase Database &amp; Auth Dashboard</li>
                    <li>• Real-Time Telemetry &amp; Error Alerts</li>
                    <li>• Priority 24/7 Automation Support</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0D131F] border border-white/[0.08] p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="font-display font-bold text-lg text-white">
                  Custom Project
                </h4>
                <p className="text-xs text-slate-400">
                  Clear scope, fixed timeline, no surprises.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScopeFormOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-[#06090F] font-bold text-xs cursor-pointer"
              >
                <span>Open Scope Form</span>
                {getIcon('ArrowUpRight', { size: 14 })}
              </button>
            </div>
          </section>

          {/* 10. EXPERIENCE & EDUCATION */}
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Resume
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                My Experience &amp; Education
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {experiences.slice(0, 3).map((exp) => (
                <div
                  key={`${exp.role}-${exp.period}`}
                  className="rounded-2xl bg-[#0D131F] border border-white/[0.07] p-5"
                >
                  <span className="inline-block px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[10px] font-mono text-cyan-300">
                    {exp.period}
                  </span>
                  <h3 className="font-display font-bold text-base text-white mt-3">
                    {exp.role}
                  </h3>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    {exp.company}
                  </p>
                  <p className="text-xs text-slate-400 mt-2.5 leading-relaxed line-clamp-3">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {education.map((edu) => (
                <div
                  key={edu.degree}
                  className="rounded-2xl bg-[#0D131F] border border-white/[0.07] p-5"
                >
                  <span className="inline-block px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[10px] font-mono text-slate-400">
                    {edu.period}
                  </span>
                  <h3 className="font-display font-bold text-base text-white mt-3">
                    {edu.degree}
                  </h3>
                  <p className="text-xs text-cyan-300 mt-1">{edu.institution}</p>
                  <p className="text-xs text-slate-400 mt-2">{edu.details}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 11. FAQs */}
          <section id="agency-faqs" className="space-y-5">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Question &amp; Answer
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-2">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3 max-w-4xl mx-auto">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl bg-[#0D131F] border border-white/[0.08] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-display font-bold text-white cursor-pointer"
                    >
                      <span>{item.q}</span>
                      {getIcon('ChevronDown', {
                        size: 16,
                        className: `text-cyan-400 transition-transform ${isOpen ? 'rotate-180' : ''}`,
                      })}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs text-slate-400 leading-relaxed border-t border-white/[0.06] pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 12. CUSTOMER REVIEWS */}
          <section id="agency-testimonials" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Testimonials
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Our Customer Reviews
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {testimonials.map((t) => (
                <div
                  key={t.clientName}
                  className="rounded-2xl bg-[#0D131F] border border-white/[0.07] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-serif text-slate-600">&ldquo;</span>
                      <div className="flex gap-0.5 text-cyan-400">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <span key={idx}>{getIcon('Star', { size: 12 })}</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center gap-3 mt-5 pt-4 border-t border-white/[0.07]">
                    <img
                      src={t.avatar}
                      alt={t.clientName}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-xs font-bold text-white">
                        {t.clientName}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {t.clientRole}, {t.company}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 13. CONTACT / TRANSMIT MESSAGE */}
          <section
            id="agency-contact"
            className="rounded-3xl bg-[#0D131F] border border-white/[0.08] p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Contact
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  Let&apos;s Automate Your Business
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Share your workflow bottleneck or AI project idea. Direct email &amp; n8n dispatch to {personalInfo.email}.
                </p>
                <div className="space-y-2 text-xs font-mono text-slate-300 pt-2">
                  <div className="flex items-center gap-2">
                    {getIcon('Mail', { size: 14, className: 'text-cyan-400' })}
                    <span>{personalInfo.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getIcon('MapPin', { size: 14, className: 'text-cyan-400' })}
                    <span>{personalInfo.location}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleContactSubmit} className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={contactForm.name}
                    onChange={(e) =>
                      setContactForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="px-4 py-3 rounded-xl bg-[#06090F] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm((f) => ({ ...f, email: e.target.value }))
                    }
                    className="px-4 py-3 rounded-xl bg-[#06090F] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Subject / Automation Goal"
                  value={contactForm.subject}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, subject: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#06090F] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
                <textarea
                  rows={4}
                  required
                  placeholder="Describe your business trouble or workflow you want automated *"
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, message: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#06090F] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
                {contactStatus === 'sent' && (
                  <p className="text-xs font-mono text-emerald-400">
                    Message transmitted successfully! Check your inbox soon.
                  </p>
                )}
                {contactStatus === 'error' && (
                  <p className="text-xs font-mono text-rose-400">{contactError}</p>
                )}
                <button
                  type="submit"
                  disabled={contactStatus === 'sending'}
                  className="px-6 py-3 rounded-full bg-cyan-400 hover:bg-cyan-300 text-[#06090F] font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  {contactStatus === 'sending' ? 'Transmitting...' : 'Transmit Message'}
                </button>
              </form>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="pt-6 pb-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-500">
            <span>
              &copy; {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
            </span>
            <div className="flex items-center gap-4">
              <a href="/privacy.html" className="hover:text-cyan-300 transition-colors">
                Privacy Policy
              </a>
              <a href="/service.html" className="hover:text-cyan-300 transition-colors">
                Terms of Service
              </a>
            </div>
          </footer>
        </main>
      </div>

      {/* Interactive Modals */}
      <ScopeFormModal isOpen={scopeFormOpen} onClose={() => setScopeFormOpen(false)} />
      <StockAnalyzerModal isOpen={stockModalOpen} onClose={() => setStockModalOpen(false)} />
      <CidIncidentModal isOpen={cidModalOpen} onClose={() => setCidModalOpen(false)} />
    </div>
  );
};
