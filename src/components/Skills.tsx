import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { skillCategories } from '../data';
import { getIcon } from '../utils/icons';

export const Skills: React.FC = () => {
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);

  const allSkillTagsRow1 = [
    'n8n Enterprise', 'Google Gemini 1.5 Flash', 'OpenAI GPT-4o', 'LangChain Agents',
    'WhatsApp WaSenderAPI', 'Meta Graph API', 'Telegram Bot API', 'Whisper STT',
    'Google Sheets API', 'Airtable CRM', 'Apify Scraping', 'RAG Vector Stores'
  ];

  const allSkillTagsRow2 = [
    'React 19', 'TypeScript', 'Tailwind CSS', 'Vite', 'Node.js',
    'REST Webhooks', 'Docker', 'JSON Manipulation', 'Cron Scheduling',
    'Fallback LLMs', 'Prompt Engineering', 'Bengali NLP Models'
  ];

  const currentCategory = skillCategories[activeCategoryIndex];

  return (
    <section id="skills" className="py-24 px-4 sm:px-6 lg:px-12 relative max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="mb-14">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-700 dark:text-emerald-400 uppercase mb-3"
        >
          <span className="w-6 h-[1px] bg-emerald-600 dark:bg-emerald-500" />
          <span>03 — SKILLS &amp; TECHNOLOGIES</span>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl text-[#0F2419] dark:text-white tracking-tight"
        >
          Specialized Stack for <span className="text-gradient">Intelligent Systems</span>
        </motion.h2>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2.5 mb-10">
        {skillCategories.map((cat, idx) => {
          const isActive = activeCategoryIndex === idx;
          return (
            <button
              key={cat.title}
              onClick={() => setActiveCategoryIndex(idx)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-mono transition-all duration-300 ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-700 to-teal-600 dark:from-emerald-600 dark:to-teal-500 text-white font-bold shadow-lg shadow-emerald-600/25'
                  : 'glass-panel text-slate-600 dark:text-slate-400 hover:text-[#0F2419] dark:hover:text-white hover:border-emerald-500/40'
              }`}
            >
              {getIcon(cat.icon, { size: 16 })}
              <span>{cat.title}</span>
            </button>
          );
        })}
      </div>

      {/* Skills Detail Grid */}
      <motion.div
        key={currentCategory.title}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20"
      >
        {currentCategory.skills.map((skill, index) => (
          <div
            key={skill.name}
            className="glass-panel p-6 rounded-2xl border border-emerald-900/10 dark:border-white/5 hover:border-emerald-500/40 transition-all duration-300 group hover:shadow-glow-neon"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 group-hover:border-emerald-500/40 transition-colors">
                  {getIcon('Sparkles', { size: 18 })}
                </div>
                <div>
                  <h4 className="font-display font-bold text-base text-[#0F2419] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                    {skill.name}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">{skill.experience}</p>
                </div>
              </div>
              <span className="font-mono text-sm font-extrabold text-gradient">
                {skill.level}%
              </span>
            </div>

            {/* Animated Progress Bar */}
            <div className="w-full h-2 bg-emerald-950/10 dark:bg-slate-800/80 rounded-full overflow-hidden mt-4">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${skill.level}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: index * 0.1, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-teal-400 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.4)]"
              />
            </div>
          </div>
        ))}
      </motion.div>

      {/* Infinite Two-Row Skill Marquee Moving in Opposite Directions */}
      <div className="relative overflow-hidden py-4 border-t border-emerald-900/10 dark:border-white/5">
        <div className="text-center mb-6">
          <span className="text-xs font-mono tracking-widest text-slate-500 dark:text-slate-400 uppercase">
            COMPLETE ECOSYSTEM OVERVIEW
          </span>
        </div>

        {/* Row 1: Left */}
        <div className="animate-marquee flex items-center gap-4 whitespace-nowrap mb-4">
          {[...allSkillTagsRow1, ...allSkillTagsRow1, ...allSkillTagsRow1].map((tag, i) => (
            <div
              key={i}
              className="px-4 py-2 rounded-xl glass-panel text-xs font-mono text-[#0F2419] dark:text-slate-300 border border-emerald-900/10 dark:border-white/5 hover:border-emerald-500/40 transition-colors flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span>{tag}</span>
            </div>
          ))}
        </div>

        {/* Row 2: Right (Reverse) */}
        <div className="animate-marquee-reverse flex items-center gap-4 whitespace-nowrap">
          {[...allSkillTagsRow2, ...allSkillTagsRow2, ...allSkillTagsRow2].map((tag, i) => (
            <div
              key={i}
              className="px-4 py-2 rounded-xl glass-panel text-xs font-mono text-[#0F2419] dark:text-slate-300 border border-emerald-900/10 dark:border-white/5 hover:border-teal-500/40 transition-colors flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
              <span>{tag}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
