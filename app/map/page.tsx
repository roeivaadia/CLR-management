'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { FarmField } from '@/types/farm';
import { loadFarms } from '@/lib/farmStorage';
import { pushHistory, loadHistory, getTrend, Trend } from '@/lib/trendEngine';
import { TrendBadge } from '@/components/TrendBadge';
import { FieldMarker, RiskLevel } from '@/components/FieldMap';

const FieldMap = dynamic(() => import('@/components/FieldMap'), { ssr: false });

const LEGEND = [
  { color: 'bg-green-600', label: 'Low risk' },
  { color: 'bg-amber-500', label: 'Medium risk' },
  { color: 'bg-red-600', label: 'High risk' },
] as const;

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
};

const levelStyle: Record<RiskLevel, { bg: string; border: string; textColor: string }> = {
  LOW: { bg: 'bg-green-50', border: 'border-green-200', textColor: 'text-green-700' },
  MEDIUM: { bg: 'bg-yellow-50', border: 'border-yellow-200', textColor: 'text-yellow-700' },
  HIGH: { bg: 'bg-red-50', border: 'border-red-300', textColor: 'text-red-700' },
};

function MapPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fieldIdParam = searchParams.get('fieldId');

  const [fieldStates, setFieldStates] = useState<FieldState[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(fieldIdParam);
  const [globalError, setGlobalError] = useState<string | null>(null);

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
      return { analysis: data as FieldAnalysis, trend: getTrend(history), loading: false };
    } catch {
      return { loading: false };
    }
  }, []);

  const refreshAll = useCallback(
    (farms: FarmField[]) => {
      farms.forEach(async (field) => {
        const update = await runAnalysis(field);
        setFieldStates((prev) =>
          prev.map((s) => (s.field.id === field.id ? { ...s, ...update } : s)),
        );
      });
    },
    [runAnalysis],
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
    }));
    setFieldStates(initial);

    if (!selectedId) setSelectedId(fieldIdParam ?? farms[0].id);

    refreshAll(farms);
  }, [router, fieldIdParam, selectedId, refreshAll]);

  const selectedState =
    fieldStates.find((s) => s.field.id === selectedId) ?? fieldStates[0] ?? null;

  const markers: FieldMarker[] = fieldStates
    .filter((s) => s.analysis)
    .map((s) => ({
      field: s.field,
      level: s.analysis!.risk.level,
      riskScore: s.analysis!.risk.riskScore,
    }));

  const centerField = selectedState?.field ?? fieldStates[0]?.field;
  const risk = selectedState?.analysis?.risk ?? null;
  const config = risk ? levelStyle[risk.level] : null;

  return (
    <main className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-green-800 px-5 pb-5 pt-8 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Coffee Guard</p>
        <h1 className="mt-1 text-2xl font-bold">Field Map</h1>
        <p className="mt-1 text-sm opacity-80">
          {fieldStates.length} field{fieldStates.length !== 1 ? 's' : ''} monitored
        </p>
      </div>

      <div className="mx-auto max-w-md space-y-4 px-4 py-5">
        {/* Map */}
        <div className="overflow-hidden rounded-2xl shadow-sm">
          <div className="h-72">
            {centerField ? (
              <FieldMap
                markers={markers}
                centerLat={centerField.lat}
                centerLon={centerField.lon}
                onSelect={setSelectedId}
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-white">
                <p className="text-sm text-gray-400">
                  {fieldStates.some((s) => s.loading) ? '⏳ Loading map...' : '📍 No fields found'}
                </p>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-5 bg-white px-4 py-2.5">
            {LEGEND.map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className={`h-3 w-3 rounded-full ${color}`} />
                <span className="text-xs text-gray-500">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Field selector (when multiple fields) */}
        {fieldStates.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {fieldStates.map(({ field, analysis }) => {
              const lvl = analysis?.risk.level;
              const isSelected = field.id === selectedId;
              return (
                <button
                  key={field.id}
                  onClick={() => setSelectedId(field.id)}
                  className={`flex-shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-green-600 bg-green-700 text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {field.fieldName}
                  {lvl === 'HIGH' && ' 🚨'}
                </button>
              );
            })}
          </div>
        )}

        {/* Global error */}
        {globalError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            ⚠️ {globalError}
          </div>
        )}

        {/* Selected field info card */}
        {selectedState && (
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="mb-3 text-sm font-bold text-gray-800">Field Info</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-gray-400">Farmer Name</dt>
                <dd className="font-semibold text-gray-800">{selectedState.field.farmerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-400">Field Name</dt>
                <dd className="font-semibold text-gray-800">{selectedState.field.fieldName}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-400">Field Size (ha)</dt>
                <dd className="font-semibold text-gray-800">{selectedState.field.fieldSize}</dd>
              </div>
              {risk && config && (
                <>
                  <div>
                    <dt className="text-xs text-gray-400">Risk Level</dt>
                    <dd className={`font-bold ${config.textColor}`}>
                      {risk.level === 'HIGH' && '🚨 '}
                      {risk.level}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-400">Current Risk Score</dt>
                    <dd className="font-semibold text-gray-800">
                      {risk.riskScore.toFixed(0)} / 100
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-400">Main Risk Driver</dt>
                    <dd className="font-semibold capitalize text-gray-800">{risk.mainFactor}</dd>
                  </div>
                </>
              )}
            </dl>

            {selectedState.trend && risk && (
              <div className="mt-4">
                <TrendBadge trend={selectedState.trend} level={risk.level} />
              </div>
            )}

            {selectedState.loading && (
              <p className="mt-3 text-xs text-gray-400">⏳ Fetching latest data...</p>
            )}
          </div>
        )}

        {/* Why this risk */}
        {risk && (
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-gray-800">Why this risk?</p>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold capitalize text-gray-500">
                {risk.mainFactor}
              </span>
            </div>
            <ul className="space-y-2">
              {risk.explanation.map((line) => (
                <li key={line} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="mt-0.5 text-blue-400">•</span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Risk badge */}
        {risk && config && (
          <div
            className={`rounded-2xl border-2 p-4 text-center shadow-sm ${config.bg} ${config.border}`}
          >
            <p
              className={`text-xs font-bold uppercase tracking-widest opacity-60 ${config.textColor}`}
            >
              Current Risk
            </p>
            <p className={`mt-1 text-3xl font-black ${config.textColor}`}>
              {risk.level === 'HIGH' && '🚨 '}
              {risk.level}
            </p>
            <p className={`mt-1 text-sm ${config.textColor}`}>{risk.riskScore.toFixed(0)} / 100</p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={() => {
              const farms = loadFarms();
              setGlobalError(null);
              setFieldStates((prev) => prev.map((s) => ({ ...s, loading: true })));
              refreshAll(farms);
            }}
            disabled={fieldStates.some((s) => s.loading)}
            className="w-full rounded-xl bg-green-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-600 active:scale-95 disabled:opacity-60"
          >
            {fieldStates.some((s) => s.loading) ? '⏳ Analyzing...' : '🔄 Refresh Map Analysis'}
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full rounded-xl border border-gray-300 bg-white py-3 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50 active:scale-95"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </main>
  );
}

// useSearchParams requires Suspense boundary in Next.js App Router
export default function MapPage() {
  return (
    <Suspense>
      <MapPageInner />
    </Suspense>
  );
}
