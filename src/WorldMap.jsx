import { worldOutline } from './worldOutline.js';

export const MAP_WIDTH = 720;
export const MAP_HEIGHT = 360;

// Equirectangular projection: lng -180..180 -> x, lat 90..-90 -> y.
export function project(lat, lng) {
  return {
    x: ((lng + 180) / 360) * MAP_WIDTH,
    y: ((90 - lat) / 180) * MAP_HEIGHT,
  };
}

// Rings crossing the antimeridian are unwrapped (continuous longitudes) and drawn shifted by
// -360/0/+360 degrees; the SVG viewport clips the overflow.
function ringPaths(ring) {
  const unwrapped = [];
  let offset = 0;
  ring.forEach(([lng, lat], i) => {
    if (i > 0 && Math.abs(lng - ring[i - 1][0]) > 180) offset += lng < ring[i - 1][0] ? 360 : -360;
    unwrapped.push([lng + offset, lat]);
  });
  const shifts = offset === 0 && Math.abs(ring[0][0] - ring[ring.length - 1][0]) <= 180 ? [0] : [-360, 0, 360];
  return shifts.map(
    (shift) =>
      unwrapped
        .map(([lng, lat], i) => {
          const { x, y } = project(lat, lng + shift);
          return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(' ') + ' Z',
  );
}

const outlinePaths = worldOutline.flatMap(ringPaths);

const meridians = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
const parallels = [-60, -30, 0, 30, 60];
const graticulePath = [
  ...meridians.map((lng) => `M${project(0, lng).x} 0V${MAP_HEIGHT}`),
  ...parallels.map((lat) => `M0 ${project(lat, 0).y}H${MAP_WIDTH}`),
].join(' ');

export default function WorldMap({ children }) {
  return (
    <svg
      className="world-map"
      role="img"
      aria-label="World map"
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id="map-ocean" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#1b3f73" />
          <stop offset="100%" stopColor="#0a1a36" />
        </radialGradient>
        <linearGradient id="map-land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f7a66" />
          <stop offset="100%" stopColor="#27503f" />
        </linearGradient>
      </defs>
      <rect className="map-ocean" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#map-ocean)" />
      <path className="map-graticule" d={graticulePath} fill="none" stroke="#9cc3ff" strokeOpacity="0.14" strokeWidth="0.4" />
      {outlinePaths.map((d, i) => (
        <path
          key={i}
          className="map-land"
          d={d}
          fill="url(#map-land)"
          stroke="#d7efe4"
          strokeOpacity="0.5"
          strokeWidth="0.3"
          strokeLinejoin="round"
        />
      ))}
      {children}
    </svg>
  );
}
