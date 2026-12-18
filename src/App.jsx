import { useEffect, useState } from 'react';
import WorldMap from './WorldMap.jsx';
import { loadRoute } from './route.js';
import { StopList, StopMarkers } from './RouteView.jsx';

const SOURCE_URL = 'https://github.com/google/santa-tracker-web/blob/main/static/scenes/routedev/README.md';

function SourceLine({ route }) {
  if (route.source === 'google') {
    return (
      <p className="route-source">
        Route: <a href={SOURCE_URL}>Google Santa Tracker</a>, 2019 snapshot ({route.stops.length} of {route.total} stops). Not live.
      </p>
    );
  }
  return <p className="route-source">Route: offline demo fixture (Google route unavailable).</p>;
}

export default function App({ loader = loadRoute }) {
  const [route, setRoute] = useState(null);

  useEffect(() => {
    let cancelled = false;
    loader({ search: window.location.search }).then((r) => {
      if (!cancelled) setRoute(r);
    });
    return () => {
      cancelled = true;
    };
  }, [loader]);

  return (
    <main>
      <h1>Where's Santa?</h1>
      <WorldMap>{route && <StopMarkers stops={route.stops} />}</WorldMap>
      {route ? (
        <>
          <SourceLine route={route} />
          <StopList stops={route.stops} />
        </>
      ) : (
        <p>Loading Santa's route…</p>
      )}
    </main>
  );
}
