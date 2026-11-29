/**
 * Automatic Device Location Service
 * Resolves current user latitude, longitude, and city/region name.
 * Uses IP Geolocation API with fallback to Dhaka (capital baseline).
 */

export interface LocationCoords {
  latitude: number;
  longitude: number;
  cityName: string;
  regionName: string;
  isDetected: boolean;
}

export const DEFAULT_FALLBACK_LOCATION: LocationCoords = {
  latitude: 23.8103,
  longitude: 90.4125,
  cityName: 'DHAKA',
  regionName: 'Dhaka Division',
  isDetected: false,
};

/**
 * Automatically detects user location coordinates and city name.
 */
export async function getCurrentLocation(): Promise<LocationCoords> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4s timeout

    const response = await fetch('https://ip-api.com/json/?fields=status,city,regionName,lat,lon', {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Location API HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data && data.status === 'success' && data.lat && data.lon) {
      return {
        latitude: data.lat,
        longitude: data.lon,
        cityName: (data.city || 'LOCAL').toUpperCase(),
        regionName: data.regionName || '',
        isDetected: true,
      };
    }
  } catch (err) {
    console.warn('[Location Service] Detection fallback to Dhaka baseline:', err);
  }

  return DEFAULT_FALLBACK_LOCATION;
}
