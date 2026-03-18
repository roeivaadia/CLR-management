import { WeatherData } from '@/types/weather';

type FieldSize = 'small' | 'medium' | 'large';

function classify(fieldSize: number): FieldSize {
  if (fieldSize < 5) return 'small';
  if (fieldSize <= 20) return 'medium';
  return 'large';
}

const highRisk: Record<FieldSize, string[]> = {
  small: [
    'Manually inspect all plants',
    'Apply targeted fungicide treatment',
    'Avoid overhead irrigation',
    'Increase field ventilation (pruning/shade control)',
  ],
  medium: [
    'Spray fungicide in affected zones',
    'Increase monitoring frequency',
    'Avoid overhead irrigation',
    'Increase field ventilation (pruning/shade control)',
  ],
  large: [
    'Deploy full-field fungicide spraying',
    'Consider drone or automated spraying',
    'Prioritize high-risk zones',
    'Avoid overhead irrigation',
  ],
};

const mediumRisk: Record<FieldSize, string[]> = {
  small: [
    'Check plants every 2–3 days',
    'Look for spots on leaves',
    'Apply spot treatment if symptoms appear',
    'Improve airflow between plants',
  ],
  medium: [
    'Monitor affected zones every 2–3 days',
    'Check leaves for early symptoms',
    'Prepare targeted fungicide for problem areas',
    'Improve airflow between plants',
  ],
  large: [
    'Schedule field-wide monitoring checks',
    'Check leaves for early symptoms',
    'Prepare fungicide for field-wide use if conditions worsen',
    'Improve airflow between plants',
  ],
};

const lowRisk: Record<FieldSize, string[]> = {
  small: ['No action needed today', 'Check plants weekly', 'Keep up regular field care'],
  medium: [
    'No immediate action required',
    'Continue weekly zone monitoring',
    'Maintain good agricultural practices',
  ],
  large: [
    'No immediate action required',
    'Maintain scheduled field monitoring',
    'Maintain good agricultural practices',
  ],
};

export function getRecommendations(
  level: 'LOW' | 'MEDIUM' | 'HIGH',
  data: WeatherData,
  fieldSize: number = 0,
): string[] {
  const size = classify(fieldSize);

  if (level === 'HIGH') return highRisk[size];
  if (level === 'MEDIUM') return mediumRisk[size];
  return lowRisk[size];
}
