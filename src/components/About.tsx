import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { personalInfo, stats } from '../data';
import { getIcon } from '../utils/icons';

// Animated Counter component
const Counter: React.FC<{ value: number; suffix: string }> = ({ value, suffix }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const increment = value / (duration / 25);

    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 25);

    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span ref={ref} className="font-display font-extrabold text-3xl sm:text-4xl text-gradient">
      {count}
      {suffix}
    </span>
  );
};

// 3D Tilt Card wrapper
const TiltCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = (y - centerY) / 14;
    const tiltY = (centerX - x) / 14;
    setTilt({ x: tiltX, y: tiltY });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.15s ease-out',
      }}
      className={`glass-panel rounded-3xl p-6 sm:p-8 transition-shadow duration-300 hover:shadow-glow-neon ${className}`}
    >
      {children}
    </div>
  );
};

export const About: React.FC = () => {
  const [localTime, setLocalTime] = useState('');

  // Live Bangladesh (GMT+6) Time
  useEffect(() => {
    const updateTime = () => {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      };
      setLocalTime(new Intl.DateTimeFormat('en-US', options).format(new Date()));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const storyWords = personalInfo.aboutStory.paragraph1.split(' ');

  return (
    <section id="about" className="py-24 px-4 sm:px-6 lg:px-12 relative max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="mb-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-700 dark:text-emerald-400 uppercase mb-3"
        >
          <span className="w-6 h-[1px] bg-emerald-600 dark:bg-emerald-500" />
          <span>02 — ABOUT ME</span>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl text-[#0F2419] dark:text-white tracking-tight max-w-3xl"
        >
          Engineering the Future of <span className="text-gradient">Intelligent Work</span>
        </motion.h2>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {/* Card 1: Core Bio with Word-by-Word Scroll Reveal (Spans 2 cols, 2 rows on large) */}
        <TiltCard className="md:col-span-2 lg:col-span-2 row-span-2 flex flex-col justify-between border-emerald-500/20 bg-gradient-to-br from-white/90 to-emerald-50/70 dark:from-slate-950/80 dark:to-emerald-950/20">
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 tracking-wider uppercase">
                PHILOSOPHY &amp; MISSION
              </span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                {getIcon('Sparkles', { size: 20 })}
              </div>
            </div>

            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#0F2419] dark:text-white mb-4 leading-snug">
              {personalInfo.aboutStory.lead}
            </h3>

            {/* Word-by-word styled bio */}
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-4">
              {storyWords.map((word, index) => {
                const isHighlight = personalInfo.aboutStory.highlightWords.some((h) =>
                  h.toLowerCase().includes(word.toLowerCase().replace(/[^a-zA-Z]/g, ''))
                );
                return (
                  <span
                    key={index}
                    className={
                      isHighlight
                        ? 'text-emerald-700 dark:text-emerald-300 font-semibold inline-block mr-1'
                        : 'text-slate-600 dark:text-slate-400 inline-block mr-1'
                    }
                  >
                    {word}
                  </span>
                );
              })}
            </p>

            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              {personalInfo.aboutStory.paragraph2}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-emerald-900/10 dark:border-white/5 flex items-center justify-between">
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">Autonomous Engineering</span>
            <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              {getIcon('Zap', { size: 14 })} Enterprise Grade
            </span>
          </div>
        </TiltCard>

        {/* Card 2: Interactive Photo & Identity Tilt Card */}
        <TiltCard className="md:col-span-1 lg:col-span-2 relative overflow-hidden group">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden p-1 bg-gradient-to-tr from-emerald-600 to-teal-400 shrink-0 shadow-lg">
              <img
                src={personalInfo.photo}
                alt={personalInfo.name}
                className="w-full h-full object-cover object-top rounded-xl group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="flex flex-col justify-center text-center sm:text-left">
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 tracking-wider uppercase mb-1">
                IDENTITY
              </span>
              <h4 className="font-display font-bold text-xl sm:text-2xl text-[#0F2419] dark:text-white">
                {personalInfo.name}
              </h4>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400 mb-3">
                {personalInfo.profession}
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 dark:bg-white/5 text-[11px] font-mono text-emerald-800 dark:text-slate-300 border border-emerald-500/20 dark:border-white/10">
                  n8n Certified
                </span>
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 dark:bg-white/5 text-[11px] font-mono text-emerald-800 dark:text-slate-300 border border-emerald-500/20 dark:border-white/10">
                  LLM Specialist
                </span>
              </div>
            </div>
          </div>
        </TiltCard>

        {/* Card 3: Location Card with Pulsing Radar & Live BD Time */}
        <TiltCard className="md:col-span-1 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 tracking-wider uppercase flex items-center gap-1.5">
                {getIcon('MapPin', { size: 14 })} LOCATION &amp; TIME
              </span>
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600 dark:bg-emerald-500" />
              </span>
            </div>

            <div className="flex items-baseline justify-between mb-2">
              <h4 className="font-display font-bold text-2xl text-[#0F2419] dark:text-white">
                {personalInfo.location}
              </h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mb-4">
              Coordinates: {personalInfo.locationDetails.coordinates.lat}° N, {personalInfo.locationDetails.coordinates.lng}° E
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50/80 dark:bg-white/5 border border-emerald-500/20 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
              {getIcon('Clock', { size: 16, className: 'text-emerald-700 dark:text-emerald-400' })}
              <span>BST Local Time:</span>
            </div>
            <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
              {localTime || 'GMT+6'}
            </span>
          </div>
        </TiltCard>

        {/* Card 4: Animated Stats Card */}
        <TiltCard className="md:col-span-2 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 tracking-wider uppercase">
              TRACK RECORD &amp; IMPACT
            </span>
            {getIcon('Award', { size: 18, className: 'text-emerald-700 dark:text-emerald-400' })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="flex flex-col">
                <Counter value={stat.value} suffix={stat.suffix} />
                <span className="font-medium text-sm text-[#0F2419] dark:text-slate-200 mt-1">{stat.label}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{stat.description}</span>
              </div>
            ))}
          </div>
        </TiltCard>

        {/* Card 5: "Currently Working On" Card with Live Pulse */}
        <TiltCard className="md:col-span-1 lg:col-span-2 flex flex-col justify-between border-emerald-500/20">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 tracking-wider uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                CURRENTLY BUILDING
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                ACTIVE
              </span>
            </div>
            <h4 className="font-display font-bold text-lg text-[#0F2419] dark:text-white mb-2">
              Autonomous Multi-Model Failover Agents
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Developing resilient dual-agent pipelines bridging WhatsApp Business with Gemini &amp; OpenAI for zero-latency 24/7 customer commerce.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-emerald-900/10 dark:border-white/5 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>Stack: n8n, LangChain, WhatsApp</span>
            <span className="text-emerald-700 dark:text-emerald-400">v2.4 Production</span>
          </div>
        </TiltCard>
      </div>
    </section>
  );
};
