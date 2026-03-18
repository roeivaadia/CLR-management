'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { FarmField } from '@/types/farm';
import { loadFarms, deleteFarm } from '@/lib/farmStorage';
import { pushHistory, loadHistory, getTrend, Trend } from '@/lib/trendEngine';
import { TrendBadge } from '@/components/TrendBadge';

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
type FilterLevel = 'ALL' | RiskLevel;

type FieldAnalysis = {
  risk: {
    rawValue: number;
    riskScore: number;
    level: RiskLevel;
    explanation: string[];
    mainFactor: string;
  };
  recommendations: string[];
};

type FieldState = {
  field: FarmField;
  analysis: FieldAnalysis | null;
  trend: Trend | null;
  loading: boolean;
  error: string | null;
};

const levelOrder: Record<RiskLevel, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

const levelStyle: Record<
  RiskLevel,
  { bg: string; border: string; textColor: string; badge: string; priorityLabel: string }
> = {
  HIGH: {
    bg: 'bg-red-50',
    border: 'border-red-300',
    textColor: 'text-red-700',
    badge: 'bg-red-600',
    priorityLabel: 'Highest priority',
  },
  MEDIUM: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    textColor: 'text-yellow-600',
    badge: 'bg-yellow-500',
    priorityLabel: 'Monitor closely',
  },
  LOW: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    textColor: 'text-green-700',
    badge: 'bg-green-600',
    priorityLabel: 'Low urgency',
  },
};

const FILTERS: { label: string; value: FilterLevel }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'High', value: 'HIGH' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'Low', value: 'LOW' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [fields, setFields] = useState<FieldState[]>([]);
  const [filter, setFilter] = useState<FilterLevel>('ALL');

  const runAnalysis = useCallback(async (field: FarmField): Promise<Partial<FieldState>> => {
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat: field.lat, lon: field.lon, fieldSize: field.fieldSize }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Request failed');
      const history = pushHistory((data as FieldAnalysis).risk.riskScore, field.id);
      return {
        analysis: data as FieldAnalysis,
        trend: getTrend(history),
        loading: false,
        error: null,
      };
    } catch (err) {
      return { loading: false, error: err instanceof Error ? err.message : 'Failed' };
    }
  }, []);

  const refreshField = useCallback(
    async (id: string) => {
      setFields((prev) =>
        prev.map((s) => (s.field.id === id ? { ...s, loading: true, error: null } : s)),
      );
      const target = fields.find((s) => s.field.id === id);
      if (!target) return;
      const update = await runAnalysis(target.field);
      setFields((prev) => prev.map((s) => (s.field.id === id ? { ...s, ...update } : s)));
    },
    [fields, runAnalysis],
  );

  const handleDelete = useCallback(
    (id: string) => {
      const updated = deleteFarm(id);
      setFields((prev) => prev.filter((s) => s.field.id !== id));
      if (updated.length === 0) router.replace('/setup');
    },
    [router],
  );

  useEffect(() => {
    const farms = loadFarms();
    if (farms.length === 0) {
      router.replace('/setup');
      return;
    }
    const initial: FieldState[] = farms.map((field) => ({
      field,
      analysis: null,
      trend: getTrend(loadHistory(field.id)),
      loading: true,
      error: null,
    }));
    setFields(initial);
    farms.forEach(async (field) => {
      const update = await runAnalysis(field);
      setFields((prev) => prev.map((s) => (s.field.id === field.id ? { ...s, ...update } : s)));
    });
  }, [router, runAnalysis]);

  // Derived stats
  const analyzed = fields.filter((s) => s.analysis);
  const highCount = analyzed.filter((s) => s.analysis!.risk.level === 'HIGH').length;
  const avgScore =
    analyzed.length > 0
      ? analyzed.reduce((sum, s) => sum + s.analysis!.risk.riskScore, 0) / analyzed.length
      : null;

  // Sort: HIGH → MEDIUM → LOW, then by score descending
  const sorted = useMemo(
    () =>
      [...fields].sort((a, b) => {
        const la = a.analysis?.risk.level;
        const lb = b.analysis?.risk.level;
        if (!la && !lb) return 0;
        if (!la) return 1;
        if (!lb) return -1;
        const orderDiff = levelOrder[la] - levelOrder[lb];
        if (orderDiff !== 0) return orderDiff;
        return b.analysis!.risk.riskScore - a.analysis!.risk.riskScore;
      }),
    [fields],
  );

  const filtered =
    filter === 'ALL' ? sorted : sorted.filter((s) => s.analysis?.risk.level === filter);

  // First HIGH field gets the "Highest priority" emphasis
  const topHighId = sorted.find((s) => s.analysis?.risk.level === 'HIGH')?.field.id ?? null;

  return (
    <main className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-green-800 px-5 pb-6 pt-8 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Coffee Guard</p>
        <h1 className="mt-1 text-2xl font-bold">My Fields</h1>
        <p className="mt-1 text-sm opacity-80">
          {fields.length} field{fields.length !== 1 ? 's' : ''}
          {highCount > 0 && ` · ${highCount} high risk 🚨`}
        </p>
      </div>

      <div className="mx-auto max-w-md space-y-4 px-4 py-5">
        {/* Summary stats */}
        {fields.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-white p-3 text-center shadow-sm">
              <p className="text-2xl font-black text-gray-800">{fields.length}</p>
              <p className="mt-0.5 text-xs text-gray-400">Total Fields</p>
            </div>
            <div className="rounded-2xl bg-white p-3 text-center shadow-sm">
              <p
                className={`text-2xl font-black ${highCount > 0 ? 'text-red-600' : 'text-gray-800'}`}
              >
                {highCount}
              </p>
              <p className="mt-0.5 text-xs text-gray-400">High Risk</p>
            </div>
            <div className="rounded-2xl bg-white p-3 text-center shadow-sm">
              <p className="text-2xl font-black text-gray-800">
                {avgScore !== null ? avgScore.toFixed(0) : '—'}
              </p>
              <p className="mt-0.5 text-xs text-gray-400">Avg Score</p>
            </div>
          </div>
        )}

        {/* Filter bar */}
        <div className="flex gap-2">
          {FILTERS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                filter === value
                  ? 'bg-green-700 text-white shadow-sm'
                  : 'bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Add field CTA */}
        <button
          onClick={() => router.push('/setup')}
          className="w-full rounded-xl border-2 border-dashed border-green-400 bg-white py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50 active:scale-95"
        >
          + Add New Field
        </button>

        {/* No results for filter */}
        {filtered.length === 0 && fields.length > 0 && (
          <p className="text-center text-sm text-gray-400">No fields match this filter.</p>
        )}

        {/* Field cards */}
        {filtered.map(({ field, analysis, trend, loading, error }) => {
          const risk = analysis?.risk;
          const config = risk ? levelStyle[risk.level] : null;
          const isTopHigh = field.id === topHighId;

          return (
            <div
              key={field.id}
              className={`overflow-hidden rounded-2xl bg-white ${
                isTopHigh ? 'shadow-md ring-2 ring-red-400' : 'shadow-sm'
              }`}
            >
              {/* Priority label strip */}
              {config && (
                <div className={`px-5 pt-3 pb-0`}>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-widest ${config.textColor} opacity-70`}
                  >
                    {isTopHigh && risk?.level === 'HIGH'
                      ? '🚨 Highest priority'
                      : config.priorityLabel}
                  </span>
                </div>
              )}

              {/* Card header */}
              <div className="px-5 pt-1.5 pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-gray-900">{field.fieldName}</p>
                    <p className="text-xs text-gray-400">
                      {field.farmerName} · {field.fieldSize} ha
                    </p>
                  </div>
                  {risk && config && (
                    <div
                      className={`inline-flex flex-col items-center rounded-xl px-3 py-1.5 text-white ${config.badge}`}
                    >
                      <span className="text-lg font-black leading-none">
                        {risk.riskScore.toFixed(0)}
                      </span>
                      <span className="text-[10px] opacity-80">/ 100</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Loading */}
              {loading && (
                <div className="px-5 pb-3">
                  <p className="text-xs text-gray-400">⏳ Analyzing...</p>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="mx-5 mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                  ⚠️ {error}
                </div>
              )}

              {/* Risk row */}
              {risk && config && (
                <div
                  className={`mx-5 mb-3 rounded-xl border px-4 py-3 ${config.bg} ${config.border}`}
                >
                  <div className="flex items-center justify-between">
                    <p className={`text-sm font-bold ${config.textColor}`}>
                      {risk.level === 'HIGH' && '🚨 '}
                      {risk.level}
                    </p>
                    {trend && <TrendBadge trend={trend} level={risk.level} />}
                  </div>
                  <p className={`mt-1 text-xs opacity-70 ${config.textColor} capitalize`}>
                    Main driver: {risk.mainFactor}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 border-t border-gray-100 px-5 py-3">
                <button
                  onClick={() => router.push(`/map?fieldId=${field.id}`)}
                  className="flex-1 rounded-lg bg-green-700 py-2 text-xs font-bold text-white transition hover:bg-green-600"
                >
                  🗺 View on Map
                </button>
                <button
                  onClick={() => refreshField(field.id)}
                  disabled={loading}
                  className="flex-1 rounded-lg border border-gray-200 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  {loading ? '⏳' : '🔄 Refresh'}
                </button>
                <button
                  onClick={() => handleDelete(field.id)}
                  className="rounded-lg border border-red-100 px-3 py-2 text-xs font-bold text-red-400 transition hover:bg-red-50"
                >
                  🗑
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
