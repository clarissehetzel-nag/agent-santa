import { useEffect, useState } from 'react';
import { project } from './WorldMap.jsx';
import { formatArrival } from './RouteView.jsx';
import { POLL_MS, UNAVAILABLE_MESSAGE, loadLive } from './liveFeed.js';

// state: null (loading), { ok: false } or { ok: true, ...info }. Stops polling when disabled.
export function useLiveFeed(enabled, { fetchFn, pollMs = POLL_MS } = {}) {
  const [state, setState] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setState(null);
      return undefined;
    }
    let cancelled = false;
    const poll = () =>
      loadLive({ fetchFn }).then((result) => {
        if (!cancelled) setState(result);
      });
    poll();
    const timer = setInterval(poll, pollMs);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [enabled, fetchFn, pollMs]);

  return state;
}

export function LiveMarker({ position }) {
  const { x, y } = project(position.lat, position.lng);
  return (
    <g className="marker marker-live" role="img" aria-label={`Santa (live): ${position.name}`}>
      <title>{`Santa (live): ${position.name}`}</title>
      <circle className="live-pulse" cx={x} cy={y} r="10" fill="#ff5a5f" fillOpacity="0.35" />
      <circle cx={x} cy={y} r="6" fill="#ff3b3f" stroke="#fff" strokeWidth="2" />
      <path d={`M${x - 4} ${y - 1.5}L${x} ${y - 9}L${x + 4} ${y - 1.5}Z`} fill="#fff" />
    </g>
  );
}

export function LivePanel({ state }) {
  if (!state) return <p>Loading live feed…</p>;
  if (!state.ok) return <p role="alert">{UNAVAILABLE_MESSAGE}</p>;
  const { status, position, next, progress, routeStop, totalStops } = state;
  return (
    <section className="live-panel">
      <h2>Live feed</h2>
      <p>Status: {status}</p>
      {status === 'scheduled' && <p>The journey hasn't started: Santa's position is fixed until then.</p>}
      <p>
        Position: {position.name} ({position.lat.toFixed(2)}, {position.lng.toFixed(2)})
      </p>
      <p>Next stop: {next ? `${next.name} · ${formatArrival(next.arrival)}` : 'none'}</p>
      {routeStop !== null && totalStops !== null ? (
        <p>
          Progress: stop {routeStop} of {totalStops}
        </p>
      ) : (
        progress !== null && <p>Progress: {progress}</p>
      )}
    </section>
  );
}
