import React, { useState, useEffect } from 'react';
import { personalInfo, navLinks } from '../data';
import { getIcon } from '../utils/icons';

export const Footer: React.FC = () => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const circumference = 2 * Math.PI * 18; // radius 18

  return (
    <footer className="relative pt-20 pb-12 px-4 sm:px-6 lg:px-12 border-t border-emerald-950/10 dark:border-white/5 bg-[#EFF3EA]/70 dark:bg-slate-950/70 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Top Section: Quick Links & Info */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center justify-between pb-16 border-b border-emerald-950/10 dark:border-white/5">
          {/* Logo & Tagline */}
          <div className="md:col-span-5 flex flex-col items-start">
            <a href="#" className="font-display font-extrabold text-2xl text-[#0F2419] dark:text-white tracking-tight mb-2">
              Pankaj<span className="text-emerald-600 dark:text-emerald-400">.ai</span>
            </a>
            <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 mb-4">
              AI Automation Expert &amp; Full-Stack Web Developer
            </p>
            <p className="text-xs text-[#0F2419]/70 dark:text-slate-400 max-w-sm leading-relaxed">
              &ldquo;{personalInfo.heroTagline}&rdquo; — empowering businesses worldwide from Brahmanbaria, Bangladesh.
            </p>
          </div>

          {/* Quick Nav Links */}
          <div className="md:col-span-4 flex flex-wrap gap-x-6 gap-y-2 text-xs font-mono">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-[#0F2419]/70 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* Back to top button with Progress Ring */}
          <div className="md:col-span-3 flex md:justify-end items-center gap-4">
            <button
              onClick={scrollToTop}
              className="relative w-14 h-14 rounded-full flex items-center justify-center glass-panel hover:border-emerald-500/50 transition-colors group cursor-pointer"
              aria-label="Back to top"
            >
              {/* Circular SVG Progress Ring */}
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="28"
                  cy="28"
                  r="18"
                  className="stroke-emerald-950/15 dark:stroke-slate-800"
                  strokeWidth="2.5"
                  fill="transparent"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="18"
                  className="stroke-emerald-600 dark:stroke-emerald-400 transition-all duration-150"
                  strokeWidth="2.5"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference - (scrollProgress / 100) * circumference}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              {getIcon('ChevronDown', {
                size: 18,
                className: 'rotate-180 text-[#0F2419]/70 dark:text-slate-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors',
              })}
            </button>
            <div className="text-left font-mono">
              <span className="text-[10px] text-[#0F2419]/50 dark:text-slate-500 uppercase block">SCROLL POSITION</span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{Math.round(scrollProgress)}%</span>
            </div>
          </div>
        </div>

        {/* Oversized Brand Typography */}
        <div className="py-12 select-none overflow-hidden text-center">
          <h2 className="font-display font-black text-[10vw] leading-none tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#0F2419]/10 via-[#0F2419]/5 to-transparent dark:from-white/15 dark:via-white/5 dark:to-transparent uppercase">
            PANKAJ SUTRADHAR
          </h2>
        </div>

        {/* Bottom Bar: Copyright & Socials */}
        <div className="pt-6 border-t border-emerald-950/10 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#0F2419]/60 dark:text-slate-500">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>&copy; {new Date().getFullYear()} {personalInfo.name}. All rights reserved.</span>
            <span className="hidden sm:inline text-[#0F2419]/25 dark:text-slate-700">|</span>
            <a
              href="/privacy.html"
              className="hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors underline-offset-4 hover:underline"
            >
              Privacy Policy
            </a>
            <a
              href="/service.html"
              className="hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors underline-offset-4 hover:underline"
            >
              Terms of Service
            </a>
          </div>

          <div className="flex items-center gap-4">
            {personalInfo.socialLinks.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                aria-label={s.name}
              >
                {getIcon(s.icon, { size: 16 })}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
