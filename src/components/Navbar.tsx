import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { personalInfo, navLinks } from '../data';
import { getIcon } from '../utils/icons';
import { useMagnetic } from '../hooks/useMagnetic';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ theme, onToggleTheme }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountDropdownRef = useRef<HTMLDivElement>(null);
  const hireBtnRef = useMagnetic(0.25);

  const { user, profile, usage, isAdmin, openAuthModal, openAdminModal, signOut } = useAuth();

  // Scroll detection for show/hide and active section
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 100 && currentScrollY > lastScrollY && !mobileMenuOpen) {
        setIsVisible(false);
        setAccountMenuOpen(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);

      const sections = ['about', 'skills', 'services', 'projects', 'experience', 'process', 'testimonials', 'contact'];
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 200 && rect.bottom >= 200) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
      if (currentScrollY < 300) {
        setActiveSection('hero');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY, mobileMenuOpen]);

  // Close account dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Account';
  const remainingLabel = isAdmin ? '∞' : `${usage?.remaining ?? 5}/5`;

  return (
    <>
      <header
        className={`fixed top-5 inset-x-0 z-50 flex justify-center px-4 transition-all duration-300 pointer-events-none ${
          isVisible ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0'
        }`}
      >
        <nav className="pointer-events-auto flex items-center justify-between gap-2 sm:gap-5 px-4 sm:px-6 py-2.5 rounded-full glass-panel shadow-lg shadow-emerald-950/5 dark:shadow-2xl border border-emerald-900/10 dark:border-white/10 backdrop-blur-xl bg-[#FAFBF7]/85 dark:bg-slate-950/80 text-[#0F2419] dark:text-slate-200">
          {/* Logo / Monogram */}
          <a
            href="#"
            className="flex items-center gap-2.5 font-display font-extrabold text-base tracking-tight group"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 p-[1.5px] transition-transform duration-300 group-hover:scale-110">
              <div className="w-full h-full rounded-full bg-[#FAFBF7] dark:bg-slate-950 flex items-center justify-center text-xs font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 to-teal-600 dark:from-emerald-400 dark:to-teal-300">
                PK
              </div>
            </div>
            <span className="hidden sm:inline font-bold tracking-tight text-[#0F2419] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
              PK<span className="text-emerald-600 dark:text-emerald-400">.</span>ai
            </span>
          </a>

          {/* Desktop Nav Items */}
          <div className="hidden lg:flex items-center gap-1 text-xs font-medium">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.replace('#', '');
              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={`relative px-2.5 py-1.5 rounded-full transition-colors ${
                    isActive
                      ? 'text-[#0F2419] dark:text-white font-semibold'
                      : 'text-[#0F2419]/65 dark:text-slate-400 hover:text-[#0F2419] dark:hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activePill"
                      className="absolute inset-0 rounded-full bg-emerald-500/10 dark:bg-white/10 border border-emerald-600/25 dark:border-emerald-500/30"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </a>
              );
            })}
          </div>

          {/* Actions: Theme Toggle + Auth/Account + Glowing Hire Me */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              aria-label="Toggle Theme"
              className="p-2 rounded-full text-[#0F2419]/75 dark:text-slate-300 hover:text-[#0F2419] dark:hover:text-white hover:bg-emerald-950/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? getIcon('Sun', { size: 16 }) : getIcon('Moon', { size: 16 })}
            </button>

            {/* Auth / Account Pill */}
            {user ? (
              <div className="relative" ref={accountDropdownRef}>
                <button
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-emerald-950/5 dark:bg-white/5 hover:bg-emerald-950/10 dark:hover:bg-white/10 border border-emerald-600/25 dark:border-emerald-400/30 transition-colors cursor-pointer"
                >
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={displayName}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                      {displayName.slice(0, 2)}
                    </div>
                  )}
                  <span className="hidden md:inline text-xs font-mono font-semibold text-[#0F2419] dark:text-white max-w-[90px] truncate">
                    {displayName}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-600/25 dark:border-emerald-400/30">
                    {isAdmin ? 'ADMIN' : remainingLabel}
                  </span>
                </button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.96 }}
                      className="absolute right-0 mt-3 w-64 rounded-2xl glass-panel-glow bg-[#FAFBF7]/95 dark:bg-slate-950/95 border border-emerald-600/25 dark:border-emerald-500/35 p-4 shadow-2xl z-50"
                    >
                      <div className="pb-3 mb-3 border-b border-emerald-950/10 dark:border-white/10">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-sm text-[#0F2419] dark:text-white truncate">
                            {displayName}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-600/25 dark:border-emerald-400/30 uppercase">
                            {isAdmin ? 'Admin' : 'Tester'}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#0F2419]/60 dark:text-slate-400 truncate mt-0.5">
                          {user.email}
                        </p>
                        <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 mt-2">
                          {isAdmin
                            ? 'Demo Quota: Unlimited (Admin)'
                            : `Remaining Demo: ${usage?.remaining ?? 5} / ${usage?.maxMessages ?? 5} SMS`}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        {isAdmin && (
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              openAdminModal();
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-600/25 dark:border-emerald-400/30 text-xs font-mono font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2 cursor-pointer"
                          >
                            {getIcon('ShieldCheck', { size: 14 })}
                            <span>Admin Dashboard</span>
                          </button>
                        )}
                        <a
                          href="#projects"
                          onClick={() => setAccountMenuOpen(false)}
                          className="w-full px-3 py-2 rounded-xl hover:bg-emerald-950/5 dark:hover:bg-white/5 text-xs font-mono text-[#0F2419]/80 dark:text-slate-300 hover:text-[#0F2419] dark:hover:text-white flex items-center gap-2"
                        >
                          {getIcon('Bot', { size: 14 })}
                          <span>Test AI Demos</span>
                        </a>
                        <button
                          onClick={() => {
                            setAccountMenuOpen(false);
                            signOut();
                          }}
                          className="w-full px-3 py-2 rounded-xl hover:bg-rose-500/15 text-xs font-mono text-rose-600 dark:text-rose-300 flex items-center gap-2 cursor-pointer"
                        >
                          {getIcon('LogOut', { size: 14 })}
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 dark:hover:text-white bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-600/25 dark:border-emerald-400/30 transition-all cursor-pointer"
              >
                {getIcon('LogIn', { size: 13 })}
                <span>Demo Login</span>
              </button>
            )}

            {/* Glowing Hire Me Button */}
            <a
              ref={hireBtnRef as any}
              href="#contact"
              className="relative group hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-white overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 rounded-full transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-400 blur-md opacity-40 group-hover:opacity-90 transition-opacity" />
              <span className="relative z-10 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse" />
                Hire Me
              </span>
            </a>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full text-[#0F2419]/80 dark:text-slate-300 hover:text-[#0F2419] dark:hover:text-white hover:bg-emerald-950/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              {mobileMenuOpen ? getIcon('X', { size: 20 }) : getIcon('Menu', { size: 20 })}
            </button>
          </div>
        </nav>
      </header>

      {/* Fullscreen Mobile Navigation Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(24px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-[#F7F9F4]/95 dark:bg-slate-950/95 flex flex-col justify-between p-8 lg:hidden pt-24 overflow-y-auto"
          >
            <div className="flex flex-col gap-4 max-w-md mx-auto w-full">
              <span className="text-xs font-mono tracking-widest text-[#0F2419]/50 dark:text-slate-500 uppercase">
                NAVIGATION
              </span>
              <div className="flex flex-col gap-2">
                {navLinks.map((link, index) => (
                  <motion.a
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                    className="flex items-baseline justify-between py-2 border-b border-emerald-950/10 dark:border-white/5 text-2xl font-display font-bold text-[#0F2419] dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                  >
                    <span>{link.name}</span>
                    <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">{link.number}</span>
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Mobile Bottom Auth & Contact Info */}
            <div className="max-w-md mx-auto w-full pt-8 border-t border-emerald-950/10 dark:border-white/10 mt-6 flex flex-col gap-3">
              {user ? (
                <div className="p-3 rounded-2xl bg-emerald-950/5 dark:bg-white/5 border border-emerald-950/10 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#0F2419] dark:text-white">{displayName}</p>
                    <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                      {isAdmin ? 'Admin • Unlimited' : `Demo Left: ${remainingLabel} SMS`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          openAdminModal();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600/15 dark:bg-emerald-600/30 text-xs font-mono text-emerald-800 dark:text-emerald-200"
                      >
                        Admin
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        signOut();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600/15 dark:bg-rose-600/20 text-xs font-mono text-rose-600 dark:text-rose-300"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="w-full py-3 rounded-xl glass-panel border border-emerald-600/30 dark:border-emerald-400/30 text-center font-mono font-bold text-emerald-700 dark:text-emerald-300 text-sm"
                >
                  Login with Gmail / Create Demo Account
                </button>
              )}

              <div>
                <span className="text-xs text-[#0F2419]/50 dark:text-slate-500 uppercase tracking-wider block mb-1">
                  Direct Inquiries
                </span>
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="text-sm font-mono text-emerald-700 dark:text-emerald-300 hover:underline block"
                >
                  {personalInfo.email}
                </a>
              </div>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-center font-bold text-white text-sm shadow-lg shadow-emerald-600/25"
              >
                Hire Me Now
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
