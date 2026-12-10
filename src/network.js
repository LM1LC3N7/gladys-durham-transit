// -----------------------------------------------------------------------------
// The transit network this integration serves: Durham Region Transit (DRT),
// the buses of the Regional Municipality of Durham (Ontario).
//
// Everything that names the operator, its feeds or its lines lives here, so
// the rest of the code reads "the network", "the bike share", "the lines" —
// and the sister integrations (TransLink, OC Transpo, RTC Québec, TTC,
// Calgary Transit, ETS Edmonton, YRT, Mississauga) differ from this one by this
// file, their gtfs/ folder and their texts, not by their logic.
// -----------------------------------------------------------------------------

/** The DRT real-time server: open GTFS-Realtime feeds, no key. */
const FEEDS = 'https://drtonline.durhamregiontransit.com/gtfsrealtime';

/** The Region's open data files (the static GTFS). */
const OPEN_DATA = 'https://maps.durham.ca/OpenDataGTFS';

/** Words of the stop names that stay in capitals once tidied. */
const ACRONYMS = new Set(['GO', 'DRT', 'UOIT', 'OTU', 'II', 'III']);

/**
 * A name of the feed written in capitals, as riders read it on the signs. A
 * name already in mixed case (every DRT name in 2026-12) is kept.
 * @param {string} text
 */
export function tidyName(text) {
  const value = String(text ?? '').trim();
  if (/[a-z]/.test(value)) return value;
  return value
    .toLowerCase()
    .replace(/(^|[\s/(&@-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase())
    .replace(/\b\p{L}+\b/gu, (word) =>
      ACRONYMS.has(word.toUpperCase()) ? word.toUpperCase() : word,
    );
}

export const NETWORK = {
  /** The operator, as riders call it. */
  operator: 'DRT',
  /** The device names start with it: "DRT – Whitby Station". */
  stopPrefix: 'DRT – ',
  /** The language of the texts when the user did not choose one. */
  defaultLanguage: 'en',
  // DRT stop numbers have two to five digits and no leading zero ("10",
  // "1695", "93112"): no padding (`stopCodeDigits` left unset).

  /**
   * The static GTFS the stop table (gtfs/stops.json, gtfs/routes.json) is
   * generated from, by `npm run update-stops`: the Region of Durham's archive,
   * listed on opendata.durham.ca ("GTFS Static Schedule"), under the Region of
   * Durham Open Data Licence v1.0 (redistribution allowed, credit optional).
   */
  gtfs: {
    url: `${OPEN_DATA}/GTFS_Durham_TXT.zip`,
    // The licence the redistributed stop table stays under; written into gtfs/*.json.
    termsUrl: 'https://www.durham.ca/en/regional-government/open-data.aspx',
    // The names are already in mixed case ("Bayly Eastbound @ Pickering Station").
    stopName: (row) => tidyName(row.stop_name).replace(/\s{2,}/g, ' '),
    // Every stop of the feed is a DRT stop.
    keepStop: () => true,
    // Every route the feed knows is in the TripUpdates when it runs.
    scheduleOnlyRoutes: [],
    // The short names are the numbers riders read ("917", "900", "N1").
    routeLabel: () => null,
  },

  // DRT headsigns are the destination already ("Oshawa Centre Terminal",
  // "B - North Campus Terminal"): no `tidyHeadsign` hook.

  /** Transitous ids are the GTFS ids behind this prefix: `ca-on-Durham-Region-Transit_1695`. */
  transitousPrefix: 'ca-on-Durham-Region-Transit_',

  /**
   * The DRT real time, open: no key, no account. The GTFS-Realtime
   * TripUpdates cover the running routes with the stop_ids, trip_ids and
   * route_ids of the static GTFS.
   *
   * No service alerts: the "GTFS-RT Service Alerts" file the open data portal
   * lists (maps.durham.ca/OpenDataGTFS/alerts.pb) has not changed since
   * 2023-08-29 (one alert about the end of the 2023 strike). A line status
   * read from it would be unknown forever, so there is no lines device
   * (`lines` is empty) and no alerts URL.
   */
  realtime: {
    keyless: true,
    keyLabel: null,
    portal: 'https://opendata.durham.ca/',
    tripUpdatesUrl: `${FEEDS}/TripUpdates`,
    alertsUrl: null,
    /**
     * The request of one feed: nothing to add.
     * @param {string} url
     */
    authorize: (url) => ({ url, headers: {} }),
  },

  /** No lines device: see `realtime` above. */
  lines: [],
  /** "Lines" in the texts, unused while `lines` is empty. */
  linesName: { en: 'Lines', fr: 'Lignes' },

  /** DRT has no docked bike share of its own. */
  bike: null,

  /** The search example of the "Find a stop" answers: a network landmark. */
  examples: { search: 'Oshawa Centre Terminal' },
};
