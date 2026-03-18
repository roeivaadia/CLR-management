export type RiskEntry = {
  score: number;
  timestamp: number;
};

export type Trend = 'increasing' | 'decreasing' | 'stable';

const BASE_KEY = 'riskHistory';
const MAX_ENTRIES = 7;

function historyKey(fieldId?: string): string {
  return fieldId ? `${BASE_KEY}_${fieldId}` : BASE_KEY;
}

export function loadHistory(fieldId?: string): RiskEntry[] {
  try {
    const raw = localStorage.getItem(historyKey(fieldId));
    return raw ? (JSON.parse(raw) as RiskEntry[]) : [];
  } catch {
    return [];
  }
}

export function pushHistory(score: number, fieldId?: string): RiskEntry[] {
  const history = loadHistory(fieldId);
  history.push({ score, timestamp: Date.now() });
  const trimmed = history.slice(-MAX_ENTRIES);
  localStorage.setItem(historyKey(fieldId), JSON.stringify(trimmed));
  return trimmed;
}

export function getTrend(history: RiskEntry[]): Trend {
  if (history.length < 2) return 'stable';

  const recent = history.slice(-3);
  const avgRecent = recent.reduce((s, e) => s + e.score, 0) / recent.length;

  const baseline = history.slice(-Math.min(history.length, 6), -recent.length);
  if (baseline.length === 0) {
    const delta = history[history.length - 1].score - history[history.length - 2].score;
    if (delta > 2) return 'increasing';
    if (delta < -2) return 'decreasing';
    return 'stable';
  }

  const avgBaseline = baseline.reduce((s, e) => s + e.score, 0) / baseline.length;
  const delta = avgRecent - avgBaseline;

  if (delta > 2) return 'increasing';
  if (delta < -2) return 'decreasing';
  return 'stable';
}
