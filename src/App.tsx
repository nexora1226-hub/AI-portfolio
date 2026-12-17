import React, { useState, useEffect, lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { ScrollProgress } from './components/ScrollProgress';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Services } from './components/Services';
import { Projects } from './components/Projects';
import { Process } from './components/Process';
import { Feedback } from './components/Feedback';
import { CtaBanner } from './components/CtaBanner';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { AuthProvider } from './contexts/AuthContext';
import { trackTelemetry } from './lib/telemetry';

const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const DoctorChatbotDemo = lazy(() =>
  import('./components/DoctorChatbotDemo').then((m) => ({ default: m.DoctorChatbotDemo }))
);
const AdminDashboardModal = lazy(() =>
  import('./components/AdminDashboardModal').then((m) => ({ default: m.AdminDashboardModal }))
);
const AgencyLayout = lazy(() =>
  import('./components/AgencyLayout').then((m) => ({ default: m.AgencyLayout }))
);

export const App: React.FC = () => {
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
    <MotionConfig reducedMotion="always">
      <AuthProvider>
        <Suspense fallback={null}>
          {portfolioLayout === 'agency' ? (
            <>
              <AgencyLayout />
              <AuthModal />
              <DoctorChatbotDemo />
              <AdminDashboardModal />
            </>
          ) : (
            <div className="relative min-h-screen bg-[#F7F9F4] text-[#0F2419] dark:bg-[#050510] dark:text-slate-100 transition-colors duration-200">
              {/* Lightweight Scroll Progress Bar */}
              <ScrollProgress />

              {/* Static CSS Ambient Glow (Zero Canvas/JS Overhead) */}
              <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_45%)]"
              />

              {/* Floating Glass Pill Navbar */}
              <Navbar theme={theme} onToggleTheme={toggleTheme} />

              {/* Main Content Layout */}
              <main className="relative">
                {/* Hero */}
                <Hero ready={true} />

                {/* Infinite Marquee */}
                <Marquee />

                {/* Section 1: Projects & Workflow Architecture */}
                <Projects />

                {/* Section 2: About Bento Grid */}
                <About />

                {/* Section 3: Skills & Tech Marquee */}
                <Skills />

                {/* Section 4: Services & Offerings */}
                <Services />

                {/* Section 5: Process (How I Work) */}
                <Process />

                {/* Section 6: Public Visitor Feedback */}
                <Feedback />

                {/* Section 7: CTA Banner */}
                <CtaBanner />

                {/* Section 8: Contact Form & Channels */}
                <Contact />
              </main>

              {/* Footer */}
              <Footer />

              {/* Interactive Auth, Live AI Demo & Admin Portals (Lazy Loaded) */}
              <AuthModal />
              <DoctorChatbotDemo />
              <AdminDashboardModal />
            </div>
          )}
        </Suspense>
      </AuthProvider>
    </MotionConfig>
  );
};

export default App;
