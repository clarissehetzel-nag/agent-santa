# Optional — Live Santa feed

**Optional extension · after the workshop or in a longer session, instead of the ISS card · only after tracking is accepted**

The Google 2019 route (or its offline fallback) and the demo clock stay the default. This card adds a live mode you can switch on. The workshop, tests and checkpoints never depend on it.

## User need

As a visitor, I want to choose live mode and see Santa's real position and progress from a public feed. If the feed is unavailable, I still get the default demo.

## The data source

The [n8n Santa Tracker](https://santa-tracker.n8n.io/) documents one public, unauthenticated endpoint: `GET https://santa-tracker.n8n.io/api/info`. Save `route.cursor` and pass it back as `?since=<cursor>`. `visitedSince` then lists every stop reached between two requests.

Use only these fields, as observed on 2026-12-17 before the journey started:

| Field | Meaning |
|---|---|
| `status` | Feed state, for example `scheduled` (before the journey) or `connecting`. Treat any other value as unknown. |
| `timestamp` | Server time of the response. |
| `journey.start`, `journey.end`, `journey.progress`, `journey.durationHours` | Journey window (2026-12-24 10:00 UTC to 2026-12-25 10:00 UTC) and progress. |
| `location.lat`, `location.lng`, `location.heading` (+ `city`, `country`, `region`, `countryCode`, which may be `null`) | Santa's current position. |
| `presentsDelivered` | Presents count. |
| `current`, `next` | `routeIndex`, `city`, `country`, `region`, `countryCode`, `location.lat`/`lng` and `arrival` of the current and next stop. |
| `lastVisited` | The last stop reached, or `null`. |
| `visitedSince` | Stops reached since the `since` cursor; empty before the journey starts. |
| `route.stop`, `route.cursor`, `route.totalStops` | Position in the route, the cursor to send next, and the stop count (421). |

**What it doesn't provide:** the full list of route stops. You only get the current and next stop plus stops reached since your cursor. The route list and route markers from `001` therefore **stay on the Google 2019 route** (or the offline fallback), and so do the playback clock and the ISS demo. The n8n route has 421 stops; it isn't the same list as Google's 2019 file, so don't match stops between them.

## Starting state

- `001`–`003` are accepted and integrated (or start from `checkpoint/part-6-tracking`).
- Shared decisions: map the live `current` stop to the team's position representation in `FEATURES.md`: `routeIndex` as the stop, `city` as the name, `location.lat`/`lng` as coordinates and `arrival` as the arrival time.
- The default mode is the 001 route. Browser tests must not reach n8n; serve a recorded response instead, as the tests already do for Google's route.

**You may change:** new files for the live feed, the page (to add the mode switch and status), tests, and any files your role card adds.
**Don't change:** the route loading, the shared position representation, the map and accepted behavior.

## Acceptance criteria

1. The app opens in the default mode and makes no request to n8n. Accepted behavior in `FEATURES.md` is unchanged.
2. The visitor can switch on live mode, for example with a button or `?source=live`. The app then reads `/api/info` and shows Santa's live position and the current stop's name, the next stop, and progress (`journey.progress` or `route.stop` of `route.totalStops`).
3. Live mode shows the feed's `status` as text. Before the journey (`scheduled`) the position doesn't move; say so rather than treating it as an error.
4. If the request fails, times out, returns a non-200 response or invalid JSON, or the status is unknown, the app shows **Live feed unavailable — showing the route demo** and keeps working in the default mode.
5. Tests use a recorded sample response instead of the network. No test makes a network call.

## Check

Run `npm test` and `/review`, then use `webapp-testing` in the default mode, as before. Try live mode once, only if the network allows it. Record what you saw and the `status` value. To check the fallback, block the request or go offline. Accept with evidence in `FEATURES.md`, or redirect.

**No checkpoint:** this card is optional and has no solution branch.

## Caveats

- **Date:** before 2026-12-24 10:00 UTC the feed is `scheduled` and Santa sits at the North Pole, so a workshop held earlier only shows a static position.
- **Network:** venue proxies or firewalls may block the request. The default mode keeps the workshop working.
- **CORS:** on 2026-12-17 the endpoint returned `access-control-allow-origin: *`, so a browser could read it directly. That may change; don't add a proxy or backend for the workshop.
- **Runtime:** the feed is a third-party demo with no promise to stay available. Poll gently (for example every 30 s, not every second) and stop when live mode is switched off.

## Starter prompt

> Analyse this optional live-feed card for completeness, testability and conflicts with `FEATURES.md`. If too large, propose a split and wait. Otherwise develop as an experienced software engineer within the owned files: add an adapter for the documented `/api/info` response, mapped to `SantaPosition`; leave the 001 route mode as the default; and fall back to it on any error. Use only the fields listed in the card, and use a recorded response with a stubbed `fetch` in tests. Run `npm test` and hand me the diff for senior review (`/review`) and the `webapp-testing` browser check in the default mode. I'll accept with evidence in `FEATURES.md` or redirect.
