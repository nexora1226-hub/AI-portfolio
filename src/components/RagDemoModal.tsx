import React, { useEffect, useRef, useState } from 'react';
import { getIcon } from '../utils/icons';
import { FREE_TIER_DEMO_NOTICE } from '../lib/demoNotice';
import { trackTelemetry } from '../lib/telemetry';

interface RagDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: string;
  notice?: string;
}

const QUICK_FAQS = [
  'What is your refund policy?',
  'How long does delivery take?',
  'What warranty do smartwatches have?',
  'What are your office hours?',
  'Which payment methods are accepted?',
];

export const RagDemoModal: React.FC<RagDemoModalProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Welcome to Farhan Store! Ask me about our Refund Policy, Delivery Time, Warranty, Office Hours, or Payment Methods — grounded in our fixed FAQ PDF & RAG Agent (`bPO5gx8w3XQCT2VY`).',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const sessionIdRef = useRef(`rag-${Math.random().toString(36).slice(2, 10)}`);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const sendQuery = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || sending) return;

    setErrorMsg(null);
    if (!textToSend) setInput('');
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: query },
    ]);
    setSending(true);
    const startedAt = performance.now();

    try {
      const res = await fetch('/api/rag-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          sessionId: sessionIdRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.reply) {
        throw new Error(data?.error || `Request failed (HTTP ${res.status})`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          source: data.source,
          notice: data.notice,
        },
      ]);

      trackTelemetry({
        eventType: 'demo_query',
        target: 'ecommerce-rag-fallback',
        latencyMs: Math.round(performance.now() - startedAt),
        statusCode: res.status,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach RAG assistant.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/50 dark:bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[#FAFBF7] dark:bg-slate-950 border border-emerald-500/25 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 border-b border-emerald-900/10 dark:border-white/10 flex items-center justify-between gap-4 bg-[#F4F7F0] dark:bg-slate-900/70">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] font-bold">
                LIVE RAG • bPO5gx8w3XQCT2VY
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Dual-Model Fallback
              </span>
            </div>
            <h3 className="font-display font-bold text-lg text-[#0F2419] dark:text-white">
              Farhan Store Smart Shopping Assistant
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-emerald-950/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 cursor-pointer"
            aria-label="Close modal"
          >
            {getIcon('X', { size: 18 })}
          </button>
        </div>

        {/* Fixed FAQ PDF Bar */}
        <div className="px-5 py-3 bg-emerald-500/10 border-b border-emerald-500/20 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#0F2419] dark:text-emerald-200 font-mono">
            {getIcon('FileText', { size: 15, className: 'text-emerald-600 dark:text-emerald-400' })}
            <span>Fixed Knowledge Base: <strong>farhan-store-faq.pdf</strong> (6 Pages)</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/farhan-store-faq.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
            >
              View FAQ PDF
            </a>
            <a
              href="/farhan-store-faq.pdf"
              download="farhan-store-faq.pdf"
              className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-mono text-[11px] font-semibold hover:bg-emerald-500"
            >
              Download PDF
            </a>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white dark:bg-slate-900 border border-emerald-900/10 dark:border-white/10 text-[#0F2419] dark:text-slate-200'
                }`}
              >
                {m.content}
                {m.notice && (
                  <p className="mt-2 pt-2 border-t border-emerald-900/10 dark:border-white/10 text-[11px] text-amber-700 dark:text-amber-300">
                    {m.notice}
                  </p>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
              Searching vector store &amp; Farhan Store FAQ PDF...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div className="mx-5 mb-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-500/40 text-xs text-rose-800 dark:text-rose-200 space-y-1">
            <p>{errorMsg}</p>
            <p className="text-[11px] opacity-85">{FREE_TIER_DEMO_NOTICE}</p>
          </div>
        )}

        {/* Quick Prompts + Input */}
        <div className="p-4 border-t border-emerald-900/10 dark:border-white/10 bg-[#F4F7F0] dark:bg-slate-900/70 space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {QUICK_FAQS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={sending}
                onClick={() => sendQuery(q)}
                className="shrink-0 px-3 py-1 rounded-full text-[11px] bg-white dark:bg-white/5 border border-emerald-900/15 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-emerald-500/50 cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              placeholder="Ask about refund, delivery time, warranty, office hours..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-emerald-900/15 dark:border-white/10 text-sm text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-600 text-white font-bold text-sm cursor-pointer disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
