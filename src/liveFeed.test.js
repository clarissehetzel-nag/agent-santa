import { describe, expect, it, vi } from 'vitest';
import { LIVE_URL, loadLive, parseInfo } from './liveFeed.js';
import { scheduledSample } from './liveFixture.js';

const respond = (body, init = {}) => () =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body), ...init });

describe('parseInfo', () => {
  it('maps the current stop to a Stop-shaped position', () => {
    const info = parseInfo(scheduledSample);
    expect(info.status).toBe('scheduled');
    expect(info.position).toEqual({
      id: '0', name: "Santa's Village", lat: 90, lng: 0, arrival: Date.UTC(2026, 11, 24, 10, 0),
    });
    expect(info.next.name).toBe('Reykjavik');
    expect(info.routeStop).toBe(0);
    expect(info.totalStops).toBe(421);
  });

  it('accepts connecting and rejects unknown status or bad data', () => {
    expect(parseInfo({ ...scheduledSample, status: 'connecting' })).not.toBeNull();
    expect(parseInfo({ ...scheduledSample, status: 'flying' })).toBeNull();
    expect(parseInfo({ ...scheduledSample, location: { lat: 'x', lng: 0 } })).toBeNull();
    expect(parseInfo({ ...scheduledSample, current: null })).toBeNull();
    expect(parseInfo(null)).toBeNull();
  });
});

describe('loadLive', () => {
  it('requests only /api/info and returns the parsed feed', async () => {
    const fetchFn = vi.fn(respond(scheduledSample));
    const result = await loadLive({ fetchFn });
    expect(fetchFn.mock.calls[0][0]).toBe(LIVE_URL);
    expect(result.ok).toBe(true);
  });

  it.each([
    ['network error', () => Promise.reject(new Error('offline'))],
    ['non-200', respond(scheduledSample, { ok: false, status: 503 })],
    ['invalid JSON', respond(null, { json: () => Promise.reject(new SyntaxError('bad')) })],
    ['unknown status', respond({ ...scheduledSample, status: 'weird' })],
  ])('returns ok:false on %s', async (_, fetchFn) => {
    expect(await loadLive({ fetchFn })).toEqual({ ok: false });
  });

  it('returns ok:false on timeout', async () => {
    const fetchFn = () => new Promise(() => {});
    expect(await loadLive({ fetchFn, timeoutMs: 10 })).toEqual({ ok: false });
  });
});
