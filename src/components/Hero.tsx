import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { personalInfo } from '../data';
import { getIcon } from '../utils/icons';

interface HeroProps {
  ready?: boolean;
}

export const Hero: React.FC<HeroProps> = ({ ready = true }) => {
  const [roleIndex, setRoleIndex] = useState(0);

  // Rotate roles every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % personalInfo.rotatingRoles.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 sm:px-6 lg:px-12 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Headlines & Actions */}
        <div className="lg:col-span-7 flex flex-col items-start text-left z-10">
          {/* Status Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-panel border border-emerald-600/25 dark:border-emerald-500/30 mb-6"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600 dark:bg-emerald-500" />
            </span>
            <span className="text-xs font-mono tracking-wider text-slate-700 dark:text-slate-300">
              {personalInfo.statusText}
            </span>
          </motion.div>

          {/* Giant Split-Text Headline */}
          <div className="overflow-hidden mb-3">
            <motion.h1
              initial={{ y: 80, opacity: 0 }}
              animate={ready ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.8, ease: [0.215, 0.61, 0.355, 1] }}
              className="font-display font-extrabold tracking-tight leading-[0.95] text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-[#0F2419] dark:text-white"
            >
              PK
              <span className="block text-gradient">Sutradhar</span>
            </motion.h1>
          </div>

          {/* Rotating / Animated Roles */}
          <div className="h-10 sm:h-12 overflow-hidden mb-4 flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={roleIndex}
                initial={{ y: 25, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -25, opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeInOut' }}
                className="flex items-center gap-2 font-mono text-sm sm:text-lg font-medium text-emerald-700 dark:text-emerald-300"
              >
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">&gt;</span>
                <span>{personalInfo.rotatingRoles[roleIndex]}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Hero Tagline & Short Bio */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl md:text-2xl font-display font-semibold text-[#1B3B2B] dark:text-slate-200 mb-3"
          >
            &ldquo;{personalInfo.heroTagline}&rdquo;
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed mb-8"
          >
            {personalInfo.shortBio}
          </motion.p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            {/* Primary Hire Me Button */}
            <a
              href="#contact"
              className="relative group px-7 py-3.5 rounded-full font-bold text-sm text-white overflow-hidden shadow-lg shadow-emerald-600/20 transition-opacity hover:opacity-95"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 dark:from-emerald-600 dark:via-emerald-500 dark:to-teal-500 rounded-full transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-500 blur-lg opacity-45 group-hover:opacity-80 transition-opacity" />
              <span className="relative z-10 flex items-center gap-2">
                <span>Start a Project</span>
                {getIcon('ArrowRight', { size: 16, className: 'transition-transform group-hover:translate-x-1' })}
              </span>
            </a>
          </div>

          {/* Quick Stats Pill Rail */}
          <div className="grid grid-cols-3 gap-4 pt-10 mt-8 border-t border-emerald-900/10 dark:border-white/10 w-full">
            <div>
              <div className="font-display font-extrabold text-2xl text-gradient">
                2+
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">Years Experience</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-gradient">
                5+
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">Projects Completed</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-gradient">
                10+
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">Happy Clients</div>
            </div>
          </div>
        </div>

        {/* Right Column: Profile Image + Lightweight Badges */}
        <div className="lg:col-span-5 relative flex items-center justify-center min-h-[360px] md:min-h-[440px]">
          <div className="relative z-10">
            {/* Subtle Static Aura */}
            <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 blur-xl opacity-30 dark:opacity-50" />

            {/* Gradient Border Frame */}
            <div className="relative w-48 h-48 sm:w-60 sm:h-60 md:w-68 md:h-68 rounded-full p-1.5 bg-gradient-to-tr from-emerald-700 via-emerald-500 to-teal-400 shadow-2xl">
              <div className="w-full h-full rounded-full overflow-hidden bg-[#F7F9F4] dark:bg-slate-900 border-2 border-emerald-600/20 dark:border-slate-950">
                <img
                  src={personalInfo.photo}
                  alt={personalInfo.name}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            </div>

            {/* Static Tech Badges */}
            <div className="absolute -top-4 -left-4 sm:-top-6 sm:-left-6 px-3.5 py-1.5 rounded-full glass-panel-glow flex items-center gap-2 shadow-lg">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span className="font-mono text-xs font-bold text-[#0F2419] dark:text-white">n8n Architect</span>
            </div>

            <div className="absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 px-3.5 py-1.5 rounded-full glass-panel-glow flex items-center gap-2 shadow-lg">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="font-mono text-xs font-bold text-emerald-800 dark:text-emerald-200">Gemini &amp; GPT-4o</span>
            </div>

            <div className="absolute top-1/2 -right-8 sm:-right-10 px-3 py-1 rounded-full glass-panel flex items-center gap-1.5 border border-emerald-500/20 dark:border-white/10 shadow-lg text-[11px] font-mono text-slate-700 dark:text-slate-300">
              {getIcon('MessageSquare', { size: 13, className: 'text-emerald-600 dark:text-emerald-400' })}
              <span>Meta &amp; WA APIs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none select-none z-10">
        <span className="text-[10px] font-mono tracking-[0.25em] text-slate-500 dark:text-slate-400 uppercase">
          SCROLL TO EXPLORE
        </span>
      </div>
    </section>
  );
};
