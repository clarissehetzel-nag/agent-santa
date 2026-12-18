import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { StopList, StopMarkers, formatArrival, routePath, stopLabel } from './RouteView.jsx';
import WorldMap from './WorldMap.jsx';

afterEach(cleanup);

const stops = [
  { id: 'a', name: 'Alpha', lat: 60, lng: 10, arrival: Date.UTC(2019, 11, 24, 10, 0) },
  { id: 'b', name: 'Beta <b>', lat: 0, lng: 0, arrival: Date.UTC(2019, 11, 24, 23, 5) },
  { id: 'c', name: 'Gamma', lat: -10, lng: 20, arrival: Date.UTC(2019, 11, 25, 0, 7) },
  { id: 'd', name: 'Delta', lat: -30, lng: 100, arrival: Date.UTC(2019, 11, 25, 9, 45) },
];

describe('formatArrival', () => {
  it('formats day, month and time in UTC', () => {
    expect(formatArrival(Date.UTC(2019, 11, 24, 10, 0))).toBe('24 Dec 10:00 UTC');
    expect(formatArrival(Date.UTC(2019, 11, 25, 0, 7))).toBe('25 Dec 00:07 UTC');
  });
});

describe('stopLabel', () => {
  it('labels Start, End and numbered stops', () => {
    expect([0, 1, 2, 3].map((i) => stopLabel(i, 4))).toEqual(['Start', '1', '2', 'End']);
  });
});

describe('StopList', () => {
  it("lists stops in order under \"Santa's route\"", () => {
    render(<StopList stops={stops} />);
    expect(screen.getByRole('heading', { name: "Santa's route" })).toBeTruthy();
    const items = within(screen.getByRole('list')).getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual([
      'Start Alpha · 24 Dec 10:00 UTC',
      '1 Beta <b> · 24 Dec 23:05 UTC',
      '2 Gamma · 25 Dec 00:07 UTC',
      'End Delta · 25 Dec 09:45 UTC',
    ]);
  });

  it('handles a different, shorter set of stops', () => {
    render(<StopList stops={stops.slice(0, 2)} />);
    const items = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual(['Start Alpha · 24 Dec 10:00 UTC', 'End Beta <b> · 24 Dec 23:05 UTC']);
  });
});

describe('StopMarkers', () => {
  it('draws one marker per stop with distinct start and end', () => {
    const { container } = render(
      <WorldMap>
        <StopMarkers stops={stops} />
      </WorldMap>,
    );
    const markers = container.querySelectorAll('g.marker');
    expect(markers).toHaveLength(4);
    expect(markers[0].classList.contains('marker-start')).toBe(true);
    expect(markers[3].classList.contains('marker-end')).toBe(true);
    expect(markers[0].getAttribute('aria-label')).toBe('Start: Alpha');
    expect(markers[3].getAttribute('aria-label')).toBe('End: Delta');
    expect(markers[3].querySelector('polygon')).not.toBeNull();
    expect(markers[1].querySelector('polygon')).toBeNull();
  });

  it('draws a dashed route line through the stops in order', () => {
    const { container } = render(
      <WorldMap>
        <StopMarkers stops={stops} />
      </WorldMap>,
    );
    const line = container.querySelector('path.route-line');
    expect(line.getAttribute('stroke-dasharray')).toBeTruthy();
    expect(line.getAttribute('d').match(/[ML]/g)).toHaveLength(4);
  });
});

describe('routePath', () => {
  it('starts a new sub-path when crossing the antimeridian', () => {
    const d = routePath([
      { lat: 0, lng: 170 },
      { lat: 0, lng: -170 },
      { lat: 0, lng: -160 },
    ]);
    expect(d.match(/M/g)).toHaveLength(2);
    expect(d.match(/L/g)).toHaveLength(1);
  });
});
