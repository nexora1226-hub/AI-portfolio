import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getIcon } from '../utils/icons';
import { trackTelemetry } from '../lib/telemetry';
import { FREE_TIER_DEMO_NOTICE } from '../lib/demoNotice';

interface StockAnalyzerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface StockCandle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

interface StockAnalysis {
  stock?: string;
  ticker?: string;
  current_price?: number | string;
  market_trend?: string;
  momentum?: string;
  support?: string[];
  resistance?: string[];
  volume_signal?: string;
  technical_summary?: string;
  fundamental_summary?: string;
  risk_level?: string;
  recommendation?: string;
  confidence?: number;
  entry_zone?: string;
  stop_loss?: string;
  target_1?: string;
  target_2?: string;
  risk_reward?: string;
  key_reasons?: string[];
  warning?: string;
}

const STOCK_ANALYZER_WEBHOOK_URL = '/api/stock-market';

const QUICK_TICKERS = ['ACI', 'GP', 'SQURPHARMA', 'BRACBANK', 'BATBC', 'ROBI'];

const getDefaultDates = () => {
  const end = new Date();
  const from = new Date();
  from.setMonth(from.getMonth() - 3);
  return {
    fromDate: from.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
};

export const StockAnalyzerModal: React.FC<StockAnalyzerModalProps> = ({ isOpen, onClose }) => {
  const defaults = useMemo(() => getDefaultDates(), []);
  const [symbol, setSymbol] = useState('ACI');
  const [fromDate, setFromDate] = useState(defaults.fromDate);
  const [endDate, setEndDate] = useState(defaults.endDate);
  const [loading, setLoading] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stockData, setStockData] = useState<StockCandle[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!loading) {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [loading]);

  const handleAnalyze = async (e?: React.FormEvent, overrideSymbol?: string) => {
    if (e) e.preventDefault();
    const cleanSymbol = (overrideSymbol ?? symbol).trim().toUpperCase();
    if (!cleanSymbol) {
      setErrorMsg('Please enter a DSE stock ticker symbol (e.g. ACI, GP, SQURPHARMA).');
      return;
    }
    if (overrideSymbol) setSymbol(cleanSymbol);

    setLoading(true);
    setErrorMsg(null);
    setHoveredIdx(null);
    const startedAt = performance.now();
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 120000);

    try {
      const res = await fetch(STOCK_ANALYZER_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          symbol: cleanSymbol,
          fromDate: fromDate || undefined,
          endDate: endDate || undefined,
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok || (payload && payload.ok === false)) {
        throw new Error(
          payload?.message || payload?.error || `Analysis failed (HTTP ${res.status})`
        );
      }

      const rawCandles: StockCandle[] = Array.isArray(payload?.stock_data)
        ? payload.stock_data
        : [];
      const parsedAnalysis: StockAnalysis | null =
        payload?.analysis || payload?.output || null;

      setStockData(rawCandles);
      setTotalRecords(Number(payload?.total_records ?? rawCandles.length));
      setAnalysis(parsedAnalysis);

      trackTelemetry({
        eventType: 'demo_query',
        target: 'stock-market-vision-agent',
        latencyMs: Math.round(performance.now() - startedAt),
        statusCode: res.status,
        meta: { symbol: cleanSymbol, totalRecords: rawCandles.length },
      });
    } catch (err: any) {
      const isAbort = err?.name === 'AbortError';
      setErrorMsg(
        isAbort
          ? 'Request timed out after 120s. LankaBangla or the AI model took too long—please try again.'
          : err?.message || 'Unable to fetch stock analysis right now.'
      );
      trackTelemetry({
        eventType: 'demo_query',
        target: 'stock-market-vision-agent',
        latencyMs: Math.round(performance.now() - startedAt),
        statusCode: 500,
        meta: { symbol: cleanSymbol, error: err?.message || 'error' },
      });
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  // Filter out 0-close anomaly rows for clean chart rendering, keeping chronological order
  const chartPoints = useMemo(() => {
    const valid = stockData.filter((d) => Number(d.close) > 0);
    if (valid.length <= 1) return valid;
    const firstDate = new Date(valid[0].date).getTime();
    const lastDate = new Date(valid[valid.length - 1].date).getTime();
    return firstDate > lastDate ? [...valid].reverse() : valid;
  }, [stockData]);

  const chartGeometry = useMemo(() => {
    if (chartPoints.length < 2) return null;
    const width = 680;
    const height = 210;
    const padX = 16;
    const padY = 18;
    const closes = chartPoints.map((p) => Number(p.close));
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const span = max - min || 1;

    const coords = chartPoints.map((p, idx) => {
      const x = padX + (idx / (chartPoints.length - 1)) * (width - padX * 2);
      const y = padY + (1 - (Number(p.close) - min) / span) * (height - padY * 2);
      return { x, y, point: p };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${
      height - padY
    } L ${coords[0].x.toFixed(1)} ${height - padY} Z`;

    return { width, height, min, max, coords, linePath, areaPath };
  }, [chartPoints]);

  const recUpper = String(analysis?.recommendation || '').toUpperCase();
  const recBadgeClass =
    recUpper.includes('BUY')
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
      : recUpper.includes('HOLD')
      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto glass-panel-glow rounded-3xl border border-emerald-500/30 bg-[#FAFBF7] dark:bg-slate-950/95 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-emerald-900/10 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                {getIcon('TrendingUp', { size: 20 })}
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#0F2419] dark:text-white">
                  Live Stock Market Analyzer (DSE / LankaBangla)
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Live n8n Workflow (JrqKA0O8xdqNgBd3) • OHLCV Scraper + OpenRouter AI Analyst
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#F4F7F0] dark:bg-white/10 hover:bg-emerald-500/15 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close Stock Analyzer"
            >
              {getIcon('X', { size: 18 })}
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Query Form */}
            <form onSubmit={(e) => handleAnalyze(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                    DSE Ticker Symbol *
                  </label>
                  <input
                    type="text"
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                    placeholder="e.g. ACI"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-sm font-mono font-bold text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-xs font-mono text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-emerald-900/15 dark:border-white/10 text-xs font-mono text-[#0F2419] dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white font-display font-bold text-xs shadow-lg shadow-emerald-700/20 hover:opacity-95 transition-opacity disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {loading ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>{elapsedSec}s</span>
                      </>
                    ) : (
                      <>
                        {getIcon('Sparkles', { size: 14 })}
                        <span>Analyze</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick Tickers */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Quick Tickers:
                </span>
                {QUICK_TICKERS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    disabled={loading}
                    onClick={() => handleAnalyze(undefined, t)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors cursor-pointer ${
                      symbol === t
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-[#F4F7F0] dark:bg-white/5 text-slate-700 dark:text-slate-300 border-emerald-900/10 dark:border-white/10 hover:border-emerald-500/40'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </form>

            {loading && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs font-mono text-emerald-800 dark:text-emerald-300 flex items-center gap-3">
                <span className="w-4 h-4 border-2 border-emerald-600/30 border-t-emerald-600 rounded-full animate-spin shrink-0" />
                <span>
                  Fetching live LankaBangla OHLCV price archive for <strong>{symbol}</strong> and running AI Stock Analyst ({elapsedSec}s elapsed, typically 30–55s)...
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-mono text-rose-700 dark:text-rose-300 space-y-1.5">
                <p>{errorMsg}</p>
                <p className="text-[11px] font-sans opacity-85">{FREE_TIER_DEMO_NOTICE}</p>
              </div>
            )}

            {/* Results */}
            {analysis && (
              <div className="space-y-5">
                {/* Summary Banner */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/70 border border-emerald-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <span className="font-display font-extrabold text-2xl text-[#0F2419] dark:text-white">
                        {analysis.ticker || analysis.stock || symbol}
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-mono font-bold border ${recBadgeClass}`}
                      >
                        {analysis.recommendation || 'N/A'}
                      </span>
                      {analysis.confidence !== undefined && (
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {analysis.confidence}% confidence
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      Trend: <strong className="text-[#0F2419] dark:text-slate-200">{analysis.market_trend}</strong> • Momentum:{' '}
                      <strong className="text-[#0F2419] dark:text-slate-200">{analysis.momentum}</strong> • Risk:{' '}
                      <strong className="text-[#0F2419] dark:text-slate-200">{analysis.risk_level}</strong> ({totalRecords} records)
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 block">
                      Current Price (BDT)
                    </span>
                    <span className="font-display font-extrabold text-2xl text-emerald-700 dark:text-emerald-400">
                      {analysis.current_price ?? '—'}
                    </span>
                  </div>
                </div>

                {/* Price Chart */}
                {chartGeometry && (
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-emerald-900/10 dark:border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-[#0F2419] dark:text-white uppercase">
                        Close Price History ({chartPoints.length} trading days)
                      </span>
                      {hoveredIdx !== null && chartGeometry.coords[hoveredIdx] && (
                        <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300">
                          {chartGeometry.coords[hoveredIdx].point.date}: Close{' '}
                          <strong>{chartGeometry.coords[hoveredIdx].point.close}</strong> (H:{' '}
                          {chartGeometry.coords[hoveredIdx].point.high} / L:{' '}
                          {chartGeometry.coords[hoveredIdx].point.low})
                        </span>
                      )}
                    </div>
                    <svg
                      viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                      className="w-full h-48 overflow-visible"
                      onMouseLeave={() => setHoveredIdx(null)}
                    >
                      <defs>
                        <linearGradient id="stockAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      <path d={chartGeometry.areaPath} fill="url(#stockAreaGrad)" />
                      <path
                        d={chartGeometry.linePath}
                        fill="none"
                        stroke="#059669"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {chartGeometry.coords.map((c, idx) => (
                        <circle
                          key={c.point.date + idx}
                          cx={c.x}
                          cy={c.y}
                          r={hoveredIdx === idx ? 5 : 2.5}
                          fill={hoveredIdx === idx ? '#047857' : '#10B981'}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIdx(idx)}
                        />
                      ))}
                    </svg>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                      <span>{chartPoints[0]?.date}</span>
                      <span>
                        Range: {chartGeometry.min} – {chartGeometry.max} BDT
                      </span>
                      <span>{chartPoints[chartPoints.length - 1]?.date}</span>
                    </div>
                  </div>
                )}

                {/* Trade Levels */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { label: 'Entry Zone', value: analysis.entry_zone },
                    { label: 'Stop Loss', value: analysis.stop_loss },
                    { label: 'Target 1', value: analysis.target_1 },
                    { label: 'Target 2', value: analysis.target_2 },
                    { label: 'Risk / Reward', value: analysis.risk_reward },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="p-3 rounded-xl bg-[#F4F7F0] dark:bg-white/5 border border-emerald-900/10 dark:border-white/10"
                    >
                      <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 block">
                        {item.label}
                      </span>
                      <span className="text-xs font-bold text-[#0F2419] dark:text-white mt-0.5 block">
                        {item.value || '—'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Support & Resistance */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-emerald-900/10 dark:border-white/10">
                    <span className="text-xs font-mono uppercase text-emerald-700 dark:text-emerald-400 font-bold block mb-2">
                      Support Zones
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(analysis.support || []).map((s, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-emerald-900/10 dark:border-white/10">
                    <span className="text-xs font-mono uppercase text-rose-700 dark:text-rose-400 font-bold block mb-2">
                      Resistance Zones
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(analysis.resistance || []).map((r, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono bg-rose-500/10 text-rose-800 dark:text-rose-300 border border-rose-500/20"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Technical Summary & Key Reasons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-emerald-900/10 dark:border-white/10 space-y-2">
                    <h4 className="text-xs font-mono uppercase font-bold text-[#0F2419] dark:text-white">
                      Technical &amp; Fundamental Summary
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {analysis.technical_summary}
                    </p>
                    {analysis.fundamental_summary && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-emerald-900/10 dark:border-white/5">
                        {analysis.fundamental_summary}
                      </p>
                    )}
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-emerald-900/10 dark:border-white/10 space-y-2">
                    <h4 className="text-xs font-mono uppercase font-bold text-[#0F2419] dark:text-white">
                      Key Reasons
                    </h4>
                    <ul className="space-y-1.5">
                      {(analysis.key_reasons || []).map((reason, i) => (
                        <li key={i} className="text-xs text-slate-600 dark:text-slate-300 flex gap-2">
                          <span className="text-emerald-600 dark:text-emerald-400 shrink-0">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {analysis.warning && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-amber-800 dark:text-amber-300">
                    <strong>Note:</strong> {analysis.warning}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
