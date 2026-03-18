'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { WeatherData } from '@/types/weather';
import { FarmProfile } from '@/types/farm';
import { pushHistory, loadHistory, getTrend, Trend } from '@/lib/trendEngine';
import { TrendBadge } from '@/components/TrendBadge';

const STORAGE_KEY = 'coffee_farm_profile';

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

type PredictResult = {
  weather: WeatherData;
  risk: {
    rawValue: number;
    riskScore: number;
    level: RiskLevel;
    explanation: string[];
    mainFactor: string;
  };
  recommendations: string[];
};

async function fetchPrediction(
  lat: string,
  lon: string,
  fieldSize: string,
): Promise<PredictResult> {
  const res = await fetch('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lat, lon, fieldSize: Number(fieldSize) || 0 }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Request failed');
  return data as PredictResult;
}

const riskConfig: Record<
  RiskLevel,
  {
    bg: string;
    border: string;
    text: string;
    badge: string;
    summary: string;
    explanation: string;
    icon: string;
  }
> = {
  LOW: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    badge: 'bg-green-600',
    summary: 'Conditions are currently stable.',
    explanation: 'Temperature and humidity are within safe limits.',
    icon: '',
  },
  MEDIUM: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    badge: 'bg-yellow-500',
    summary: 'Risk is rising. Monitor closely.',
    explanation: 'Humidity levels are elevated and may encourage disease spread.',
    icon: '',
  },
  HIGH: {
    bg: 'bg-red-50',
    border: 'border-red-300',
    text: 'text-red-800',
    badge: 'bg-red-600',
    summary: 'High disease risk. Take action now.',
    explanation: 'High humidity and temperature are increasing disease risk.',
    icon: '🚨',
  },
};

const recommendationIcons: Record<string, string> = {
  'Apply fungicide treatment immediately': '🧴',
  'Increase field ventilation (pruning/shade control)': '🌿',
  'Inspect plants daily for spread': '🔍',
  'Avoid overhead irrigation': '💧',
  'Monitor plants every 2–3 days': '📅',
  'Check leaves for early symptoms': '🍃',
  'Improve airflow between plants': '💨',
  'Prepare fungicide if conditions worsen': '⚠️',
  'No immediate action required': '✅',
  'Continue weekly monitoring': '📋',
  'Maintain good agricultural practices': '🌱',
};

const simplifyRecommendation: Record<string, string> = {
  'Apply fungicide treatment immediately': 'Spray fungicide now',
  'Increase field ventilation (pruning/shade control)': 'Prune for better airflow',
  'Inspect plants daily for spread': 'Check plants every day',
  'Avoid overhead irrigation': 'Stop overhead watering',
  'Monitor plants every 2–3 days': 'Check plants every 2–3 days',
  'Check leaves for early symptoms': 'Look for spots on leaves',
  'Improve airflow between plants': 'Open up plant spacing',
  'Prepare fungicide if conditions worsen': 'Have fungicide ready',
  'No immediate action required': 'No action needed today',
  'Continue weekly monitoring': 'Check weekly as normal',
  'Maintain good agricultural practices': 'Keep up regular field care',
};

function todayLabel(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

const weatherMetrics = (w: WeatherData): [string, string, string][] => [
  ['🌡️', 'Temp Max', `${w.tmax} °C`],
  ['🌡️', 'Temp Min', `${w.tmin} °C`],
  ['🌡️', 'Temp Avg', `${w.tavg} °C`],
  ['💧', 'Humidity Min', `${w.humidityMin}%`],
  ['💧', 'Humidity Avg', `${w.humidityAvg}%`],
  ['🌧️', 'Precipitation', `${w.precipitation} mm`],
];

export default function FarmerRiskPage() {
  const router = useRouter();
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [profile, setProfile] = useState<FarmProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [trend, setTrend] = useState<Trend | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      router.replace('/setup');
      return;
    }
    const parsed = JSON.parse(stored) as FarmProfile;
    setProfile(parsed);
    setTrend(getTrend(loadHistory()));
    setLat(parsed.lat);
    setLon(parsed.lon);
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const data = await fetchPrediction(lat, lon, profile?.fieldSize ?? '0');
      setResult(data);
      const history = pushHistory(data.risk.riskScore);
      setTrend(getTrend(history));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  const risk = result?.risk;
  const config = risk ? riskConfig[risk.level] : null;

  return (
    <main className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-green-800 px-5 pb-6 pt-8 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Coffee Guard</p>
        <h1 className="mt-1 text-2xl font-bold">Disease Risk Check</h1>
        {profile ? (
          <p className="mt-1 text-sm opacity-80">
            {profile.fieldName} · {profile.farmerName}
          </p>
        ) : (
          <p className="mt-1 text-sm opacity-80">
            Check coffee leaf rust risk for your field location.
          </p>
        )}
      </div>

      <div className="mx-auto max-w-md space-y-4 px-4 py-5">
        {/* Input form */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="mb-4 text-sm font-semibold text-gray-700">Field Location</p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-gray-500">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  placeholder="e.g. 6.8"
                  required
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-gray-500">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={lon}
                  onChange={(e) => setLon(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  placeholder="e.g. 36.8"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-green-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-600 active:scale-95 disabled:opacity-60"
            >
              {loading ? '⏳ Checking conditions...' : '🔍 Analyze Field Risk'}
            </button>
          </form>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>
        )}

        {/* Risk card */}
        {result && config && (
          <>
            {/* Field status header */}
            <div className="px-1">
              <p className="text-base font-bold text-gray-800">Today&apos;s Field Status</p>
              <p className="text-xs text-gray-400">Based on recent weather conditions</p>
            </div>

            <div className={`rounded-2xl border-2 p-5 shadow-sm ${config.bg} ${config.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={`text-xs font-bold uppercase tracking-widest opacity-60 ${config.text}`}
                  >
                    Risk Level
                  </p>
                  <p className={`mt-1 text-4xl font-black ${config.text}`}>
                    {config.icon && <span className="mr-1">{config.icon}</span>}
                    {risk!.level}
                  </p>
                  <p className={`mt-1 text-sm font-medium ${config.text}`}>{config.summary}</p>
                  <p className={`mt-1 text-xs opacity-70 ${config.text}`}>{config.explanation}</p>
                  {trend && (
                    <div className="mt-2">
                      <TrendBadge trend={trend} />
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div
                    className={`inline-flex flex-col items-center rounded-2xl px-4 py-2 text-white ${config.badge}`}
                  >
                    <span className="text-2xl font-black">{risk!.riskScore.toFixed(0)}</span>
                    <span className="text-xs font-semibold opacity-80">/ 100</span>
                  </div>
                </div>
              </div>
              <div
                className={`mt-3 flex items-center justify-between text-xs opacity-50 ${config.text}`}
              >
                <span>model output: {risk!.rawValue.toFixed(2)}</span>
                <span>Last updated: {todayLabel()}</span>
              </div>
            </div>

            {/* AI Explanation */}
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-gray-800">Why this risk level?</p>
                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">
                  Main driver: {risk!.mainFactor}
                </span>
              </div>
              <ul className="space-y-2">
                {risk!.explanation.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="mt-0.5 text-blue-400">•</span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="mb-3 text-sm font-bold text-gray-800">Recommended Actions</p>
              <ul className="space-y-2">
                {result.recommendations.map((rec) => (
                  <li
                    key={rec}
                    className="flex items-start gap-3 rounded-xl bg-gray-50 px-3 py-2.5"
                  >
                    <span className="text-lg leading-none">{recommendationIcons[rec] ?? '📌'}</span>
                    <span className="text-sm font-medium text-gray-700">
                      {simplifyRecommendation[rec] ?? rec}
                    </span>
                  </li>
                ))}
              </ul>
              <button className="mt-4 w-full rounded-xl border border-green-700 py-2.5 text-sm font-bold text-green-700 transition hover:bg-green-50 active:scale-95">
                Start Treatment Now
              </button>
            </div>

            {/* Weather metrics */}
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="mb-3 text-sm font-bold text-gray-800">Today&apos;s Weather</p>
              <div className="grid grid-cols-3 gap-2">
                {weatherMetrics(result.weather).map(([icon, label, value]) => (
                  <div key={label} className="rounded-xl bg-gray-50 px-3 py-2.5 text-center">
                    <p className="text-lg">{icon}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{label}</p>
                    <p className="text-sm font-bold text-gray-800">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
