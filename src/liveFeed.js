export const LIVE_URL = 'https://santa-tracker.n8n.io/api/info';
export const LIVE_TIMEOUT_MS = 5000;
export const POLL_MS = 30000;
export const UNAVAILABLE_MESSAGE = 'Live feed unavailable — showing the route demo';
export const KNOWN_STATUSES = ['scheduled', 'connecting'];

function toMs(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    if (Number.isFinite(ms)) return ms;
  }
  return null;
}

function validCoords(lat, lng) {
  return (
    typeof lat === 'number' && typeof lng === 'number' &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
  );
}

// Stop-shaped position, as in FEATURES.md: { id, name, lat, lng, arrival (UTC ms) }.
function toStop(s) {
  if (!s || typeof s !== 'object') return null;
  const lat = s.location?.lat;
  const lng = s.location?.lng;
  const arrival = toMs(s.arrival);
  const validId = (typeof s.routeIndex === 'number' && Number.isFinite(s.routeIndex)) ||
    (typeof s.routeIndex === 'string' && s.routeIndex !== '');
  if (!validId || typeof s.city !== 'string' || s.city.trim() === '') return null;
  if (!validCoords(lat, lng) || arrival === null) return null;
  return { id: String(s.routeIndex), name: s.city, lat, lng, arrival };
}

// Returns null when the response is unusable or the status is unknown.
export function parseInfo(data) {
  if (!data || typeof data !== 'object') return null;
  if (!KNOWN_STATUSES.includes(data.status)) return null;
  const lat = data.location?.lat;
  const lng = data.location?.lng;
  if (!validCoords(lat, lng)) return null;
  const current = toStop(data.current);
  const next = toStop(data.next);
  if (!current) return null;
  const progress = typeof data.journey?.progress === 'number' ? data.journey.progress : null;
  const stop = data.route?.stop;
  const totalStops = data.route?.totalStops;
  return {
    status: data.status,
    timestamp: toMs(data.timestamp),
    position: { id: current.id, name: current.name, lat, lng, arrival: current.arrival },
    current,
    next,
    progress,
    routeStop: Number.isFinite(stop) ? stop : null,
    totalStops: Number.isFinite(totalStops) ? totalStops : null,
    presentsDelivered: Number.isFinite(data.presentsDelivered) ? data.presentsDelivered : null,
  };
}

async function fetchWithTimeout(fetchFn, url, timeoutMs) {
  const controller = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('Live request timed out'));
    }, timeoutMs);
  });
  const request = (async () => {
    const response = await fetchFn(url, { signal: controller.signal });
    if (!response.ok || response.status !== 200) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })();
  request.catch(() => {});
  try {
    return await Promise.race([request, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

// Never rejects: { ok: true, ...info } or { ok: false }.
export async function loadLive({ fetchFn = globalThis.fetch, timeoutMs = LIVE_TIMEOUT_MS } = {}) {
  try {
    const info = parseInfo(await fetchWithTimeout(fetchFn, LIVE_URL, timeoutMs));
    return info ? { ok: true, ...info } : { ok: false };
  } catch {
    return { ok: false };
  }
}
