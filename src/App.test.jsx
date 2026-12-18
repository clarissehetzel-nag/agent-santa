import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('App', () => {
  it("shows the main heading \"Where's Santa?\"", () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: "Where's Santa?" }),
    ).toBeTruthy();
  });

  it("sets the tab title to \"Where's Santa?\"", () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).toMatch(/<title>Where's Santa\?<\/title>/);
  });
});
