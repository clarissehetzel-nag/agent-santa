import { readFileSync } from 'node:fs';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App.jsx';
import { offlineRoute } from './route.js';

const never = () => new Promise(() => {});
const offlineLoader = () => Promise.resolve(offlineRoute);

afterEach(cleanup);

describe('App', () => {
  it('shows a loading message, then the offline source line', async () => {
    render(<App loader={offlineLoader} />);
    expect(screen.getByText("Loading Santa's route…")).toBeTruthy();
    expect(
      await screen.findByText('Route: offline demo fixture (Google route unavailable).'),
    ).toBeTruthy();
  });

  it('shows the Google source line with a link', async () => {
    const loader = () => Promise.resolve({ source: 'google', stops: offlineRoute.stops, total: 419 });
    render(<App loader={loader} />);
    const link = await screen.findByRole('link', { name: 'Google Santa Tracker' });
    expect(link.getAttribute('href')).toMatch(/^https:\/\/github\.com\/google\/santa-tracker-web/);
    expect(link.parentElement.textContent).toBe(
      'Route: Google Santa Tracker, 2019 snapshot (5 of 419 stops). Not live.',
    );
  });

  it("shows the main heading \"Where's Santa?\"", () => {
    render(<App loader={never} />);
    expect(
      screen.getByRole('heading', { level: 1, name: "Where's Santa?" }),
    ).toBeTruthy();
  });

  it("sets the tab title to \"Where's Santa?\"", () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).toMatch(/<title>Where's Santa\?<\/title>/);
  });
});
