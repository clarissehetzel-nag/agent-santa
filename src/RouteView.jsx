import { project } from './WorldMap.jsx';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// e.g. "24 Dec 10:00 UTC"
export function formatArrival(ms) {
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${hh}:${mm} UTC`;
}

export function stopLabel(index, count) {
  if (index === 0) return 'Start';
  if (index === count - 1) return 'End';
  return String(index);
}

export function StopList({ stops }) {
  return (
    <section>
      <h2>Santa's route</h2>
      <ol className="stop-list" style={{ listStyle: 'none', padding: 0 }}>
        {stops.map((stop, i) => (
          <li key={`${stop.id}-${i}`}>
            <strong>{stopLabel(i, stops.length)}</strong> {stop.name} · {formatArrival(stop.arrival)}
          </li>
        ))}
      </ol>
    </section>
  );
}

// SVG path joining the stops in order; a segment crossing the antimeridian starts a new sub-path
// instead of being drawn across the whole map.
export function routePath(stops) {
  let d = '';
  let prev = null;
  stops.forEach((stop) => {
    const { x, y } = project(stop.lat, stop.lng);
    const jump = prev !== null && Math.abs(stop.lng - prev.lng) > 180;
    d += `${prev === null || jump ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `;
    prev = stop;
  });
  return d.trim();
}

function MarkerShape({ kind, x, y }) {
  if (kind === 'start') {
    return (
      <>
        <circle cx={x} cy={y} r="7.5" fill="none" stroke="#7dff9b" strokeWidth="1.2" />
        <circle cx={x} cy={y} r="4.5" fill="#2ecc5b" stroke="#fff" strokeWidth="1.2" />
      </>
    );
  }
  if (kind === 'end') {
    const points = `${x},${y - 7} ${x + 7},${y} ${x},${y + 7} ${x - 7},${y}`;
    return <polygon points={points} fill="#e8393d" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />;
  }
  return <circle cx={x} cy={y} r="3.2" fill="#ffd166" stroke="#0a1a36" strokeWidth="1" />;
}

export function StopMarkers({ stops }) {
  return (
    <>
      <path
        className="route-line"
        d={routePath(stops)}
        fill="none"
        stroke="#ffd166"
        strokeWidth="1.4"
        strokeDasharray="4 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {stops.map((stop, i) => {
        const kind = i === 0 ? 'start' : i === stops.length - 1 ? 'end' : 'stop';
        const { x, y } = project(stop.lat, stop.lng);
        const label = `${stopLabel(i, stops.length)}: ${stop.name}`;
        return (
          <g key={`${stop.id}-${i}`} className={`marker marker-${kind}`} role="img" aria-label={label}>
            <title>{label}</title>
            <MarkerShape kind={kind} x={x} y={y} />
          </g>
        );
      })}
    </>
  );
}
