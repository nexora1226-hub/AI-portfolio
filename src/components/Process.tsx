import React from 'react';
import { motion } from 'framer-motion';
import { processSteps } from '../data';
import { getIcon } from '../utils/icons';

export const Process: React.FC = () => {
  return (
    <section id="process" className="py-24 px-4 sm:px-6 lg:px-12 relative max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="mb-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-700 dark:text-emerald-400 uppercase mb-3"
        >
          <span className="w-6 h-[1px] bg-emerald-600 dark:bg-emerald-500" />
          <span>05 — EXECUTION ROADMAP</span>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl text-[#0F2419] dark:text-white tracking-tight max-w-3xl"
        >
          How I Work: <span className="text-gradient">4 Steps to Autonomous Impact</span>
        </motion.h2>
      </div>

      {/* Sticky Stacking Cards Container */}
      <div className="relative space-y-8">
        {processSteps.map((step, index) => (
          <div
            key={step.number}
            style={{
              top: `${90 + index * 25}px`,
            }}
            className="sticky glass-panel-glow rounded-3xl p-8 sm:p-12 border border-emerald-500/25 bg-white/95 dark:bg-slate-950/90 shadow-2xl transition-all duration-300"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Number & Big Title */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="flex items-center gap-4 mb-4">
                  <span className="font-display font-black text-4xl sm:text-6xl text-gradient">
                    {step.number}
                  </span>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shadow-md">
                    {getIcon(step.icon, { size: 24 })}
                  </div>
                </div>

                <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F2419] dark:text-white mb-1">
                  {step.title}
                </h3>
                <p className="font-mono text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-4">
                  {step.subtitle}
                </p>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Right Column: Deliverables Checklist */}
              <div className="lg:col-span-7 bg-emerald-50/70 dark:bg-white/5 rounded-2xl p-6 sm:p-8 border border-emerald-900/10 dark:border-white/10">
                <span className="text-xs font-mono text-emerald-800 dark:text-emerald-300 tracking-wider uppercase block mb-4">
                  KEY DELIVERABLES &amp; OUTCOMES:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {step.deliverables.map((item, dIdx) => (
                    <div
                      key={dIdx}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-white/90 dark:bg-slate-900/60 border border-emerald-900/10 dark:border-white/5 text-xs text-[#0F2419] dark:text-slate-200"
                    >
                      <span className="text-emerald-600 dark:text-emerald-400">{getIcon('CheckCircle2', { size: 16 })}</span>
                      <span className="font-mono">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
