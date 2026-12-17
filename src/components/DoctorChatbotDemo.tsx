import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { personalInfo } from '../data';
import { type DemoChatMessage } from '../lib/supabase';
import { getIcon } from '../utils/icons';
import { FREE_TIER_DEMO_NOTICE } from '../lib/demoNotice';

type DemoProjectId = 'doctor-ai-chatbot' | 'facebook-sales-agent' | 'whatsapp-business-engine';

type SheetTabKey = 'products' | 'orders' | 'customers' | 'deliveries';

interface DemoSheetData {
  products: Record<string, unknown>[];
  orders: Record<string, unknown>[];
  customers: Record<string, unknown>[];
  deliveries: Record<string, unknown>[];
}

interface DemoUiConfig {
  defaultMax: number;
  icon: string;
  subtitle: string;
  assistantLabel: string;
  thinkingText: string;
  loginTitle: string;
  loginDesc: string;
  limitTitle: string;
  limitDesc: (max: number) => string;
  inputPlaceholder: string;
  greeting: DemoChatMessage;
  quickPrompts: string[];
}

const DEMO_CONFIGS: Record<DemoProjectId, DemoUiConfig> = {
  'doctor-ai-chatbot': {
    defaultMax: 5,
    icon: 'Stethoscope',
    subtitle: 'Trial Sandbox • Bengali / Banglish / English Medical Support',
    assistantLabel: 'Dr. AI Assistant',
    thinkingText: 'Doctor AI চিন্তা করছে...',
    loginTitle: 'লাইভ ডেমো টেস্ট করতে লগইন করুন (ফ্রি ৫টি মেসেজ)',
    loginDesc:
      'Sign in instantly with Gmail or create a simple free account to unlock 5 live trial messages with the n8n Bengali Doctor AI Agent.',
    limitTitle: 'আপনার ৫টি ফ্রি ট্রায়াল মেসেজ সম্পন্ন হয়েছে!',
    limitDesc: (max) =>
      `You have tested all ${max} trial messages. Want a custom Bengali/English AI Healthcare or Customer Support chatbot built for your own business?`,
    inputPlaceholder: 'আপনার স্বাস্থ্য সমস্যা লিখুন (যেমন: পেটে ব্যথা, জ্বর)...',
    greeting: {
      id: 'initial-greeting-doctor',
      role: 'assistant',
      content:
        'হ্যালো! আমি আপনার এআই ডাক্তার চ্যাটবট। আপনার স্বাস্থ্য সংক্রান্ত কোনো প্রশ্ন বা সমস্যা আছে কি? (বাংলা, Banglish বা English—যেকোনো ভাষায় লিখতে পারেন)',
    },
    quickPrompts: [
      'আমার পেটে ব্যথা, আমি ভালো নাই রে ভাই। কী করব?',
      '২ দিন ধরে হালকা জ্বর আর মাথা ব্যথা করছে।',
      'গ্যাস্ট্রিকের জন্য ঘরোয়া প্রাথমিক পরামর্শ কী?',
    ],
  },
  'facebook-sales-agent': {
    defaultMax: 20,
    icon: 'MessageCircle',
    subtitle: 'Trial Sandbox • Fixed Business Store (Saari, Orders, Customers & Delivery)',
    assistantLabel: 'Sales AI Assistant',
    thinkingText: 'Sales AI ক্যাটালগ ও অর্ডার চেক করছে...',
    loginTitle: 'লাইভ সেলস ডেমো টেস্ট করতে লগইন করুন (ফ্রি ২০টি মেসেজ)',
    loginDesc:
      'Sign in instantly with Gmail or create a simple free account to unlock 20 live trial messages with the n8n AI Sales Agent & live Google Sheets store.',
    limitTitle: 'আপনার ২০টি ফ্রি ট্রায়াল মেসেজ সম্পন্ন হয়েছে!',
    limitDesc: (max) =>
      `You have tested all ${max} trial messages. Want a custom Bengali/English AI Sales & Google Sheets automation built for your own business?`,
    inputPlaceholder: 'শাড়ির দাম, অর্ডার স্ট্যাটাস বা কাস্টমার তথ্য জিজ্ঞাসা করুন...',
    greeting: {
      id: 'initial-greeting-sales',
      role: 'assistant',
      content:
        'হ্যালো! আমি আপনার এআই সেলস অ্যাসিস্ট্যান্ট (Saari & Boutique Store)। আমাদের শাড়ির কালেকশন, দাম, অর্ডার স্ট্যাটাস বা ডেলিভারি সম্পর্কে বাংলা, Banglish বা English-এ জিজ্ঞাসা করুন! (পাশের Business Spreadsheet বাটনে ক্লিক করে লাইভ শিট দেখতে পারেন)',
    },
    quickPrompts: [
      'আপনাদের কাছে কী কী জামদানি বা কাতান শাড়ি আছে এবং দাম কত?',
      'amar order status ta check korte chai, phone number diye dekha jabe?',
      'Do you have any Jamdani or Silk saree in stock with home delivery?',
    ],
  },
  'whatsapp-business-engine': {
    defaultMax: 20,
    icon: 'MessageSquare',
    subtitle: 'Trial Sandbox • WhatsApp WaSenderAPI Store (Saari, Orders, Customers & Delivery)',
    assistantLabel: 'WhatsApp Sales Assistant',
    thinkingText: 'WhatsApp AI ক্যাটালগ ও অর্ডার চেক করছে...',
    loginTitle: 'হোয়াটসঅ্যাপ সেলস ডেমো টেস্ট করতে লগইন করুন (ফ্রি ২০টি মেসেজ)',
    loginDesc:
      'Sign in instantly with Gmail or create a simple free account to unlock 20 live trial messages with the n8n WhatsApp WaSenderAPI Sales Agent & 4-tab Google Sheet.',
    limitTitle: 'আপনার ২০টি ফ্রি ট্রায়াল মেসেজ সম্পন্ন হয়েছে!',
    limitDesc: (max) =>
      `You have tested all ${max} trial messages. Want a custom WhatsApp WaSenderAPI + Google Sheets AI automation built for your own business?`,
    inputPlaceholder: 'হোয়াটসঅ্যাপে শাড়ির দাম, অর্ডার স্ট্যাটাস বা ডেলিভারি জিজ্ঞাসা করুন...',
    greeting: {
      id: 'initial-greeting-whatsapp',
      role: 'assistant',
      content:
        'হ্যালো! আমি আপনার WhatsApp Business AI সেলস অ্যাসিস্ট্যান্ট (WaSenderAPI + 4-Tab Google Sheet)। শাড়ির দাম, স্টক, অর্ডার ট্র্যাকিং বা ডেলিভারি পেমেন্ট কনফার্মেশন জানতে বাংলা, Banglish বা English-এ মেসেজ করুন!',
    },
    quickPrompts: [
      'হোয়াটসঅ্যাপে অর্ডার করতে চাই — Jamdani Royal Blue শাড়িটা কি স্টকে আছে?',
      'amar order & bKash delivery status ta check kore din please.',
      'Which silk or katan sarees are available right now and how do I confirm delivery?',
    ],
  },
};

const SHEET_TABS: { key: SheetTabKey; label: string }[] = [
  { key: 'products', label: 'Products / Saari' },
  { key: 'orders', label: 'Orders' },
  { key: 'customers', label: 'Customers' },
  { key: 'deliveries', label: 'Delivery & Payment' },
];

export const DoctorChatbotDemo: React.FC = () => {
  const {
    user,
    session,
    usage,
    setUsage,
    isAdmin,
    activeDemoProject,
    closeDemoModal,
    openAuthModal,
    signInWithGoogle,
    isConfigured,
  } = useAuth();

  const projectId: DemoProjectId =
    activeDemoProject?.id === 'facebook-sales-agent' ||
    activeDemoProject?.id === 'whatsapp-business-engine'
      ? activeDemoProject.id
      : 'doctor-ai-chatbot';
  const isSalesDemo =
    projectId === 'facebook-sales-agent' || projectId === 'whatsapp-business-engine';
  const config = DEMO_CONFIGS[projectId];

  const [messages, setMessages] = useState<DemoChatMessage[]>([config.greeting]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [showSheetPanel, setShowSheetPanel] = useState(false);
  const [activeSheetTab, setActiveSheetTab] = useState<SheetTabKey>('products');
  const [sheetData, setSheetData] = useState<DemoSheetData | null>(null);
  const [sheetLoading, setSheetLoading] = useState(false);
  const [sheetError, setSheetError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  useEffect(() => {
    setShowSheetPanel(false);
    setActiveSheetTab('products');
    setSheetData(null);
    setSheetError('');
  }, [projectId, activeDemoProject]);

  const fetchDemoSheet = async (forceRefresh = false) => {
    if (!session?.access_token) {
      openAuthModal('login');
      return;
    }
    if (sheetData && !forceRefresh) return;

    setSheetLoading(true);
    setSheetError('');
    try {
      const res = await fetch('/api/demo-sheet', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load business spreadsheet.');
      }
      setSheetData({
        products: Array.isArray(data.products) ? data.products : [],
        orders: Array.isArray(data.orders) ? data.orders : [],
        customers: Array.isArray(data.customers) ? data.customers : [],
        deliveries: Array.isArray(data.deliveries) ? data.deliveries : [],
      });
    } catch (err: any) {
      console.error('Demo sheet fetch error:', err);
      setSheetError(err.message || 'Could not load Google Sheet tabs.');
    } finally {
      setSheetLoading(false);
    }
  };

  const handleToggleSheetPanel = () => {
    if (!user || !session?.access_token) {
      openAuthModal('login');
      return;
    }
    const nextOpen = !showSheetPanel;
    setShowSheetPanel(nextOpen);
    if (nextOpen && !sheetData) {
      fetchDemoSheet();
    }
  };

  useEffect(() => {
    if (!activeDemoProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDemoModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDemoProject, closeDemoModal]);

  // Fetch conversation history & live remaining quota when opened by logged-in user
  useEffect(() => {
    if (!activeDemoProject || !session?.access_token) {
      setMessages([config.greeting]);
      setErrorBanner('');
      return;
    }

    let cancelled = false;
    setLoadingHistory(true);
    setErrorBanner('');

    fetch(`/api/doctor-chat?projectId=${encodeURIComponent(projectId)}`, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to load demo session.');
        if (cancelled) return;

        if (data.usage) {
          setUsage(data.usage);
        }

        const loaded: DemoChatMessage[] = Array.isArray(data.messages) ? data.messages : [];
        setMessages(loaded.length > 0 ? [config.greeting, ...loaded] : [config.greeting]);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Demo load error:', err);
          setErrorBanner(err.message || 'Could not load chat history.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeDemoProject, session?.access_token, projectId, setUsage, config.greeting]);

  if (!activeDemoProject) return null;

  const remaining = isAdmin ? 999 : usage?.remaining ?? config.defaultMax;
  const maxMessages = usage?.maxMessages ?? config.defaultMax;
  const messagesUsed = usage?.messagesUsed ?? 0;
  const isLimitReached = !isAdmin && remaining <= 0;

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending || isLimitReached) return;

    if (!user || !session?.access_token) {
      openAuthModal('login');
      return;
    }

    setErrorBanner('');
    if (!textToSend) setInput('');

    const optimisticUserMsg: DemoChatMessage = {
      id: `temp-user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setSending(true);

    try {
      const res = await fetch('/api/doctor-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          message: trimmed,
          projectId,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (data.usage) {
        setUsage(data.usage);
      }

      if (!res.ok) {
        // Remove optimistic message on upstream failure so user isn't misled
        if (res.status !== 429) {
          setMessages((prev) => prev.filter((m) => m.id !== optimisticUserMsg.id));
        }
        setErrorBanner(data.error || 'Could not process your request.');
        return;
      }

      const assistantMsg: DemoChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Send demo message error:', err);
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUserMsg.id));
      setErrorBanner('Network error while connecting to AI backend. Please retry.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <AnimatePresence>
      <div
        data-lenis-prevent
        className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDemoModal}
          className="fixed inset-0 bg-[#0F2419]/50 dark:bg-slate-950/85 backdrop-blur-xl"
        />

        {/* Chat Demo Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 24 }}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          className={`relative w-full ${
            isSalesDemo && showSheetPanel ? 'max-w-6xl' : 'max-w-3xl'
          } h-[88vh] max-h-[780px] flex flex-col rounded-3xl bg-white/95 dark:bg-slate-950/95 border border-emerald-600/25 dark:border-emerald-500/35 overflow-hidden z-10 shadow-2xl transition-[max-width] duration-300`}
        >
          {/* Top Bar */}
          <div className="px-5 py-4 sm:px-7 border-b border-emerald-900/10 dark:border-white/10 bg-[#F4F7F0]/95 dark:bg-slate-900/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-[1.5px] shrink-0">
                <div className="w-full h-full rounded-[14px] bg-white dark:bg-slate-950 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                  {getIcon(config.icon, { size: 20 })}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#0F2419] dark:text-white">
                    {activeDemoProject.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100/90 dark:bg-emerald-500/15 border border-emerald-600/25 dark:border-emerald-400/30 text-[10px] font-mono text-emerald-800 dark:text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                    LIVE n8n
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  {config.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 ml-auto flex-wrap">
              {isSalesDemo && (
                <button
                  type="button"
                  onClick={handleToggleSheetPanel}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                    showSheetPanel
                      ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-400'
                      : 'bg-white dark:bg-white/5 border-emerald-600/30 dark:border-emerald-400/35 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-500/15'
                  }`}
                >
                  {getIcon('Database', { size: 13 })}
                  <span>{showSheetPanel ? 'Hide Spreadsheet' : 'View Business Spreadsheet'}</span>
                </button>
              )}
              {/* Quota / Admin Badge */}
              {user && (
                <div
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border flex items-center gap-1.5 ${
                    isAdmin
                      ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-600/30 dark:border-emerald-400/40 text-emerald-800 dark:text-emerald-200'
                      : isLimitReached
                      ? 'bg-rose-100 dark:bg-rose-500/15 border-rose-500/40 dark:border-rose-400/40 text-rose-800 dark:text-rose-300'
                      : 'bg-emerald-100/90 dark:bg-emerald-500/15 border-emerald-600/30 dark:border-emerald-400/40 text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  {isAdmin ? (
                    <>
                      {getIcon('ShieldCheck', { size: 14 })}
                      <span>Admin • Unlimited</span>
                    </>
                  ) : (
                    <>
                      {getIcon('MessageSquare', { size: 13 })}
                      <span>
                        {remaining}/{maxMessages} SMS বাকি
                      </span>
                    </>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={closeDemoModal}
                aria-label="Close live demo"
                className="p-2 rounded-full bg-emerald-950/5 hover:bg-emerald-950/10 dark:bg-white/5 dark:hover:bg-white/15 text-[#0F2419] dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer"
              >
                {getIcon('X', { size: 18 })}
              </button>
            </div>
          </div>

          {/* Usage Progress Bar for Standard Users */}
          {user && !isAdmin && (
            <div className="px-6 py-2 bg-[#FAFBF7] dark:bg-slate-950/80 border-b border-emerald-900/10 dark:border-white/5 flex items-center justify-between gap-4">
              <div className="flex-1 h-1.5 rounded-full bg-emerald-900/10 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    isLimitReached
                      ? 'bg-rose-500'
                      : 'bg-gradient-to-r from-emerald-600 to-teal-500'
                  }`}
                  style={{ width: `${Math.min((messagesUsed / maxMessages) * 100, 100)}%` }}
                />
              </div>
              <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 shrink-0">
                Used: {messagesUsed} / {maxMessages} SMS
              </span>
            </div>
          )}

          {/* Main Content: Optional Split Business Spreadsheet + Chat */}
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
            {isSalesDemo && showSheetPanel && (
              <div className="lg:w-[48%] h-[44%] lg:h-full border-b lg:border-b-0 lg:border-r border-emerald-900/10 dark:border-white/10 bg-[#FAFBF7] dark:bg-slate-900/60 flex flex-col min-h-0">
                {/* Sheet Tabs & Refresh */}
                <div className="px-4 py-3 border-b border-emerald-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#F4F7F0] dark:bg-slate-900/90">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {SHEET_TABS.map((tab) => {
                      const count = sheetData?.[tab.key]?.length;
                      const isActive = activeSheetTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveSheetTab(tab.key)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950 shadow-sm'
                              : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-emerald-900/10 dark:border-white/10 hover:border-emerald-600/35'
                          }`}
                        >
                          {tab.label}
                          {typeof count === 'number' ? ` (${count})` : ''}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => fetchDemoSheet(true)}
                    disabled={sheetLoading}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-white/5 border border-emerald-900/15 dark:border-white/10 text-[11px] font-mono text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-white/10 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {getIcon('RefreshCw', { size: 12, className: sheetLoading ? 'animate-spin' : '' })}
                    <span>Refresh</span>
                  </button>
                </div>

                {/* Sheet Table Body */}
                <div data-lenis-prevent className="flex-1 overflow-auto p-3">
                  {sheetLoading ? (
                    <div className="h-full flex items-center justify-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-400">
                      <span className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-600 dark:border-t-emerald-400 rounded-full animate-spin" />
                      <span>Loading live Google Sheets...</span>
                    </div>
                  ) : sheetError ? (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-500/35 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
                      {getIcon('AlertCircle', { size: 14, className: 'shrink-0 mt-0.5' })}
                      <span>{sheetError}</span>
                    </div>
                  ) : (() => {
                    const rows = sheetData?.[activeSheetTab] || [];
                    if (rows.length === 0) {
                      return (
                        <div className="h-full flex items-center justify-center text-xs font-mono text-slate-500 dark:text-slate-400">
                          No rows found in {activeSheetTab} sheet.
                        </div>
                      );
                    }
                    const columns = Object.keys(rows[0]);
                    return (
                      <div className="rounded-xl border border-emerald-900/10 dark:border-white/10 overflow-x-auto bg-white dark:bg-slate-950/70">
                        <table className="w-full text-left border-collapse text-[11px] font-mono">
                          <thead>
                            <tr className="bg-[#F4F7F0] dark:bg-slate-900 border-b border-emerald-900/10 dark:border-white/10">
                              {columns.map((col) => (
                                <th
                                  key={col}
                                  className="px-2.5 py-2 font-bold text-emerald-800 dark:text-emerald-300 whitespace-nowrap uppercase"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-emerald-900/5 dark:divide-white/5">
                            {rows.map((row, idx) => (
                              <tr
                                key={idx}
                                className="hover:bg-emerald-50/50 dark:hover:bg-white/5 transition-colors"
                              >
                                {columns.map((col) => (
                                  <td
                                    key={col}
                                    className="px-2.5 py-2 text-[#0F2419] dark:text-slate-200 whitespace-nowrap max-w-[200px] truncate"
                                    title={String(row[col] ?? '')}
                                  >
                                    {String(row[col] ?? '—')}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* Chat Column */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Chat Message Stream */}
          <div data-lenis-prevent className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 relative">
            {loadingHistory ? (
              <div className="flex items-center justify-center h-full gap-3 text-slate-600 dark:text-slate-400 text-sm font-mono">
                <span className="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald-600 dark:border-t-emerald-400 rounded-full animate-spin" />
                <span>Loading your secure trial session...</span>
              </div>
            ) : (
              <>
                {messages.map((msg) => {
                  const isAssistant = msg.role === 'assistant';
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                          isAssistant
                            ? 'bg-[#F4F7F0] dark:bg-slate-900/80 border border-emerald-600/20 dark:border-emerald-500/20 text-[#0F2419] dark:text-slate-100 rounded-tl-sm shadow-sm'
                            : 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md rounded-tr-sm'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-mono opacity-75 mb-1">
                          <span>{isAssistant ? config.assistantLabel : user?.email?.split('@')[0] || 'You'}</span>
                        </div>
                        <div>{msg.content}</div>
                      </div>
                    </motion.div>
                  );
                })}

                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-[#F4F7F0] dark:bg-slate-900/80 border border-emerald-600/20 dark:border-emerald-500/20 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2 text-xs font-mono text-emerald-800 dark:text-emerald-300 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-bounce" style={{ animationDelay: '0.15s' }} />
                      <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-bounce" style={{ animationDelay: '0.3s' }} />
                      <span className="ml-1">{config.thinkingText}</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}

            {/* Gate Overlay if NOT Logged In */}
            {!user && (
              <div className="mt-6 p-6 sm:p-8 rounded-3xl bg-[#F4F7F0]/95 dark:bg-slate-900/90 border border-emerald-600/30 dark:border-emerald-500/40 text-center shadow-lg">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto mb-3 border border-emerald-600/25 dark:border-emerald-400/30">
                  {getIcon('Lock', { size: 22 })}
                </div>
                <h4 className="font-display font-bold text-lg sm:text-xl text-[#0F2419] dark:text-white mb-2">
                  {config.loginTitle}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-5">
                  {config.loginDesc}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={!isConfigured}
                    onClick={() => signInWithGoogle()}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white hover:bg-emerald-50 dark:hover:bg-slate-100 text-slate-900 border border-emerald-900/15 dark:border-transparent font-semibold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {getIcon('Google', { size: 16 })}
                    <span>Continue with Gmail</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-600 text-white font-bold text-xs sm:text-sm cursor-pointer shadow-lg"
                  >
                    Create Simple Account
                  </button>
                </div>
              </div>
            )}

            {/* Limit Reached Upgrade Card */}
            {user && isLimitReached && (
              <div className="mt-4 p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/70 dark:from-emerald-950/70 dark:to-slate-900/90 border border-emerald-600/30 dark:border-emerald-500/40 text-center">
                <h4 className="font-display font-bold text-base sm:text-lg text-[#0F2419] dark:text-white mb-1">
                  {config.limitTitle}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-lg mx-auto mb-4">
                  {config.limitDesc(maxMessages)}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`https://wa.me/${personalInfo.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold flex items-center gap-2"
                  >
                    {getIcon('MessageSquare', { size: 14 })}
                    <span>WhatsApp PK</span>
                  </a>
                  <a
                    href="#contact"
                    onClick={closeDemoModal}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-600 text-white font-mono text-xs font-bold"
                  >
                    Book Full Integration
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Error Banner */}
          {errorBanner && (
            <div className="mx-4 sm:mx-6 mb-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-500/40 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
              {getIcon('AlertCircle', { size: 15, className: 'shrink-0 mt-0.5 text-rose-600 dark:text-rose-400' })}
              <div className="space-y-1">
                <p>{errorBanner}</p>
                <p className="text-[11px] opacity-85">{FREE_TIER_DEMO_NOTICE}</p>
              </div>
            </div>
          )}

          {/* Quick Prompt Suggestions + Input Form */}
          <div className="p-4 sm:p-5 border-t border-emerald-900/10 dark:border-white/10 bg-[#F4F7F0]/95 dark:bg-slate-900/70">
            {user && !isLimitReached && (
              <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none">
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase shrink-0">
                  Quick Try:
                </span>
                {config.quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={sending}
                    onClick={() => sendMessage(q)}
                    className="shrink-0 px-3 py-1 rounded-full text-[11px] bg-white hover:bg-emerald-50 border border-emerald-900/15 hover:border-emerald-600/40 text-slate-700 hover:text-emerald-800 dark:bg-white/5 dark:hover:bg-emerald-500/20 dark:border-white/10 dark:hover:border-emerald-400/40 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!user || sending || isLimitReached}
                placeholder={
                  !user
                    ? 'Please sign in first to test the chatbot...'
                    : isLimitReached
                    ? `${maxMessages}/${maxMessages} demo messages used — Contact PK to unlock unlimited!`
                    : config.inputPlaceholder
                }
                className="flex-1 px-4 py-3 rounded-2xl bg-white dark:bg-slate-950/80 border border-emerald-900/15 dark:border-white/10 text-[#0F2419] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!user || sending || isLimitReached || !input.trim()}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-40 shrink-0"
              >
                <span className="hidden sm:inline">Send</span>
                {getIcon('Send', { size: 16 })}
              </button>
            </form>
          </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
