# 001 — Show Santa's route

**Part 4 · minutes 17–26 · one session · split in Plan mode**

## User need

As a visitor, I want to open a small web app that shows where Santa starts, where he ends and the stops in between, on a map and as a list. I also want to know where the route data comes from.

## Starting state

- `000` is accepted and merged: a Node.js, React and Vite app showing **Where's Santa?**. The team decides everything else.
- Behind at minute 26? Ask the presenter for `checkpoint/after-part-4`.

**You may change:** everything at the repository root except `docs/`, `requirements/`, `roles/` and `solution/`. Record acceptance and shared decisions in `FEATURES.md`.

## This card is too big on purpose

Use **Plan** mode first. Expect a split like this, and accept each slice before the next:

1. **Map:** a world map below the **Where's Santa?** heading.
2. **Route source:** loading the Google route with an offline fallback.
3. **Route overview:** source line, list and markers.

Your choices of map library, test tools, file layout and data shapes are part of the exercise. Before Part 6, write down the decisions the parallel sessions need (see criterion 8).

## About the data

- [Google's route file](https://firebasestorage.googleapis.com/v0/b/santa-tracker-firebase.appspot.com/o/route%2Fsanta_en.json?alt=media&2018b) is a static **2019 snapshot**, not live. It's referenced by Google's [Santa Tracker fallback code](https://github.com/google/santa-tracker-web/blob/main/static/scenes/routedev/README.md). Response shape: `{ destinations: [...] }`, 420 items.
- Read only `id`, `city`, `arrival` (UTC milliseconds, so dates are 24–25 December **2019**) and `location.lat`/`lng`. Ignore everything else.
- The first and last destinations are both Santa's Village. Drop the return so the end marker doesn't sit on the start.
- The file is undocumented and its usage terms aren't published. Fetch it at runtime; never copy it into the repository. Tests use a synthetic response in the same shape, built from the offline route.
- Google's tracker finds this file through an `info` endpoint whose `location` is the caller's network location, not Santa's. Don't use it.

## Acceptance criteria

1. The page shows a world map below the heading. The map needs no API key or account; the only remote request is the Google route file. Tests and the production build still pass.
2. With the network available, the app shows a sample of 12 stops from the Google route: the first, the last and evenly spaced stops in between. Invalid destinations are skipped.
3. On a network error, an HTTP error, invalid data or after 5 seconds, the app shows a small fictional offline route instead (a few stops of your choice). `?route=offline` skips the network.
4. While loading, the page says **Loading Santa's route…**. Then a source line says either **Route: Google Santa Tracker, 2019 snapshot (12 of N stops). Not live.** with a link to the source, or **Route: offline demo fixture (Google route unavailable).**
5. A list titled **Santa's route** shows the stops in travel order, with name and arrival as day, month and time in UTC (for example **24 Dec 10:00 UTC**). The first stop is **Start**, the last **End**, and stops in between are numbered 1, 2, 3, …
6. The map shows one marker per stop. Start and end markers look different from the stops in between.
7. Tests cover reading the route (mapping, skipped entries, sampling, fallback) and the list with a different set of stops. At least one browser check covers the fallback. No test uses the network.
8. `FEATURES.md` records the shared decisions Part 6 builds on: how a position of Santa is represented (stop, name, coordinates, arrival time), where the route and the offline route come from, and any new commands.

## Check

Run the loop per slice: tests and build, `/review`, then `webapp-testing` once normally and once with `?route=offline`. If the venue network blocks Google, record that the fallback was shown. Accept with evidence in `FEATURES.md`, or redirect. The agent commits each accepted slice and may open a pull request; a team member reviews and merges into the team's main branch.

**Checkpoint:** `checkpoint/after-part-4`

## Starter prompt

> In Plan mode, analyse card `requirements/001-santa-route.md` for completeness, testability and conflicts, propose a split into small slices with their checks, and list the design choices we need to make (for example map library and data shapes). Wait for my approval. Then develop one slice at a time as an experienced software engineer, following the choices we made. After each slice, run the tests and build and hand me the diff for senior review (`/review`) and, once there is a page, the `webapp-testing` launch and browser check. I'll accept with evidence in `FEATURES.md` or redirect.
