export const GOOGLE_ROUTE_URL =
  'https://firebasestorage.googleapis.com/v0/b/santa-tracker-firebase.appspot.com/o/route%2Fsanta_en.json?alt=media&2018b';
export const SAMPLE_SIZE = 12;
export const TIMEOUT_MS = 5000;

// Fictional demo route (not Google data); times are UTC on 24 Dec 2019.
export const offlineStops = [
  { id: 'offline-village', name: "Santa's Village", lat: 68.1, lng: 25.6, arrival: Date.UTC(2019, 11, 24, 10, 0) },
  { id: 'offline-reykjavik', name: 'Reykjavik', lat: 64.15, lng: -21.94, arrival: Date.UTC(2019, 11, 24, 12, 30) },
  { id: 'offline-london', name: 'London', lat: 51.51, lng: -0.13, arrival: Date.UTC(2019, 11, 24, 15, 45) },
  { id: 'offline-newyork', name: 'New York', lat: 40.71, lng: -74.0, arrival: Date.UTC(2019, 11, 24, 21, 5) },
  { id: 'offline-sydney', name: 'Sydney', lat: -33.87, lng: 151.21, arrival: Date.UTC(2019, 11, 25, 8, 20) },
];

export const offlineRoute = { source: 'offline', stops: offlineStops, total: offlineStops.length };

function toStop(d) {
  if (!d || typeof d !== 'object') return null;
  const { id, city, arrival, location } = d;
  const lat = location?.lat;
  const lng = location?.lng;
  const validId = (typeof id === 'string' && id !== '') || Number.isFinite(id);
  if (!validId || typeof city !== 'string' || city.trim() === '') return null;
  if (typeof arrival !== 'number' || !Number.isFinite(arrival)) return null;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;
  if (!(lat >= -90 && lat <= 90) || !(lng >= -180 && lng <= 180)) return null;
  return { id: String(id), name: city, lat, lng, arrival };
}

// Maps destinations to stops, skips invalid ones and drops the return to the start.
export function parseDestinations(data) {
  if (!data || !Array.isArray(data.destinations)) return [];
  const stops = data.destinations.map(toStop).filter(Boolean);
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (stops.length > 1 && last.lat === first.lat && last.lng === first.lng) stops.pop();
  return stops;
}

// First, last and evenly spaced stops in between.
export function sampleStops(stops, size = SAMPLE_SIZE) {
  if (stops.length <= size) return stops;
  const last = stops.length - 1;
  return Array.from({ length: size }, (_, i) => stops[Math.round((i * last) / (size - 1))]);
}

async function fetchWithTimeout(fetchFn, url, timeoutMs) {
  const controller = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('Route request timed out'));
    }, timeoutMs);
  });
  const request = (async () => {
    const response = await fetchFn(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })();
  request.catch(() => {});
  try {
    return await Promise.race([request, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

// Never rejects: any failure yields the offline route.
export async function loadRoute({
  fetchFn = globalThis.fetch,
  search = '',
  timeoutMs = TIMEOUT_MS,
} = {}) {
  if (new URLSearchParams(search).get('route') === 'offline') return offlineRoute;
  try {
    const stops = parseDestinations(await fetchWithTimeout(fetchFn, GOOGLE_ROUTE_URL, timeoutMs));
    if (stops.length < 2) return offlineRoute;
    return { source: 'google', stops: sampleStops(stops), total: stops.length };
  } catch {
    return offlineRoute;
  }
}
