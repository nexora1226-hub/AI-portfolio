import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { personalInfo } from '../data';
import { Hero3D } from './Hero3D';
import { getIcon } from '../utils/icons';
import { useMagnetic } from '../hooks/useMagnetic';

interface HeroProps {
  ready?: boolean;
}

export const Hero: React.FC<HeroProps> = ({ ready = true }) => {
  const [roleIndex, setRoleIndex] = useState(0);
  const hireBtnRef = useMagnetic(0.35);
  const cvBtnRef = useMagnetic(0.35);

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
      {/* Side Social Icons Rail (Fixed on desktop left) */}
      <div className="hidden xl:flex fixed left-8 bottom-12 z-40 flex-col items-center gap-5">
        <div className="flex flex-col gap-4">
          {personalInfo.socialLinks.map((social) => (
            <motion.a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.name}
              whileHover={{ scale: 1.25, x: 4 }}
              className="p-2.5 rounded-full glass-panel text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:border-emerald-500/40 transition-colors shadow-lg"
            >
              {getIcon(social.icon, { size: 18 })}
            </motion.a>
          ))}
        </div>
        <div className="w-[1px] h-20 bg-gradient-to-b from-emerald-600/60 dark:from-emerald-500/60 to-transparent" />
        <span className="[writing-mode:vertical-rl] font-mono text-[10px] tracking-widest text-slate-500 dark:text-slate-400 uppercase select-none">
          CONNECT
        </span>
      </div>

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

          {/* Magnetic CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap items-center gap-4 w-full sm:w-auto"
          >
            {/* Primary Hire Me Button */}
            <a
              ref={hireBtnRef as any}
              href="#contact"
              className="relative group px-7 py-3.5 rounded-full font-bold text-sm text-white overflow-hidden shadow-glow-primary transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 dark:from-emerald-600 dark:via-emerald-500 dark:to-teal-500 rounded-full transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-500 blur-lg opacity-45 group-hover:opacity-80 transition-opacity" />
              <span className="relative z-10 flex items-center gap-2">
                <span>Start a Project</span>
                {getIcon('ArrowRight', { size: 16, className: 'transition-transform group-hover:translate-x-1' })}
              </span>
            </a>

            {/* Secondary CV Button */}
            <a
              ref={cvBtnRef as any}
              href="#contact"
              className="px-7 py-3.5 rounded-full font-semibold text-sm text-[#0F2419] dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white glass-panel border border-emerald-500/20 dark:border-white/10 hover:border-emerald-600/50 dark:hover:border-emerald-400/50 transition-all duration-300 flex items-center gap-2 group"
            >
              <span>Download CV</span>
              {getIcon('Download', { size: 16, className: 'transition-transform group-hover:-translate-y-0.5' })}
            </a>
          </motion.div>

          {/* Quick Stats Pill Rail */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-10 mt-8 border-t border-emerald-900/10 dark:border-white/10 w-full"
          >
            <div>
              <div className="font-display font-extrabold text-2xl text-gradient">
                10+
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">Years Experience</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-gradient">
                16+
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">Automations Built</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-gradient">
                20+
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">Happy Clients</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-gradient">
                200+
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">Followers</div>
            </div>
          </motion.div>
        </div>

        {/* Right Column: 3D Floating Element + Profile Image + Orbiting Badges */}
        <div className="lg:col-span-5 relative flex items-center justify-center min-h-[420px] md:min-h-[520px]">
          {/* 3D Canvas in Background */}
          <div className="absolute inset-0 z-0 opacity-80">
            <Hero3D />
          </div>

          {/* Center Profile Picture with Glowing Gradient Ring & Floating Animation */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={ready ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative z-10 animate-float-slow"
          >
            {/* Glowing Gradient Outer Aura */}
            <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 blur-xl opacity-40 dark:opacity-75 animate-pulse-glow" />

            {/* Gradient Border Frame */}
            <div className="relative w-48 h-48 sm:w-60 sm:h-60 md:w-68 md:h-68 rounded-full p-1.5 bg-gradient-to-tr from-emerald-700 via-emerald-500 to-teal-400 shadow-2xl">
              <div className="w-full h-full rounded-full overflow-hidden bg-[#F7F9F4] dark:bg-slate-900 border-2 border-emerald-600/20 dark:border-slate-950">
                <img
                  src={personalInfo.photo}
                  alt={personalInfo.name}
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                  onError={(e) => {
                    // Fallback to elegant placeholder if image path changes
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            </div>

            {/* Floating Orbiting Tech Badges */}
            {/* Badge 1: n8n */}
            <motion.div
              animate={{ y: [0, -8, 0], x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
              className="absolute -top-4 -left-4 sm:-top-6 sm:-left-6 px-3.5 py-1.5 rounded-full glass-panel-glow flex items-center gap-2 shadow-lg backdrop-blur-md"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span className="font-mono text-xs font-bold text-[#0F2419] dark:text-white">n8n Architect</span>
            </motion.div>

            {/* Badge 2: Gemini 1.5 & GPT-4o */}
            <motion.div
              animate={{ y: [0, 8, 0], x: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
              className="absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 px-3.5 py-1.5 rounded-full glass-panel-glow flex items-center gap-2 shadow-lg backdrop-blur-md"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-mono text-xs font-bold text-emerald-800 dark:text-emerald-200">Gemini &amp; GPT-4o</span>
            </motion.div>

            {/* Badge 3: WhatsApp & Messenger */}
            <motion.div
              animate={{ y: [0, -6, 0], x: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut', delay: 0.5 }}
              className="absolute top-1/2 -right-8 sm:-right-10 px-3 py-1 rounded-full glass-panel flex items-center gap-1.5 border border-emerald-500/20 dark:border-white/10 shadow-lg text-[11px] font-mono text-slate-700 dark:text-slate-300"
            >
              {getIcon('MessageSquare', { size: 13, className: 'text-emerald-600 dark:text-emerald-400' })}
              <span>Meta &amp; WA APIs</span>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1, duration: 0.6 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none select-none z-10"
      >
        <span className="text-[10px] font-mono tracking-[0.25em] text-slate-500 dark:text-slate-400 uppercase">
          SCROLL TO EXPLORE
        </span>
        <div className="w-5 h-8 rounded-full border-2 border-emerald-700/40 dark:border-slate-600 flex justify-center p-1">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="w-1 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shadow-[0_0_8px_#059669]"
          />
        </div>
      </motion.div>
    </section>
  );
};
