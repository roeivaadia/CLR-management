import { Trend } from '@/lib/trendEngine';

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

const stableLabel: Record<RiskLevel, string> = {
  HIGH: 'Risk remains high',
  MEDIUM: 'Risk is steady',
  LOW: 'Conditions remain stable',
};

function resolveLabel(trend: Trend, level?: RiskLevel): string {
  if (trend === 'stable' && level) return stableLabel[level];
  if (trend === 'increasing') return 'Risk increasing';
  if (trend === 'decreasing') return 'Risk decreasing';
  return 'Stable conditions';
}

const trendStyle: Record<Trend, { icon: string; className: string }> = {
  increasing: { icon: '📈', className: 'bg-red-100 text-red-700' },
  decreasing: { icon: '📉', className: 'bg-green-100 text-green-700' },
  stable: { icon: '➡️', className: 'bg-gray-100 text-gray-600' },
};

export function TrendBadge({ trend, level }: { trend: Trend; level?: RiskLevel }) {
  const { icon, className } = trendStyle[trend];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {icon} {resolveLabel(trend, level)}
    </span>
  );
}
