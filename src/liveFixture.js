// Recorded-style sample (fields from the card), before the journey: status "scheduled".
export const scheduledSample = {
  status: 'scheduled',
  timestamp: '2026-12-17T09:00:00.000Z',
  journey: { start: '2026-12-24T10:00:00.000Z', end: '2026-12-25T10:00:00.000Z', progress: 0, durationHours: 24 },
  location: { lat: 90, lng: 0, heading: 0, city: null, country: null, region: null, countryCode: null },
  presentsDelivered: 0,
  current: {
    routeIndex: 0, city: "Santa's Village", country: 'Finland', region: 'Lapland', countryCode: 'FI',
    location: { lat: 68.1, lng: 25.6 }, arrival: '2026-12-24T10:00:00.000Z',
  },
  next: {
    routeIndex: 1, city: 'Reykjavik', country: 'Iceland', region: null, countryCode: 'IS',
    location: { lat: 64.15, lng: -21.94 }, arrival: '2026-12-24T12:30:00.000Z',
  },
  lastVisited: null,
  visitedSince: [],
  route: { stop: 0, cursor: 'abc', totalStops: 421 },
};
