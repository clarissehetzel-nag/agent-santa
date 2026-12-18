import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';
import { offlineRoute } from './route.js';
import { scheduledSample } from './liveFixture.js';

const loader = () => Promise.resolve(offlineRoute);
const okFetch = () =>
  vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(scheduledSample) }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.pushState({}, '', '/');
});

describe('live mode', () => {
  it('makes no live request in the default mode', async () => {
    const liveFetch = okFetch();
    render(<App loader={loader} liveFetch={liveFetch} />);
    await screen.findByText('Route: offline demo fixture (Google route unavailable).');
    expect(liveFetch).not.toHaveBeenCalled();
    expect(screen.queryByText('Live feed')).toBeNull();
  });

  it('shows status, scheduled notice, position, next stop and progress when switched on', async () => {
    const liveFetch = okFetch();
    render(<App loader={loader} liveFetch={liveFetch} />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to live feed' }));
    expect(await screen.findByText('Status: scheduled')).toBeTruthy();
    expect(screen.getByText(/journey hasn't started/)).toBeTruthy();
    expect(screen.getByText(/Position: Santa's Village/)).toBeTruthy();
    expect(screen.getByText(/Next stop: Reykjavik/)).toBeTruthy();
    expect(screen.getByText('Progress: stop 0 of 421')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.querySelector('.marker-live')).not.toBeNull();
  });

  it('starts live with ?source=live', async () => {
    window.history.pushState({}, '', '/?source=live');
    const liveFetch = okFetch();
    render(<App loader={loader} liveFetch={liveFetch} />);
    expect(await screen.findByText('Status: scheduled')).toBeTruthy();
  });

  it('shows the exact fallback message on failure and keeps the route', async () => {
    window.history.pushState({}, '', '/?source=live');
    const liveFetch = vi.fn(() => Promise.reject(new Error('blocked')));
    render(<App loader={loader} liveFetch={liveFetch} />);
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Live feed unavailable — showing the route demo',
    );
    expect(await screen.findByText("Santa's route")).toBeTruthy();
    expect(document.querySelector('.marker-live')).toBeNull();
  });

  it('polls every 30 s and stops when live is switched off', async () => {
    vi.useFakeTimers();
    const liveFetch = okFetch();
    render(<App loader={loader} liveFetch={liveFetch} />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to live feed' }));
    await act(async () => {});
    expect(liveFetch).toHaveBeenCalledTimes(1);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30000);
    });
    expect(liveFetch).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to route demo' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(90000);
    });
    expect(liveFetch).toHaveBeenCalledTimes(2);
  });
});
