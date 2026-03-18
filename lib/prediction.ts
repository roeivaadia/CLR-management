import { WeatherData } from '@/types/weather';

function model1(data: WeatherData): number {
  const raw =
    -304.78 +
    13.16 * data.tmax -
    13.91 * data.tmin -
    0.07 * data.precipitation +
    3.42 * data.humidityMin;
  return Math.max(0, Math.min(100, raw));
}

function model2(data: WeatherData): number {
  const raw = -100 + 5 * data.tavg + 2 * data.humidityAvg;
  return Math.max(0, Math.min(100, raw));
}

type Signal = { text: string; factor: string; weight: number };

function generateExplanation(
  data: WeatherData,
  score: number,
): { explanation: string[]; mainFactor: string } {
  const signals: Signal[] = [];

  if (data.humidityAvg > 75) {
    signals.push({
      text: 'High humidity significantly increases disease risk',
      factor: 'humidity',
      weight: 3,
    });
  }

  if (data.tavg >= 20 && data.tavg <= 26) {
    signals.push({
      text: 'Temperature is optimal for disease development',
      factor: 'temperature',
      weight: 2,
    });
  }

  if (data.precipitation > 5) {
    signals.push({
      text: 'Recent rainfall promotes fungal growth',
      factor: 'rainfall',
      weight: 2,
    });
  }

  if (score > 80) {
    signals.push({
      text: 'Conditions are highly favorable for disease spread',
      factor: 'overall risk',
      weight: 1,
    });
  }

  if (signals.length === 0) {
    return {
      explanation: ['No critical risk factors detected at this time'],
      mainFactor: 'none',
    };
  }

  const top = signals.reduce((a, b) => (b.weight > a.weight ? b : a));

  return {
    explanation: signals.map((s) => s.text),
    mainFactor: top.factor,
  };
}

export function calculateRisk(data: WeatherData): {
  rawValue: number;
  riskScore: number;
  level: 'LOW' | 'MEDIUM' | 'HIGH';
  explanation: string[];
  mainFactor: string;
} {
  const r1 = model1(data);
  const r2 = model2(data);

  const avg = (r1 + r2) / 2;

  let level: 'LOW' | 'MEDIUM' | 'HIGH';

  if (avg < 5) level = 'LOW';
  else if (avg < 15) level = 'MEDIUM';
  else level = 'HIGH';

  let riskScore = 0;

  if (avg < 5) {
    riskScore = avg * 4;
  } else if (avg < 15) {
    riskScore = 20 + (avg - 5) * 3;
  } else if (avg < 30) {
    riskScore = 50 + (avg - 15) * 1.5;
  } else if (avg < 60) {
    riskScore = 75 + (avg - 30) * 0.5;
  } else {
    riskScore = 90 + Math.log(avg - 59) * 3;
  }

  riskScore = Math.min(100, riskScore);

  const { explanation, mainFactor } = generateExplanation(data, riskScore);

  return { rawValue: avg, riskScore, level, explanation, mainFactor };
}
