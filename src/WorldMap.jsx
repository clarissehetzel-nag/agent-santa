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

const outlinePaths = worldOutline.map((ring) =>
  ring
    .map(([lng, lat], i) => {
      const { x, y } = project(lat, lng);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ') + ' Z',
);

export default function WorldMap({ children }) {
  return (
    <svg
      className="world-map"
      role="img"
      aria-label="World map"
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      style={{ width: '100%', maxWidth: MAP_WIDTH, background: '#cfe8f7' }}
    >
      {outlinePaths.map((d, i) => (
        <path key={i} d={d} fill="#e6e2d3" stroke="#8a8670" strokeWidth="0.5" />
      ))}
      {children}
    </svg>
  );
}
