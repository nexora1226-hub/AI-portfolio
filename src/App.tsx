import React, { useState, useEffect } from 'react';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgress } from './components/ScrollProgress';
import { BackgroundMesh } from './components/BackgroundMesh';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Services } from './components/Services';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { Process } from './components/Process';
import { Testimonials } from './components/Testimonials';
import { CtaBanner } from './components/CtaBanner';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { AuthProvider } from './contexts/AuthContext';
import { AuthModal } from './components/AuthModal';
import { DoctorChatbotDemo } from './components/DoctorChatbotDemo';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { AgencyLayout } from './components/AgencyLayout';
import { useLenis } from './hooks/useLenis';
import { trackTelemetry } from './lib/telemetry';

export const App: React.FC = () => {
  const [preloaderComplete, setPreloaderComplete] = useState(false);
  const [portfolioLayout, setPortfolioLayout] = useState<'present' | 'agency'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('portfolio-layout') === 'agency' ? 'agency' : 'present';
    }
    return 'present';
  });
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('portfolio-theme');
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    }
    return 'light';
  });

  // Initialize Lenis smooth scroll
  useLenis();

  // Track initial page view once
  useEffect(() => {
    trackTelemetry({
      eventType: 'page_view',
      target: typeof window !== 'undefined' ? window.location.pathname || '/' : '/',
    });
  }, []);

  // Sync active portfolio layout from Supabase site_settings & admin toggle events
  useEffect(() => {
    let active = true;
    fetch('/api/admin?public=layout')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.layout === 'agency' || data.layout === 'present') {
          setPortfolioLayout(data.layout);
          try {
            localStorage.setItem('portfolio-layout', data.layout);
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {});

    const handleLayoutChange = (e: Event) => {
      const next = (e as CustomEvent).detail;
      if (next === 'agency' || next === 'present') {
        setPortfolioLayout(next);
      }
    };
    window.addEventListener('portfolio-layout-change', handleLayoutChange);
    return () => {
      active = false;
      window.removeEventListener('portfolio-layout-change', handleLayoutChange);
    };
  }, []);

  // Apply dark/light class to root and persist in localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <AuthProvider>
      {portfolioLayout === 'agency' ? (
        <>
          <AgencyLayout />
          <AuthModal />
          <DoctorChatbotDemo />
          <AdminDashboardModal />
        </>
      ) : (
        <div className="relative min-h-screen bg-[#F7F9F4] text-[#0F2419] dark:bg-[#050510] dark:text-slate-100 transition-colors duration-300">
        {/* 1. Cinematic Preloader */}
        <Preloader onComplete={() => setPreloaderComplete(true)} />

        {/* 2. Custom Magnetic Trailing Cursor */}
        <CustomCursor />

        {/* 3. Gradient Scroll Progress Bar */}
        <ScrollProgress />

        {/* 4. Ambient Particle Canvas & Aurora Mesh Background */}
        <BackgroundMesh />

        {/* 5. Floating Glass Pill Navbar */}
        <Navbar theme={theme} onToggleTheme={toggleTheme} />

        {/* Main Content Layout */}
        <main className="relative">
          {/* Section 1: Hero */}
          <Hero ready={preloaderComplete} />

          {/* Section 2: Infinite Marquee */}
          <Marquee />

          {/* Section 3: About Bento Grid */}
          <About />

          {/* Section 4: Skills & Tech Marquee */}
          <Skills />

          {/* Section 5: Services & Offerings */}
          <Services />

          {/* Section 6: Projects & Workflow Architecture */}
          <Projects />

          {/* Section 7: Experience & Education Timeline */}
          <Experience />

          {/* Section 8: Process (How I Work) */}
          <Process />

          {/* Section 9: Testimonials */}
          <Testimonials />

          {/* Section 10: CTA Banner */}
          <CtaBanner />

          {/* Section 11: Contact Form & Channels */}
          <Contact />
        </main>

        {/* Section 12: Footer */}
        <Footer />

          {/* Interactive Auth, Live AI Demo & Admin Portals */}
          <AuthModal />
          <DoctorChatbotDemo />
          <AdminDashboardModal />
        </div>
      )}
    </AuthProvider>
  );
};

export default App;
