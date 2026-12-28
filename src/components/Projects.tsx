import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  projects,
  type ProjectItem,
  type ProjectCategory,
  type ProjectComplexity,
} from '../data';
import { getIcon } from '../utils/icons';
import { useAuth } from '../contexts/AuthContext';
import { trackTelemetry } from '../lib/telemetry';
import { ScopeFormModal } from './ScopeFormModal';
import { StockAnalyzerModal } from './StockAnalyzerModal';
import { CidIncidentModal } from './CidIncidentModal';
import { RagDemoModal } from './RagDemoModal';
import { LeadGenModal } from './LeadGenModal';

const DEFAULT_VISIBLE_PROJECTS = 9;

const COMPLEXITY_BADGE_STYLES: Record<
  ProjectComplexity,
  { badge: string; dot: string }
> = {
  Starter: {
    badge:
      'text-emerald-800 bg-emerald-100/90 border-emerald-600/30 dark:text-emerald-300 dark:bg-emerald-950/75 dark:border-emerald-400/30',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  Standard: {
    badge:
      'text-sky-800 bg-sky-100/90 border-sky-600/30 dark:text-sky-300 dark:bg-blue-950/75 dark:border-sky-400/30',
    dot: 'bg-sky-600 dark:bg-sky-400',
  },
  Advanced: {
    badge:
      'text-indigo-800 bg-indigo-100/90 border-indigo-600/30 dark:text-purple-300 dark:bg-purple-950/75 dark:border-purple-400/30',
    dot: 'bg-indigo-600 dark:bg-purple-400',
  },
};

const ComplexityBadge: React.FC<{
  complexity: ProjectComplexity;
  size?: 'sm' | 'md';
}> = ({ complexity, size = 'sm' }) => {
  const styles = COMPLEXITY_BADGE_STYLES[complexity];
  if (!styles) return null;

  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-xs font-bold gap-1.5'
      : 'px-2.5 py-0.5 text-[11px] font-semibold gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full font-mono border backdrop-blur-md ${sizeClasses} ${styles.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
      <span>{complexity}</span>
    </span>
  );
};

// 3D Tilt Card wrapper for Project Card
const ProjectCard: React.FC<{
  project: ProjectItem;
  onOpenModal: (project: ProjectItem) => void;
  onOpenDemo: (project: ProjectItem) => void;
}> = ({ project, onOpenModal, onOpenDemo }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = (y - centerY) / 20;
    const tiltY = (centerX - x) / 20;
    setTilt({ x: tiltX, y: tiltY });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onOpenModal(project)}
      data-cursor="view"
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.15s ease-out',
      }}
      className="rounded-3xl overflow-hidden bg-white/85 dark:bg-slate-900/70 backdrop-blur-md border border-emerald-900/10 dark:border-white/5 hover:border-emerald-600/45 dark:hover:border-emerald-400/40 cursor-pointer group flex flex-col justify-between shadow-sm hover:shadow-xl hover:shadow-emerald-900/10 dark:hover:shadow-glow-neon transition-all duration-500"
    >
      {/* Project Image & Overlay */}
      <div className="relative h-56 sm:h-64 overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2419]/80 via-[#0F2419]/25 to-transparent dark:from-[#050510] dark:via-[#050510]/40 dark:to-transparent" />

        {/* Category Pill */}
        <div className="absolute top-4 left-4 z-10">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold text-[#0F2419] dark:text-white bg-white/90 dark:bg-slate-900/80 backdrop-blur-md border border-emerald-900/10 dark:border-white/10">
            {project.category}
          </span>
        </div>

        {/* Live Demo / Featured Badge */}
        {project.demoAvailable ? (
          <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold text-emerald-300 bg-emerald-950/90 backdrop-blur-md border border-emerald-400/40 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>{project.demoBadge || 'Live Demo'}</span>
          </div>
        ) : (
          project.featured && (
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold text-emerald-800 dark:text-emerald-300 bg-white/90 dark:bg-emerald-950/80 backdrop-blur-md border border-emerald-600/30 dark:border-emerald-400/30">
              {getIcon('Sparkles', { size: 12 })}
              <span>Featured</span>
            </div>
          )
        )}
      </div>

      {/* Content */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
        <div>
          {project.complexity && (
            <div className="mb-2.5">
              <ComplexityBadge complexity={project.complexity} size="sm" />
            </div>
          )}
          <h3 className="font-display font-bold text-xl sm:text-2xl text-[#0F2419] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors mb-2">
            {project.title}
          </h3>
          <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 mb-3">{project.subtitle}</p>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm line-clamp-2 leading-relaxed mb-6">
            {project.shortDescription}
          </p>
        </div>

        <div>
          {/* Key Metrics Badges */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            {project.metrics.slice(0, 2).map((m, idx) => (
              <div
                key={idx}
                className="p-2 rounded-xl bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/5 flex flex-col text-left"
              >
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-mono">{m.label}</span>
                <span className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-300 truncate">{m.value}</span>
              </div>
            ))}
          </div>

          {/* Interactive Live Demo CTA if available */}
          {project.demoAvailable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDemo(project);
              }}
              className="w-full mb-4 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/20 hover:opacity-95 transition-opacity cursor-pointer"
            >
              {getIcon('Bot', { size: 15 })}
              <span>
                {project.id === 'facebook-sales-agent'
                  ? 'Test Sales Bot (20 Free SMS)'
                  : project.id === 'whatsapp-business-engine'
                  ? 'Test WhatsApp Bot (20 Free SMS)'
                  : project.id === 'application-confirmation-email'
                  ? 'Open Live Scope Form'
                  : project.id === 'stock-market-vision-agent'
                  ? 'Launch Stock Analyzer'
                  : project.id === 'cid-incident-reporting'
                  ? 'Open CID Incident Form'
                  : 'Test Live Chatbot (5 Free SMS)'}
              </span>
              {getIcon('ArrowRight', { size: 14 })}
            </button>
          )}

          {/* Live Public Form / External Endpoint CTA */}
          {!project.demoAvailable && project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="w-full mb-4 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/20 hover:opacity-95 transition-opacity cursor-pointer"
            >
              {getIcon('ExternalLink', { size: 14 })}
              <span>Open Live Scope Form</span>
              {getIcon('ArrowRight', { size: 14 })}
            </a>
          )}

          {/* Tools & Arrow Button */}
          <div className="pt-4 border-t border-emerald-900/10 dark:border-white/5 flex items-center justify-between">
            <div className="flex flex-wrap gap-1.5 max-w-[75%]">
              {project.tools.slice(0, 2).map((tool, tIdx) => (
                <span
                  key={tIdx}
                  className="px-2 py-0.5 rounded text-[10px] font-mono text-slate-700 dark:text-slate-300 bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/5"
                >
                  {tool}
                </span>
              ))}
              {project.tools.length > 2 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  +{project.tools.length - 2}
                </span>
              )}
            </div>

            {/* Rotating Arrow Button */}
            <div className="w-10 h-10 rounded-full bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 dark:group-hover:bg-emerald-400 dark:group-hover:text-slate-950 dark:group-hover:border-emerald-300 transition-all duration-300">
              {getIcon('ArrowUpRight', {
                size: 18,
                className: 'group-hover:rotate-45 transition-transform duration-300',
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const Projects: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [showAllProjects, setShowAllProjects] = useState<boolean>(false);
  const [activeModalProject, setActiveModalProject] = useState<ProjectItem | null>(null);
  const [scopeFormOpen, setScopeFormOpen] = useState<boolean>(false);
  const [stockModalOpen, setStockModalOpen] = useState<boolean>(false);
  const [cidModalOpen, setCidModalOpen] = useState<boolean>(false);
  const [ragModalOpen, setRagModalOpen] = useState<boolean>(false);
  const [leadGenModalOpen, setLeadGenModalOpen] = useState<boolean>(false);
  const { user, openAuthModal, openDemoModal } = useAuth();

  const handleOpenDemo = (project: ProjectItem) => {
    if (project.id === 'application-confirmation-email') {
      setScopeFormOpen(true);
    } else if (project.id === 'stock-market-vision-agent') {
      setStockModalOpen(true);
    } else if (project.id === 'cid-incident-reporting') {
      setCidModalOpen(true);
    } else if (project.id === 'ecommerce-rag-fallback') {
      setRagModalOpen(true);
    } else if (project.id === 'multi-platform-leads') {
      setLeadGenModalOpen(true);
    } else {
      openDemoModal(project);
    }
  };

  const handleOpenProjectModal = (project: ProjectItem) => {
    setActiveModalProject(project);
    trackTelemetry({
      eventType: 'project_open',
      target: project.id,
      meta: { category: project.category },
    });
  };

  useEffect(() => {
    if (!activeModalProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalProject(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalProject]);

  const categories: Array<'All' | ProjectCategory> = [
    'All',
    'Basic Automation',
    'AI Agents',
    'Messaging & Social',
    'SaaS & Web',
    'Workflow Automation',
  ];

  const categoryCounts = useMemo(() => {
    const counts: Record<'All' | ProjectCategory, number> = {
      All: projects.length,
      'Basic Automation': 0,
      'AI Agents': 0,
      'Messaging & Social': 0,
      'SaaS & Web': 0,
      'Workflow Automation': 0,
    };

    for (const project of projects) {
      if (project.category in counts) {
        counts[project.category] += 1;
      }
    }

    return counts;
  }, []);

  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const isExpandableAll =
    selectedCategory === 'All' && filteredProjects.length > DEFAULT_VISIBLE_PROJECTS;

  const visibleProjects =
    isExpandableAll && !showAllProjects
      ? filteredProjects.slice(0, DEFAULT_VISIBLE_PROJECTS)
      : filteredProjects;

  const handleCategorySelect = (category: 'All' | ProjectCategory) => {
    if (category !== selectedCategory) {
      setSelectedCategory(category);
      setShowAllProjects(false);
    }
  };

  const featuredProjects = projects.filter((p) => p.featured);
  const liveDemoProjects = projects.filter((p) => p.demoAvailable);

  return (
    <section id="projects" className="py-24 px-4 sm:px-6 lg:px-12 relative max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="mb-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-700 dark:text-emerald-400 uppercase mb-3"
        >
          <span className="w-6 h-[1px] bg-emerald-600 dark:bg-emerald-500" />
          <span>01 — PORTFOLIO &amp; WORKFLOWS</span>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl text-[#0F2419] dark:text-white tracking-tight"
        >
          Production-Grade <span className="text-gradient">AI Automations</span>
        </motion.h2>
        <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3 max-w-2xl">
          Showcasing {projects.length} production-ready n8n workflows, starter automations, and AI agent pipelines. Click any card to explore full workflow blueprints or test live AI demos.
        </p>
      </div>

      {/* Live Demo Trial Highlight Banner */}
      {liveDemoProjects.length > 0 && (
        <div className="mb-14 p-5 sm:p-6 rounded-3xl border border-emerald-600/25 dark:border-emerald-500/30 bg-gradient-to-r from-emerald-50 via-white to-teal-50/80 dark:from-emerald-950/35 dark:via-slate-950/80 dark:to-emerald-950/25 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 dark:bg-emerald-500/15 border border-emerald-600/25 dark:border-emerald-400/35 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              {getIcon('Bot', { size: 22 })}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                  LIVE INTERACTIVE SANDBOXES
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border border-emerald-600/25 dark:border-emerald-400/30">
                  Doctor AI (5 SMS) • Facebook Sales (20 SMS) • WhatsApp Sales (20 SMS)
                </span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#0F2419] dark:text-white mt-0.5">
                Test Live n8n AI Agents with Real Google Sheets
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {user
                  ? 'আপনার একাউন্ট লগইন করা আছে — এখনই Doctor AI, Facebook Sales বা WhatsApp Sales + Live Spreadsheet ডেমো টেস্ট করুন।'
                  : 'Gmail OAuth বা সিম্পল একাউন্ট দিয়ে লগইন করে Doctor AI (5 SMS), Facebook Sales (20 SMS) এবং WhatsApp Sales (20 SMS) টেস্ট করুন।'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            {!user && (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-2.5 rounded-xl bg-white/90 dark:bg-white/5 border border-emerald-900/15 dark:border-white/15 text-xs font-mono font-bold text-[#0F2419] dark:text-slate-200 hover:border-emerald-600/40 dark:hover:text-white cursor-pointer transition-colors"
              >
                Login / Sign Up
              </button>
            )}
            {liveDemoProjects.map((demoProj) => (
              <button
                key={demoProj.id}
                type="button"
                onClick={() => handleOpenDemo(demoProj)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white font-mono text-xs font-bold shadow-lg shadow-emerald-700/20 flex items-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
              >
                {getIcon(
                  demoProj.id === 'facebook-sales-agent'
                    ? 'MessageCircle'
                    : demoProj.id === 'whatsapp-business-engine'
                    ? 'MessageSquare'
                    : demoProj.id === 'application-confirmation-email'
                    ? 'Mail'
                    : demoProj.id === 'stock-market-vision-agent'
                    ? 'TrendingUp'
                    : demoProj.id === 'cid-incident-reporting'
                    ? 'ShieldAlert'
                    : 'Stethoscope',
                  { size: 15 }
                )}
                <span>
                  {demoProj.id === 'facebook-sales-agent'
                    ? 'Facebook Sales (20 SMS)'
                    : demoProj.id === 'whatsapp-business-engine'
                    ? 'WhatsApp Sales (20 SMS)'
                    : demoProj.id === 'application-confirmation-email'
                    ? 'Open Live Scope Form'
                    : demoProj.id === 'stock-market-vision-agent'
                    ? 'Stock Analyzer'
                    : demoProj.id === 'cid-incident-reporting'
                    ? 'CID Dispatch Form'
                    : 'Doctor AI (5 SMS)'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Featured Showcase Horizontal Rail */}
      <div className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300 uppercase tracking-widest">
              FEATURED BLUEPRINT SHOWCASE
            </span>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 hidden sm:inline">
            Scroll horizontally to inspect
          </span>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-6 pt-2 scrollbar-none snap-x snap-mandatory">
          {featuredProjects.map((proj) => (
            <div
              key={proj.id}
              onClick={() => handleOpenProjectModal(proj)}
              className="w-[300px] sm:w-[380px] shrink-0 snap-start rounded-3xl p-5 bg-white/85 dark:bg-slate-900/70 backdrop-blur-md border border-emerald-900/10 dark:border-emerald-500/20 hover:border-emerald-600/45 dark:hover:border-emerald-400/50 cursor-pointer group transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-emerald-900/10 dark:hover:shadow-glow-neon"
            >
              <div className="relative h-44 rounded-2xl overflow-hidden mb-4">
                <img
                  src={proj.image}
                  alt={proj.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2419]/80 via-transparent to-transparent dark:from-slate-950 dark:via-transparent" />
                <span className="absolute bottom-3 left-3 text-[11px] font-mono px-2.5 py-1 rounded-md bg-white/90 dark:bg-slate-900/90 text-emerald-800 dark:text-emerald-300 border border-emerald-600/25 dark:border-emerald-400/30">
                  {proj.category}
                </span>
                {proj.demoAvailable && (
                  <span className="absolute top-3 right-3 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/90 text-emerald-300 border border-emerald-400/40">
                    LIVE DEMO
                  </span>
                )}
              </div>
              <h4 className="font-display font-bold text-lg text-[#0F2419] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors line-clamp-1 mb-1">
                {proj.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-3">
                {proj.shortDescription}
              </p>
              <div className="flex items-center justify-between text-xs font-mono text-emerald-700 dark:text-emerald-400 pt-2 border-t border-emerald-900/10 dark:border-white/5">
                <span>{proj.demoAvailable ? 'Test Live / Inspect' : 'Inspect Pipeline'}</span>
                {getIcon('ChevronRight', { size: 14 })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs with Layout Animation */}
      <div className="flex flex-wrap items-center gap-2 mb-10">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleCategorySelect(cat)}
              className={`relative px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-mono transition-colors cursor-pointer ${
                isSelected
                  ? 'text-white font-bold'
                  : 'text-slate-600 hover:text-[#0F2419] bg-white/75 hover:bg-white border border-emerald-900/10 dark:bg-white/5 dark:border-white/5 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="activeCategoryPill"
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 shadow-lg shadow-emerald-700/25"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <span>{cat}</span>
                <span className={isSelected ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'}>
                  ({categoryCounts[cat]})
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Projects Grid */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        <AnimatePresence>
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpenModal={handleOpenProjectModal}
              onOpenDemo={handleOpenDemo}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Show All / Show Fewer Toggle */}
      {isExpandableAll && (
        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Showing {visibleProjects.length} of {filteredProjects.length} automations
          </p>
          <button
            type="button"
            aria-expanded={showAllProjects}
            onClick={() => setShowAllProjects((prev) => !prev)}
            className="group px-6 py-3 rounded-full bg-white/90 dark:bg-slate-900/70 border border-emerald-600/30 hover:border-emerald-600/60 dark:border-emerald-500/30 dark:hover:border-emerald-400/50 text-xs sm:text-sm font-mono font-bold text-[#0F2419] dark:text-slate-200 dark:hover:text-white flex items-center gap-2.5 shadow-lg shadow-emerald-900/5 hover:shadow-emerald-900/15 dark:hover:shadow-glow-neon transition-all duration-300 cursor-pointer"
          >
            <span>{showAllProjects ? 'Show Fewer' : 'Show All Projects'}</span>
            {getIcon('ChevronDown', {
              size: 16,
              className: `text-emerald-700 dark:text-emerald-300 transition-transform duration-300 ${
                showAllProjects ? 'rotate-180' : 'group-hover:translate-y-0.5'
              }`,
            })}
          </button>
        </div>
      )}

      {/* Project Details Modal */}
      <AnimatePresence>
        {activeModalProject && (
          <div
            data-lenis-prevent
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-y-auto"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModalProject(null)}
              className="fixed inset-0 bg-[#0F2419]/50 dark:bg-slate-950/85 backdrop-blur-xl"
            />

            {/* Modal Box */}
            <motion.div
              data-lenis-prevent
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white/95 dark:bg-slate-950/95 border border-emerald-600/25 dark:border-emerald-500/30 p-6 sm:p-10 z-10 shadow-2xl"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setActiveModalProject(null)}
                className="absolute top-6 right-6 p-2.5 rounded-full bg-emerald-950/5 hover:bg-emerald-950/10 dark:bg-white/10 dark:hover:bg-white/20 text-[#0F2419] dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                {getIcon('X', { size: 20 })}
              </button>

              {/* Modal Header */}
              <div className="mb-6 pr-12">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-600/25 dark:text-emerald-300 dark:bg-emerald-950/80 dark:border-emerald-400/30">
                    {activeModalProject.category}
                  </span>
                  {activeModalProject.complexity && (
                    <ComplexityBadge complexity={activeModalProject.complexity} size="md" />
                  )}
                  {activeModalProject.demoAvailable && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-600/30 dark:text-emerald-300 dark:bg-emerald-950/80 dark:border-emerald-400/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-ping" />
                      {activeModalProject.demoBadge || 'Live Demo'}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-extrabold text-2xl sm:text-4xl text-[#0F2419] dark:text-white mb-1">
                  {activeModalProject.title}
                </h3>
                <p className="text-sm font-mono text-emerald-700 dark:text-emerald-400">{activeModalProject.subtitle}</p>
              </div>

              {/* Modal Image */}
              <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden mb-8 border border-emerald-900/10 dark:border-white/10">
                <img
                  src={activeModalProject.image}
                  alt={activeModalProject.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                {activeModalProject.metrics.map((m, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10">
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase block mb-1">
                      {m.label}
                    </span>
                    <span className="font-mono text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-300">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Detailed Description */}
              <div className="mb-8">
                <h4 className="font-display font-bold text-lg text-[#0F2419] dark:text-white mb-2">
                  System Architecture &amp; Overview
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                  {activeModalProject.fullDescription}
                </p>
              </div>

              {/* Workflow Logic Execution String */}
              <div className="p-4 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-600/20 dark:border-emerald-500/20 mb-8">
                <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 uppercase block mb-1">
                  Execution Flow Pipeline:
                </span>
                <code className="text-xs font-mono text-[#0F2419] dark:text-slate-200 block break-words">
                  {activeModalProject.workflowDetails}
                </code>
              </div>

              {/* Highlights */}
              <div className="mb-8">
                <h4 className="font-display font-bold text-lg text-[#0F2419] dark:text-white mb-3">
                  Core Engineering Capabilities
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeModalProject.highlights.map((h, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                      <span className="text-emerald-600 dark:text-emerald-400 mt-0.5">{getIcon('Check', { size: 14 })}</span>
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tools Used */}
              <div className="mb-8">
                <h4 className="font-display font-bold text-sm text-slate-500 dark:text-slate-400 uppercase font-mono mb-3">
                  Technologies &amp; Nodes
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeModalProject.tools.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg text-xs font-mono bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 text-[#0F2419] dark:text-slate-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-6 border-t border-emerald-900/10 dark:border-white/10 flex flex-wrap gap-4">
                {activeModalProject.demoAvailable && (
                  <button
                    type="button"
                    onClick={() => {
                      const proj = activeModalProject;
                      setActiveModalProject(null);
                      handleOpenDemo(proj);
                    }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 font-bold text-sm text-white shadow-lg shadow-emerald-700/20 flex items-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    {getIcon(
                      activeModalProject.id === 'application-confirmation-email'
                        ? 'Mail'
                        : activeModalProject.id === 'stock-market-vision-agent'
                        ? 'TrendingUp'
                        : activeModalProject.id === 'cid-incident-reporting'
                        ? 'ShieldAlert'
                        : 'Bot',
                      { size: 16 }
                    )}
                    <span>
                      {activeModalProject.id === 'facebook-sales-agent'
                        ? 'Launch Live Sales Demo (20 Free SMS)'
                        : activeModalProject.id === 'whatsapp-business-engine'
                        ? 'Launch Live WhatsApp Demo (20 Free SMS)'
                        : activeModalProject.id === 'application-confirmation-email'
                        ? 'Open Live Scope Form'
                        : activeModalProject.id === 'stock-market-vision-agent'
                        ? 'Launch Live Stock Analyzer'
                        : activeModalProject.id === 'cid-incident-reporting'
                        ? 'Open Live CID Incident Form'
                        : 'Launch Live AI Demo (5 Free SMS)'}
                    </span>
                  </button>
                )}

                {activeModalProject.liveUrl && (
                  <a
                    href={activeModalProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 font-bold text-sm text-white shadow-lg shadow-emerald-700/20 flex items-center gap-2 hover:opacity-95 transition-opacity"
                  >
                    {getIcon('ExternalLink', { size: 16 })}
                    <span>Open Live Scope Form</span>
                  </a>
                )}

                <a
                  href="#contact"
                  onClick={() => setActiveModalProject(null)}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 font-bold text-sm text-white shadow-lg shadow-emerald-700/20 hover:opacity-95 transition-opacity"
                >
                  Request Similar Automation
                </a>
                <button
                  type="button"
                  onClick={() => setActiveModalProject(null)}
                  className="px-6 py-3 rounded-xl bg-[#F4F7F0] hover:bg-emerald-950/10 dark:bg-white/5 dark:hover:bg-white/15 border border-emerald-900/10 dark:border-white/10 text-[#0F2419] dark:text-slate-300 dark:hover:text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Embedded Scope Form Modal */}
      <ScopeFormModal isOpen={scopeFormOpen} onClose={() => setScopeFormOpen(false)} />

      {/* Live Stock Market Analyzer Modal */}
      <StockAnalyzerModal isOpen={stockModalOpen} onClose={() => setStockModalOpen(false)} />

      {/* Live CID Incident Reporting Modal */}
      <CidIncidentModal isOpen={cidModalOpen} onClose={() => setCidModalOpen(false)} />

      {/* Live RAG Agent & Fixed FAQ PDF Modal */}
      <RagDemoModal isOpen={ragModalOpen} onClose={() => setRagModalOpen(false)} />

      {/* Live Location-Based Lead Generation Modal */}
      <LeadGenModal isOpen={leadGenModalOpen} onClose={() => setLeadGenModalOpen(false)} />
    </section>
  );
};
