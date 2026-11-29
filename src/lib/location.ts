import * as Location from 'expo-location';

/**
 * Device Location Service
 *
 * Real GPS via expo-location — NOT IP geolocation (the previous version
 * guessed from the network address, which on mobile data lands wherever
 * the carrier's gateway is, and fails offline). Flow: foreground
 * permission → current position → reverse geocode for a place name.
 * Any failure (permission denied, GPS off, timeout) falls back to Dhaka
 * with isDetected=false so the UI can say so honestly.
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

let cached: LocationCoords | null = null;

export async function getCurrentLocation(): Promise<LocationCoords> {
  if (cached) return cached;
  try {
    let perm = await Location.getForegroundPermissionsAsync();
    if (!perm.granted && perm.canAskAgain) {
      perm = await Location.requestForegroundPermissionsAsync();
    }
    if (!perm.granted) return DEFAULT_FALLBACK_LOCATION;

    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const { latitude, longitude } = pos.coords;

    let cityName = 'LOCAL';
    let regionName = '';
    try {
      const places = await Location.reverseGeocodeAsync({ latitude, longitude });
      const place = places[0];
      if (place) {
        cityName = (place.city || place.subregion || place.region || 'LOCAL').toUpperCase();
        regionName = place.region || '';
      }
    } catch {
      // Coordinates are what matter; the name is a label.
    }

    cached = { latitude, longitude, cityName, regionName, isDetected: true };
    return cached;
  } catch {
    return DEFAULT_FALLBACK_LOCATION;
  }
}
