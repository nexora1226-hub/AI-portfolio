import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getIcon } from '../utils/icons';
import { AdminAnalyticsPanel, type AdminAnalyticsData } from './AdminAnalyticsPanel';

interface AdminUserRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: 'user' | 'admin';
  is_blocked: boolean;
  created_at: string;
  usages: {
    project_id: string;
    messages_used: number;
    max_messages: number;
  }[];
}

interface AdminInquiryRow {
  id: string;
  created_at: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'in_progress' | 'resolved' | 'archived';
}

export const AdminDashboardModal: React.FC = () => {
  const { isAdmin, isAdminModalOpen, closeAdminModal, session, refreshAccount } = useAuth();
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'inquiries'>('analytics');
  const [range, setRange] = useState<'24h' | '7d'>('24h');
  const [portfolioLayout, setPortfolioLayout] = useState<'present' | 'agency'>(() => {
    try {
      return localStorage.getItem('portfolio-layout') === 'agency' ? 'agency' : 'present';
    } catch {
      return 'present';
    }
  });
  const [layoutSaving, setLayoutSaving] = useState(false);
  const [analytics, setAnalytics] = useState<AdminAnalyticsData | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminData = useCallback(async () => {
    if (!session?.access_token || !isAdmin) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch(`/api/admin?range=${range}`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load admin data.');

      setUsers(data.users || []);
      setInquiries(data.inquiries || []);
      setAnalytics(data.analytics || null);
      if (data.layout === 'agency' || data.layout === 'present') {
        setPortfolioLayout(data.layout);
      }
    } catch (err: any) {
      console.error('Admin fetch error:', err);
      setErrorMsg(err.message || 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, [session?.access_token, isAdmin, range]);

  useEffect(() => {
    if (isAdminModalOpen && isAdmin) {
      fetchAdminData();
    }
  }, [isAdminModalOpen, isAdmin, fetchAdminData]);

  useEffect(() => {
    if (!isAdminModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAdminModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdminModalOpen, closeAdminModal]);

  const handleSwitchLayout = async (nextLayout: 'present' | 'agency') => {
    if (!session?.access_token || nextLayout === portfolioLayout || layoutSaving) return;
    setLayoutSaving(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          action: 'set_layout',
          layout: nextLayout,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to update website theme.');
      setPortfolioLayout(nextLayout);
      try {
        localStorage.setItem('portfolio-layout', nextLayout);
      } catch {
        // Ignore storage errors
      }
      window.dispatchEvent(new CustomEvent('portfolio-layout-change', { detail: nextLayout }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update website theme.');
    } finally {
      setLayoutSaving(false);
    }
  };

  if (!isAdmin || !isAdminModalOpen) return null;

  const handleResetQuota = async (
    targetUserId: string,
    projectId: 'doctor-ai-chatbot' | 'facebook-sales-agent' | 'whatsapp-business-engine' = 'doctor-ai-chatbot',
    maxMessages = 5
  ) => {
    if (!session?.access_token) return;
    setActionBusyId(targetUserId);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          action: 'reset_quota',
          targetUserId,
          projectId,
          maxMessages,
        }),
      });
      if (res.ok) {
        await fetchAdminData();
        await refreshAccount();
      }
    } finally {
      setActionBusyId(null);
    }
  };

  const handleToggleBlock = async (targetUserId: string, currentlyBlocked: boolean) => {
    if (!session?.access_token) return;
    setActionBusyId(targetUserId);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          action: 'toggle_block',
          targetUserId,
          isBlocked: !currentlyBlocked,
        }),
      });
      if (res.ok) {
        await fetchAdminData();
      }
    } finally {
      setActionBusyId(null);
    }
  };

  const handleStatusChange = async (inquiryId: string, status: string) => {
    if (!session?.access_token) return;
    setActionBusyId(inquiryId);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          action: 'update_inquiry_status',
          inquiryId,
          status,
        }),
      });
      if (res.ok) {
        await fetchAdminData();
      }
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <AnimatePresence>
      <div
        data-lenis-prevent
        className="fixed inset-0 z-[105] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAdminModal}
          className="fixed inset-0 bg-[#0F2419]/50 dark:bg-slate-950/85 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          className="relative w-full max-w-5xl max-h-[88vh] flex flex-col rounded-3xl bg-white/95 dark:bg-slate-950/95 border border-emerald-600/25 dark:border-emerald-500/35 overflow-hidden z-10 shadow-2xl"
        >
          {/* Header */}
          <div className="p-6 border-b border-emerald-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 bg-[#F4F7F0]/95 dark:bg-slate-900/70">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600/10 dark:bg-emerald-500/20 border border-emerald-600/25 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                {getIcon('ShieldCheck', { size: 22 })}
              </div>
              <div>
                <h3 className="font-display font-extrabold text-xl text-[#0F2419] dark:text-white">
                  Admin Command Center
                </h3>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  Manage Demo Users, Trial SMS Quotas &amp; Contact Inquiries
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchAdminData}
                disabled={loading}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-white/5 border border-emerald-900/15 dark:border-white/10 text-xs font-mono text-emerald-700 hover:text-emerald-900 dark:text-emerald-300 dark:hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                {getIcon('RefreshCw', { size: 14, className: loading ? 'animate-spin' : '' })}
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={closeAdminModal}
                aria-label="Close Admin Panel"
                className="p-2 rounded-full bg-emerald-950/5 hover:bg-emerald-950/10 dark:bg-white/5 dark:hover:bg-white/15 text-[#0F2419] dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer"
              >
                {getIcon('X', { size: 18 })}
              </button>
            </div>
          </div>

          {/* Summary Bar + Tabs */}
          <div className="px-6 py-4 border-b border-emerald-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-all ${
                  activeTab === 'analytics'
                    ? 'bg-gradient-to-r from-emerald-700 to-teal-600 text-white shadow'
                    : 'bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 text-slate-600 hover:text-[#0F2419] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {getIcon('Activity', { size: 14 })}
                <span>Performance</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-all ${
                  activeTab === 'users'
                    ? 'bg-gradient-to-r from-emerald-700 to-teal-600 text-white shadow'
                    : 'bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 text-slate-600 hover:text-[#0F2419] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {getIcon('Users', { size: 14 })}
                <span>Demo Users ({users.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-all ${
                  activeTab === 'inquiries'
                    ? 'bg-gradient-to-r from-emerald-700 to-teal-600 text-white shadow'
                    : 'bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 text-slate-600 hover:text-[#0F2419] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {getIcon('Mail', { size: 14 })}
                <span>Contact Inquiries ({inquiries.length})</span>
              </button>
            </div>

            {/* Admin Website Theme Toggle */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10">
              <span className="px-2 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                Site Theme:
              </span>
              <button
                type="button"
                disabled={layoutSaving}
                onClick={() => handleSwitchLayout('present')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer disabled:opacity-50 ${
                  portfolioLayout === 'present'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#0F2419] dark:hover:text-white'
                }`}
              >
                Present Theme
              </button>
              <button
                type="button"
                disabled={layoutSaving}
                onClick={() => handleSwitchLayout('agency')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer disabled:opacity-50 ${
                  portfolioLayout === 'agency'
                    ? 'bg-cyan-500 text-slate-950 shadow'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#0F2419] dark:hover:text-white'
                }`}
              >
                Sample Agency
              </button>
            </div>
          </div>

          {/* Body */}
          <div data-lenis-prevent className="flex-1 overflow-y-auto p-6">
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-500/40 text-xs text-rose-800 dark:text-rose-200">
                {errorMsg}
              </div>
            )}

            {activeTab === 'analytics' ? (
              <AdminAnalyticsPanel
                analytics={analytics}
                range={range}
                onRangeChange={setRange}
                loading={loading}
              />
            ) : loading && users.length === 0 ? (
              <div className="py-16 text-center text-sm font-mono text-slate-600 dark:text-slate-400">
                Loading admin records...
              </div>
            ) : activeTab === 'users' ? (
              <div className="space-y-3">
                {users.length === 0 ? (
                  <p className="text-sm text-slate-600 dark:text-slate-400 text-center py-10">
                    No registered users yet.
                  </p>
                ) : (
                  users.map((u) => {
                    const docUsage = u.usages?.find((x) => x.project_id === 'doctor-ai-chatbot');
                    const docUsed = docUsage?.messages_used ?? 0;
                    const docMax = docUsage?.max_messages ?? 5;

                    const salesUsage = u.usages?.find((x) => x.project_id === 'facebook-sales-agent');
                    const salesUsed = salesUsage?.messages_used ?? 0;
                    const salesMax = salesUsage?.max_messages ?? 20;

                    const whatsappUsage = u.usages?.find((x) => x.project_id === 'whatsapp-business-engine');
                    const whatsappUsed = whatsappUsage?.messages_used ?? 0;
                    const whatsappMax = whatsappUsage?.max_messages ?? 20;

                    return (
                      <div
                        key={u.id}
                        className="rounded-2xl p-4 bg-[#FAFBF7] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-bold text-[#0F2419] dark:text-white text-sm">
                              {u.full_name || 'Unnamed User'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                                u.role === 'admin'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-600/30 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-400/30'
                                  : 'bg-teal-100 text-teal-800 border border-teal-600/25 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/25'
                              }`}
                            >
                              {u.role}
                            </span>
                            {u.is_blocked && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-100 text-rose-800 border border-rose-500/30 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30">
                                BLOCKED
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-0.5">{u.email}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 rounded-lg bg-white dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 text-xs font-mono text-[#0F2419] dark:text-slate-200">
                            Doctor AI: {u.role === 'admin' ? `${docUsed} (∞)` : `${docUsed} / ${docMax} SMS`}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-white dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 text-xs font-mono text-[#0F2419] dark:text-slate-200">
                            Sales Bot: {u.role === 'admin' ? `${salesUsed} (∞)` : `${salesUsed} / ${salesMax} SMS`}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-white dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 text-xs font-mono text-[#0F2419] dark:text-slate-200">
                            WhatsApp (20 SMS): {u.role === 'admin' ? `${whatsappUsed} (∞)` : `${whatsappUsed} / ${whatsappMax} SMS`}
                          </span>

                          {u.role !== 'admin' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleResetQuota(u.id, 'doctor-ai-chatbot', 5)}
                                disabled={actionBusyId === u.id}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/30 text-xs font-mono text-emerald-800 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:border-emerald-400/30 dark:text-emerald-300 cursor-pointer disabled:opacity-50"
                              >
                                Reset Doctor (5)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResetQuota(u.id, 'facebook-sales-agent', 20)}
                                disabled={actionBusyId === u.id}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/30 text-xs font-mono text-emerald-800 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:border-emerald-400/30 dark:text-emerald-300 cursor-pointer disabled:opacity-50"
                              >
                                Reset Sales (20)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResetQuota(u.id, 'whatsapp-business-engine', 20)}
                                disabled={actionBusyId === u.id}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/30 text-xs font-mono text-emerald-800 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:border-emerald-400/30 dark:text-emerald-300 cursor-pointer disabled:opacity-50"
                              >
                                Reset WhatsApp (20)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleBlock(u.id, u.is_blocked)}
                                disabled={actionBusyId === u.id}
                                className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-500/30 text-xs font-mono text-rose-700 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 dark:border-rose-400/30 dark:text-rose-300 cursor-pointer disabled:opacity-50"
                              >
                                {u.is_blocked ? 'Unblock' : 'Block'}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {inquiries.length === 0 ? (
                  <p className="text-sm text-slate-600 dark:text-slate-400 text-center py-10">
                    No contact inquiries received yet.
                  </p>
                ) : (
                  inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-2xl p-5 bg-[#FAFBF7] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-display font-bold text-[#0F2419] dark:text-white text-sm">
                            {inq.name}
                          </span>{' '}
                          <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300">({inq.email})</span>
                        </div>

                        <select
                          value={inq.status}
                          disabled={actionBusyId === inq.id}
                          onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-900/15 dark:border-white/15 text-xs font-mono text-[#0F2419] dark:text-slate-200"
                        >
                          <option value="unread">unread</option>
                          <option value="in_progress">in_progress</option>
                          <option value="resolved">resolved</option>
                          <option value="archived">archived</option>
                        </select>
                      </div>
                      <p className="text-xs font-mono text-emerald-700 dark:text-emerald-300">{inq.subject}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{inq.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
