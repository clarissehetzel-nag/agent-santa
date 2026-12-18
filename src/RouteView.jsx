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

const MARKER_STYLE = {
  start: { fill: '#2e9e44', r: 6 },
  end: { fill: '#c62828', r: 6 },
  stop: { fill: '#1a4f9c', r: 3.5 },
};

export function StopMarkers({ stops }) {
  return stops.map((stop, i) => {
    const kind = i === 0 ? 'start' : i === stops.length - 1 ? 'end' : 'stop';
    const { x, y } = project(stop.lat, stop.lng);
    return (
      <circle
        key={`${stop.id}-${i}`}
        className={`marker marker-${kind}`}
        cx={x}
        cy={y}
        r={MARKER_STYLE[kind].r}
        fill={MARKER_STYLE[kind].fill}
        stroke="#fff"
        strokeWidth="1"
      >
        <title>{`${stopLabel(i, stops.length)}: ${stop.name}`}</title>
      </circle>
    );
  });
}
