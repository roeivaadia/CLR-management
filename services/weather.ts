import { WeatherData } from '@/types/weather';

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

export async function fetchWeatherMetrics(lat: number, lon: number): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    daily:
      'temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_max,relative_humidity_2m_min',
    forecast_days: '1',
    timezone: 'auto',
  });

  const res = await fetch(`${OPEN_METEO_URL}?${params}`);

  if (!res.ok) {
    throw new Error(`Weather API error: ${res.status}`);
  }

  const json = await res.json();
  const d = json.daily;

  const tmax: number = d.temperature_2m_max[0];
  const tmin: number = d.temperature_2m_min[0];
  const humidityMax: number = d.relative_humidity_2m_max[0];
  const humidityMin: number = d.relative_humidity_2m_min[0];

  return {
    tmax,
    tmin,
    tavg: (tmax + tmin) / 2,
    humidityMin,
    humidityAvg: (humidityMax + humidityMin) / 2,
    precipitation: d.precipitation_sum[0],
  };
}
