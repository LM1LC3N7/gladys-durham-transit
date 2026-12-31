# TODO

## Decisions

- **Outage** (2026-12-31, from gladys-edmonton-transit): 3 failed reads in a row
  and 170 s since the first; the approaches are forgotten after 5 min of
  failures. The pauses of `src/api/http.js` (1, 2, 4… min after a 429 or a 5xx)
  make a failure of 4 min last about 7 min here: some thresholds are still lost
  then.
- **"Departure approaching" (2026-12-31)**: `src/scenes/triggers.js` follows a
  passage: one run, its calls less than 10 minutes apart when the code covers
  several stops. The memory is lost at a restart. An event Gladys refuses is not
  sent again. The recorded feed (2026-12-31) numbers every call
  (`stop_sequence`), always the same way.
- **Stop table (2026-12-31)**: GTFS of 2026-12-21 to 2027-02-21. The numbers of the `_merged_` stop_ids
  change with every export: `update-stops` keeps the keys of the table in place (`keepKeys`: same
  stop_id, then name and position), one id per stop is asked (Transitous answers for both) and a departure
  from any `<code>_merged_<n>` is one of the stop. Checked: every id asked is known at Transitous.
- **Version 0.1.0** set by hand in package.json, the lock, the manifest and
  `docker_image` (first release; the Release workflow takes over after).
- **Base**: gladys-mississauga-transit (published, reviewed APPROVED at lot
  30, r1 corrections in: monotonic age of the readings, line message bounded
  to 500 characters, headsign to 200), copied whole: `src/app.js` tested
  outside `index.js`, `src/devices/outage.js` (outage,
  never frozen values), growing pause per source after 429/5xx
  (`Retry-After` kept), bounded bodies, monotonic clock, category
  `transport`. Only `src/network.js`, `gtfs/`, the texts, the tests'
  landmarks and the removal of the lines device differ (the lot named
  gladys-york-region-transit as neighbour in its proposal and
  gladys-mississauga-transit in the brief: Mississauga is York's newer copy).
- **Access re-checked 2026-12-10**: the feeds are listed on
  opendata.durham.ca ("GTFS Static Schedule", "GTFS-RT Trip Updates",
  "GTFS-RT Vehicle Positions", "GTFS-RT Service Alerts"), each under the
  Region of Durham Open Data Licence v1.0 (read in full on
  durham.ca/en/regional-government/open-data.aspx): world-wide, royalty-free,
  perpetual, non-exclusive; copy, publish, distribute, adapt, commercial use;
  credit optional (statement "Contains public sector information made
  available under The Regional Municipality of Durham's Open Data Licence",
  to remove on request); no suggestion of official status or endorsement; no
  misrepresentation; logos, trade-marks, slogans and crests not covered.
  TripUpdates and the static GTFS answer 200 without key, account or form.
  The credit statement is in README, docs/en.md, docs/fr.md (quoted) and
  THIRD_PARTY_NOTICES.md; the licence URL in all four and in gtfs/*.json
  (`terms`), locked by a test.
- **No lines device**: the "GTFS-RT Service Alerts" file
  (`maps.durham.ca/OpenDataGTFS/alerts.pb`) has Last-Modified 2023-08-29 and
  one alert ("Durham Region Transit has resumed regular service", the end of
  the 2023 strike). The shared code would show every line `Unknown` forever.
  `NETWORK.lines` is empty and `alertsUrl` null (as gladys-octranspo); the
  manifest drops `lines`, `watch_lines`, `lines_poll_frequency`, the
  `line_status_changed` trigger, the `get_line_status` action and the
  `line_status` widget; `test/lines.test.js` is gone (the sisters keep it),
  the alert tests of `test/outage.test.js` too. The lot asked "passages,
  alertes": only the departures are possible.
- **No logo, cover without logo**: the licence excludes public sector logos
  and trade-marks (the lot listed Durham among the "marques exclues"); the
  cover is the generated bus card of the sisters, its stripe blue (not DRT's
  green). Trademark notice ("Durham Region Transit, DRT, PULSE and their
  logos are trademarks of the Regional Municipality of Durham; unofficial,
  not affiliated nor endorsed") in README, docs/en.md, docs/fr.md and
  THIRD_PARTY_NOTICES.md.
- **Name** "Durham Transit" in the store (14 characters), descriptive like
  "Mississauga Transit"; "DRT" only to name the network the data comes from
  (device prefix "DRT – ", texts), as riders know it.
- **Stop codes** of two to five digits, no padding (`stopCodeDigits` unset):
  "01695" is not 1695. The `<code>_merged_<n>` stop_ids are grouped under
  their code by `update-stops` (one device, both ids, plus the bare code: the
  real-time feed uses it, Transitous is asked with the first `_merged_` id).
- **Stop names**: the double spaces of the feed are folded
  (`NETWORK.gtfs.stopName`).
- **Headsigns**: kept as written (no `tidyHeadsign`).
- **Static GTFS from the Region's own archive**
  (`maps.durham.ca/OpenDataGTFS/GTFS_Durham_TXT.zip`); the one of 2026-12-10
  covers 2026-11-30 to 2027-01-03: the Region republishes it per board
  period; a stop added later is "not in the stop list" until the next
  version (`npm run update-stops`).
- **Real time**: default interval 60 s, minimum 30 s, and the
  `FEED_REBUILD_MS` floor of 30 s kept (header 15-20 s behind, moving at
  least every 2 minutes): never faster than the data. The brief's "30 s by
  default" is not taken: Gladys schedules a device at most once a minute
  above 30 s anyway, and the approved neighbour ships 60 s.
- **Tests**: no real response is committed; fixtures are synthetic
  (`test/helpers/gtfsRealtimeEncoder.js`, `stopTimesPayload`). The live feeds
  were read from the VM once to check the ids (results in CLAUDE.md "Data
  sources").
- **Workflows**: the template's `.github/` is kept (Dependabot will bump
  `setup-node`/`setup-qemu`); nothing changed by hand.
- **Lock**: `npm audit fix` moved `ws` 8.21.1 → 8.23.2 (GHSA-37g9-w4hg-h9qr).
- **Dockerfile**: copies `gtfs/`, `LICENSE` and `THIRD_PARTY_NOTICES.md`.
- **No `keywords`** in the manifest; `countries: ["CA"]` with
  `gladys_version: ">=5.3.0"`.

## Open questions for Louis

- "DRT – " as device prefix and "Durham Region Transit" in the texts: the
  licence does not grant the trade-marks but only forbids suggesting an
  official status. Keep, or ask the Region (opendata@durham.ca) for an
  explicit OK?

## Next

- Mutants: run `node scripts/mutants.mjs` after a change of a guard (list in
  `scripts/mutants.json`: the sister-network padding, canonical code,
  headsign and alert-title mutants dropped; added: double spaces, lines
  without lines, bare code of the `_merged_` stops).
- Watch `alerts.pb`: if it moves again, bring the PULSE lines device back.
- Route 850 is in the TripUpdates but not in the static GTFS of 2026-12-10
  (shown by its id): check the next GTFS.

## Next patch

Next patch: status credit uses the straight apostrophe of the licence text (Durham's).

Next patch: scripts/update-stops.mjs sameStop keeps a dead stop_id when code, name and place are the same but the id changed

Next patch: say in the docs (EN, FR) that after an outage a threshold may start late, and advise {{minutes}} in the message
