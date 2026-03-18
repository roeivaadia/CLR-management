import { NextRequest, NextResponse } from 'next/server';
import { fetchWeatherMetrics } from '@/services/weather';
import { calculateRisk } from '@/lib/prediction';
import { getRecommendations } from '@/lib/recommendationEngine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lat = Number(body.lat);
    const lon = Number(body.lon);
    const fieldSize = Number(body.fieldSize) || 0;

    if (isNaN(lat) || isNaN(lon)) {
      return NextResponse.json({ error: 'Invalid lat/lon values' }, { status: 400 });
    }

    const weather = await fetchWeatherMetrics(lat, lon);
    const risk = calculateRisk(weather);

    const recommendations = getRecommendations(risk.level, weather, fieldSize);

    return NextResponse.json({ weather, risk, recommendations });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
