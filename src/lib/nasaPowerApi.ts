/**
 * NASA POWER API Client (Prediction Of Worldwide Energy Resources)
 * Official free NASA agricultural weather service API.
 * Endpoint: https://power.larc.nasa.gov/api/temporal/daily/point
 *
 * Honesty rules:
 *  - NASA marks missing data with the fill value -999. Every parameter
 *    is filtered independently (the old code filtered only T2M, so the
 *    screen could show -999% humidity). A value of -999 is NEVER shown.
 *  - There is no fabricated "baseline" fallback. If NASA has no valid
 *    data, fields come back null and the UI says "unavailable" — a made-up
 *    31°C is worse than no number.
 *  - Daily data lags by several days, so the query window is 14 days
 *    and each parameter takes its most recent valid day.
 */

export interface WeatherData {
  tempC: number | null;        // Temperature at 2M (°C)
  humidityPct: number | null;  // Relative Humidity at 2M (%)
  rainfallMm: number | null;   // Daily Precipitation (mm)
  windKmh: number | null;      // Wind Speed at 2M (km/h)
  source: 'NASA POWER';
  locationName: string;
  fetchedAt: string;
}

// Dhaka, Bangladesh coordinates (fallback when no location is supplied;
// callers normally pass the user's detected coordinates)
const DEFAULT_LAT = 23.8103;
const DEFAULT_LON = 90.4125;

const FILL = -999;

function formatDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}

/** Most recent non-fill value in a NASA parameter map, or null. */
function latestValid(series: Record<string, number> | undefined): number | null {
  if (!series) return null;
  const dates = Object.keys(series).sort().reverse();
  for (const d of dates) {
    const v = series[d];
    if (typeof v === 'number' && v !== FILL && Number.isFinite(v)) return v;
  }
  return null;
}

/**
 * Fetches daily agricultural weather from NASA POWER.
 * Returns null when the request fails or NASA has no valid data at all.
 */
export async function fetchNasaPowerWeather(
  lat: number = DEFAULT_LAT,
  lon: number = DEFAULT_LON,
  locationName: string = 'DHAKA'
): Promise<WeatherData | null> {
  const today = new Date();
  const start = new Date();
  start.setDate(today.getDate() - 14);

  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,RH2M,PRECTOTCORR,WS2M&community=AG&longitude=${lon}&latitude=${lat}&start=${formatDate(start)}&end=${formatDate(today)}&format=JSON`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) return null;

    const data = await response.json();
    const params = data?.properties?.parameter;
    if (!params) return null;

    const temp = latestValid(params.T2M);
    const humidity = latestValid(params.RH2M);
    const rain = latestValid(params.PRECTOTCORR);
    const wind = latestValid(params.WS2M);

    if (temp === null && humidity === null && rain === null && wind === null) {
      return null;
    }

    return {
      tempC: temp !== null ? Math.round(temp) : null,
      humidityPct: humidity !== null ? Math.round(humidity) : null,
      rainfallMm: rain !== null ? Math.max(0, Math.round(rain * 10) / 10) : null,
      windKmh: wind !== null ? Math.round(wind * 3.6) : null,
      source: 'NASA POWER',
      locationName: locationName.toUpperCase(),
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
