/**
 * NASA POWER API Client (Prediction Of Worldwide Energy Resources)
 * Official free NASA agricultural weather service API.
 * Documented in ADR-005 & Section 4/15/20 of AgriVision documentation.
 * Endpoint: https://power.larc.nasa.gov/api/temporal/daily/point
 */

export interface WeatherData {
  tempC: number;        // Temperature at 2M (°C)
  humidityPct: number;  // Relative Humidity at 2M (%)
  rainfallMm: number;   // Daily Precipitation (mm)
  windKmh: number;      // Wind Speed at 2M (km/h)
  source: 'NASA POWER' | 'Cache / Baseline';
  locationName: string;
  fetchedAt: string;
}

// Dhaka, Bangladesh coordinates (fallback when no location is supplied;
// callers normally pass the user's detected coordinates)
const DEFAULT_LAT = 23.8103;
const DEFAULT_LON = 90.4125;

/**
 * Format a Date object into YYYYMMDD string for NASA POWER API.
 */
function formatDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}

/**
 * Fetches live daily agricultural weather metrics from NASA POWER API.
 * Uses community=AG and parameters T2M, RH2M, PRECTOTCORR, WS2M.
 */
export async function fetchNasaPowerWeather(
  lat: number = DEFAULT_LAT,
  lon: number = DEFAULT_LON,
  locationName: string = 'DHAKA'
): Promise<WeatherData> {
  const today = new Date();
  // NASA POWER updates daily data with ~1-2 day latency, so we query past 3 days to guarantee data
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(today.getDate() - 3);

  const startStr = formatDate(threeDaysAgo);
  const endStr = formatDate(today);

  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,RH2M,PRECTOTCORR,WS2M&community=AG&longitude=${lon}&latitude=${lat}&start=${startStr}&end=${endStr}&format=JSON`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`NASA POWER API HTTP Error ${response.status}`);
    }

    const data = await response.json();
    const params = data?.properties?.parameter;

    if (!params) {
      throw new Error('Invalid NASA POWER API response format');
    }

    // Extract the most recent non-invalid value from NASA response map
    const dates = Object.keys(params.T2M || {}).sort().reverse();
    const latestDateKey = dates.find((d) => params.T2M[d] !== -999) || dates[0];

    if (!latestDateKey) {
      throw new Error('No valid dates returned by NASA POWER API');
    }

    const tempC = Math.round(params.T2M[latestDateKey] ?? 31);
    const humidityPct = Math.round(params.RH2M[latestDateKey] ?? 82);
    const rainfallMm = Math.max(0, Math.round((params.PRECTOTCORR[latestDateKey] ?? 4) * 10) / 10);
    const windMs = params.WS2M[latestDateKey] ?? 1.67;
    const windKmh = Math.round(windMs * 3.6);

    return {
      tempC,
      humidityPct,
      rainfallMm,
      windKmh,
      source: 'NASA POWER',
      locationName: locationName.toUpperCase(),
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.warn('[NASA POWER API] Live fetch failed, using cached baseline data:', error);
    // Graceful fallback to baseline metrics
    return {
      tempC: 31,
      humidityPct: 82,
      rainfallMm: 4,
      windKmh: 6,
      source: 'Cache / Baseline',
      locationName: locationName.toUpperCase(),
      fetchedAt: new Date().toISOString(),
    };
  }
}
