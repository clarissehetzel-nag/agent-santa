import { describe, expect, it, vi } from 'vitest';
import {
  loadRoute,
  offlineRoute,
  offlineStops,
  parseDestinations,
  sampleStops,
} from './route.js';

// Synthetic Google-shaped response built from the offline route (no real data).
function destination(i, lat = 10 + (i % 50), lng = -100 + (i % 200)) {
  return { id: `d${i}`, city: `City ${i}`, arrival: 1577181600000 + i * 60000, location: { lat, lng }, extra: 'ignored' };
}
function makeResponse(count) {
  const village = offlineStops[0];
  const body = Array.from({ length: count - 2 }, (_, i) => destination(i + 1));
  const home = { id: 'home', city: village.name, arrival: village.arrival, location: { lat: village.lat, lng: village.lng } };
  return { destinations: [home, ...body, { ...home, id: 'home-return', arrival: village.arrival + 1e7 }] };
}
const okFetch = (data) => vi.fn(async () => ({ ok: true, json: async () => data }));

describe('parseDestinations', () => {
  it('maps fields, ignores extras and drops the return to the start', () => {
    const stops = parseDestinations(makeResponse(5));
    expect(stops).toHaveLength(4);
    expect(stops[1]).toEqual({ id: 'd1', name: 'City 1', lat: 11, lng: -99, arrival: 1577181660000 });
    expect(stops.map((s) => s.id)).not.toContain('home-return');
  });

  it('skips invalid destinations', () => {
    const data = {
      destinations: [
        destination(1),
        null,
        { id: 'x', city: '', arrival: 1, location: { lat: 1, lng: 1 } },
        { id: 'y', city: 'No time', location: { lat: 1, lng: 1 } },
        { id: 'z', city: 'Bad lat', arrival: 1, location: { lat: 99, lng: 1 } },
        { id: 'w', city: 'No loc', arrival: 1 },
        destination(2),
      ],
    };
    expect(parseDestinations(data).map((s) => s.id)).toEqual(['d1', 'd2']);
  });

  it('returns an empty list for invalid data', () => {
    expect(parseDestinations(null)).toEqual([]);
    expect(parseDestinations({})).toEqual([]);
  });
});

describe('sampleStops', () => {
  it('keeps first, last and evenly spaced stops', () => {
    const stops = Array.from({ length: 100 }, (_, i) => i);
    const sample = sampleStops(stops, 12);
    expect(sample).toHaveLength(12);
    expect(sample[0]).toBe(0);
    expect(sample[11]).toBe(99);
    expect(sample).toEqual([...sample].sort((a, b) => a - b));
    expect(new Set(sample).size).toBe(12);
  });

  it('returns short lists unchanged', () => {
    expect(sampleStops([1, 2, 3], 12)).toEqual([1, 2, 3]);
  });
});

describe('loadRoute', () => {
  it('samples 12 stops from the Google route', async () => {
    const route = await loadRoute({ fetchFn: okFetch(makeResponse(420)) });
    expect(route.source).toBe('google');
    expect(route.stops).toHaveLength(12);
    expect(route.total).toBe(419);
  });

  it('skips the network with ?route=offline', async () => {
    const fetchFn = vi.fn();
    expect(await loadRoute({ fetchFn, search: '?route=offline' })).toBe(offlineRoute);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('falls back on network error', async () => {
    const fetchFn = vi.fn(async () => { throw new TypeError('network'); });
    expect(await loadRoute({ fetchFn })).toBe(offlineRoute);
  });

  it('falls back on HTTP error', async () => {
    const fetchFn = vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    expect(await loadRoute({ fetchFn })).toBe(offlineRoute);
  });

  it('falls back on invalid data', async () => {
    expect(await loadRoute({ fetchFn: okFetch({ destinations: [] }) })).toBe(offlineRoute);
    expect(await loadRoute({ fetchFn: okFetch('nope') })).toBe(offlineRoute);
  });

  it('falls back after the timeout', async () => {
    vi.useFakeTimers();
    try {
      const fetchFn = vi.fn(() => new Promise(() => {}));
      const pending = loadRoute({ fetchFn, timeoutMs: 5000 });
      await vi.advanceTimersByTimeAsync(5000);
      expect(await pending).toBe(offlineRoute);
    } finally {
      vi.useRealTimers();
    }
  });
});
