import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import WorldMap, { project, MAP_WIDTH, MAP_HEIGHT } from './WorldMap.jsx';

afterEach(cleanup);

describe('WorldMap', () => {
  it('renders an accessible map with continent outlines', () => {
    const { container } = render(<WorldMap />);
    expect(screen.getByRole('img', { name: 'World map' })).toBeTruthy();
    expect(container.querySelectorAll('path').length).toBeGreaterThan(3);
  });

  it('projects coordinates onto the map', () => {
    expect(project(0, 0)).toEqual({ x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 });
    expect(project(90, -180)).toEqual({ x: 0, y: 0 });
    expect(project(-90, 180)).toEqual({ x: MAP_WIDTH, y: MAP_HEIGHT });
  });
});
