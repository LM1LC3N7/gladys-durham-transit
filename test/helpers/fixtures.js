// -----------------------------------------------------------------------------
// Payloads shared by the suites. The Transitous ones follow
// api.transitous.org (trimmed to the fields the integration reads); the
// alerts are GTFS-Realtime, encoded by the test encoder.
//
// Stops are network landmarks of the stop table (gtfs/stops.json), where the
// stop code is the stop_id (two to five digits, no padding). The routes are
// the ones the tests use, picked among the DRT routes:
//   2595    Oshawa Centre Terminal                    (917, 901)
//   2569    Ajax Station                              (915)
//   2576    Whitby Station                            (900, 916, 920 in the tests)
//   93112   Pickering Parkway Terminal Platform B12   (900)
//   1695    Bayly Eastbound @ Pickering Station       (101; the house)
// Route ids are the numbers riders read ("917", "900"). DRT has no lines
// device: the alert helpers below serve the shared alerts decoder only.
// -----------------------------------------------------------------------------

import { NETWORK } from '../../src/network.js';
import { encodeFeed } from './gtfsRealtimeEncoder.js';

// --- Service alerts ------------------------------------------------------------

/** The route_id of a line of NETWORK.lines. */
export const routeOf = (lineId) => NETWORK.lines.find((line) => line.id === lineId).routeIds[0];

/** An alert about a whole route. */
export function lineAlert(lineId, text = 'PULSE 900: detour on King St.', extra = {}) {
  return {
    effect: 1, // NO_SERVICE
    severity: 3,
    informedEntities: [{ agencyId: '1', routeId: routeOf(lineId) }],
    headerText: [{ text, language: 'en' }],
    ...extra,
  };
}

/**
 * An alerts feed, encoded. Dated now by default: a feed older than 10 minutes
 * makes every line unknown (src/api/lines.js).
 */
export function alertsFeed(alerts = [], timestamp = Math.floor(Date.now() / 1000)) {
  return encodeFeed({
    timestamp,
    entities: alerts.map((alert, index) => ({ id: `alert-${index}`, alert })),
  });
}

// --- Transitous ---------------------------------------------------------------

/**
 * /v5/stoptimes for one stop: departures `minutes` from `now` (ms). The
 * default route is the 917, leaving from Oshawa Centre Terminal.
 */
export function stopTimesPayload(now, entries) {
  const iso = (ms) => new Date(ms).toISOString();
  const prefix = NETWORK.transitousPrefix;
  return {
    stopTimes: entries.map(
      (
        {
          minutes,
          routeId = '917',
          shortName = '917',
          headsign = 'Downtown',
          stopId = '2595',
          delayMinutes = 0,
          cancelled = false,
          realTime = false,
          pickupType = 'NORMAL',
        },
        index,
      ) => ({
        place: {
          name: 'Oshawa Centre Terminal',
          stopId: `${prefix}${stopId}`,
          departure: iso(now + (minutes + delayMinutes) * 60_000),
          scheduledDeparture: iso(now + minutes * 60_000),
          pickupType,
        },
        realTime,
        headsign,
        tripId: `20261011_04:31_${prefix}T${index}`,
        routeId: `${prefix}${routeId}`,
        routeShortName: shortName,
        cancelled,
        tripCancelled: false,
      }),
    ),
  };
}
