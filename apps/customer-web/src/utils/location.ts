export interface UserLocation {
  label: string; // e.g. "Jewar, Uttar Pradesh" or "Greater Noida, UP"
  lat: number;
  lng: number;
  distanceKm: number;
  isServiceable: boolean;
  source: 'DEFAULT' | 'GPS' | 'PRESET';
}

// Hindustan Chicken, Main Market Road, Jewar, Uttar Pradesh
export const RESTAURANT_COORDS = {
  lat: 28.1286,
  lng: 77.5567,
};

/** Haversine distance in km with a 1.25x road-route estimate factor */
export function calculateEstimatedRoadKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightKm = R * c;
  return Math.round(straightKm * 1.25 * 10) / 10;
}

export async function reverseGeocodePlace(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14`
    );
    if (!res.ok) throw new Error('Geocoding failed');
    const data = await res.json();
    const addr = data.address || {};
    const place =
      addr.suburb ||
      addr.neighbourhood ||
      addr.town ||
      addr.city ||
      addr.village ||
      addr.county ||
      'Current Location';
    const state = addr.state ? `, ${addr.state}` : '';
    return `${place}${state}`;
  } catch {
    return `GPS (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
  }
}
