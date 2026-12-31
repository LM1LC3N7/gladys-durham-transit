# CLAUDE.md

Guidance for Claude Code (and any other contributor) working in this repository.

## What this project is

An **external Gladys Assistant integration** for Durham Region Transit (DRT),
the buses of the Regional Municipality of Durham (Ontario). It runs as a
Docker container next to a Gladys instance, talks to Gladys through the
official SDK (`@gladysassistant/integration-sdk`, v0.16), and publishes
**read-only** devices: one per watched stop. **No lines device**: the DRT
service alerts file (`maps.durham.ca/OpenDataGTFS/alerts.pb`) has not changed
since 2023-08-29, so `NETWORK.lines` is empty and `NETWORK.realtime.alertsUrl`
is null (see TODO.md "Decisions").

Unofficial: not affiliated with nor endorsed by DRT or the Region of Durham.
Data: the DRT static GTFS (shipped as a stop table in `gtfs/`) and the DRT
GTFS-Realtime TripUpdates (keyless), under the Region of Durham Open Data
Licence v1.0, and Transitous (directions, stop descriptions). **No key
anywhere. No DRT or Region logo** (the licence does not cover public sector
logos and trade-marks; see TODO.md "Decisions").

**Inactive shared code.** DRT has no docked bike share (`NETWORK.bike` is
null) and no live alerts (`NETWORK.lines` is empty): `src/api/bikes.js`,
`src/devices/bikeStation.js`, `src/api/lines.js` and
`src/devices/lineStatus.js` stay, unused, to keep the code identical to the
sister repositories, and so do the `stopFeed` and `lineAlerts` paths of the
TTC, the `stopCodeDigits` padding of MiWay, the `tidyHeadsign` and
`tidyAlerts` hooks and the `scheduleOnly` timetable path.
`NETWORK.realtime.keyless` hides every key setting, button and message.

**Design goal: usable by somebody who is not technical.** Nothing to type to
start: the house location (`location: true`) gives the suggested stops, there
is no key, and the connection status line (`src/status.js`) says what to do
next. Keep it that way: every new setting needs a default that works, and
every failure a message that says what to do.

**Sister integrations.** `gladys-translink` (Vancouver), `gladys-octranspo`
(Ottawa), `gladys-rtc-quebec` (Québec), `gladys-ttc` (Toronto),
`gladys-calgary-transit` (Calgary), `gladys-edmonton-transit` (Edmonton),
`gladys-york-region-transit` (York Region), `gladys-mississauga-transit`
(MiWay, the base of this one) and this one share this code base, derived from
`gladys-stm` (Montréal). Everything that names the network lives in
`src/network.js`, its data in `gtfs/`, its texts in the manifest and the docs.
Added here, for the sisters too: the double spaces of the stop names folded
(`NETWORK.gtfs.stopName`).

## Commands

```bash
npm ci
npm test               # node --test --test-timeout=60000, no network access
npm run lint           # eslint
npm run format         # prettier --write .
npm run format:check   # what CI checks
npm run update-stops   # regenerate gtfs/ from the DRT static GTFS (network)
node scripts/mutants.mjs   # mutants of scripts/mutants.json: each must fail the suite
npx github:GladysAssistant/integration-store .   # store admission checks
```

Run `npm test`, `npm run lint` and `npm run format:check` before every commit:
CI (`.github/workflows/ci.yml`) runs the three. The CI minutes are counted:
batch the pushes (one push a day at most, unless asked otherwise).

## Layout

```
index.js                      builds the SDK object, starts src/app.js
src/app.js                    SDK wiring: handlers, lifecycle, status (tested on a fake Gladys)
src/network.js                the network: operator, feeds, key, lines, bike share
src/config.js                 defaults, type coercion, watch-list mini-syntax, request estimate
src/configLoader.js           getConfig() on `connected`, tried again until it answers
src/api/http.js               fetch with timeout, User-Agent, pause per source (/data), bounded bodies
src/api/stops.js              the stop table (gtfs/): code → stop_ids, search, nearby, route labels
src/api/gtfsRealtime.js       minimal GTFS-Realtime decoder (watched stops only; alerts)
src/api/realtime.js           operator feeds (key or open): departures, feed caches, errors
src/api/lines.js              line status from the service alerts (GTFS-RT or translated JSON)
src/api/bikes.js              bike share GBFS client, per-cycle cache, station search
src/api/transitous.js         Transitous: departures of a stop code, descriptions
src/status.js                 the connection status line: what the user must do next
src/devices/index.js          device registry (typed + suggested + created) + manifest actions
src/devices/suggestions.js    the stops and bike stations closest to the house
src/devices/stop.js           one device per watched stop
src/devices/lineStatus.js     the line status device
src/devices/bikeStation.js    one device per watched bike station
src/devices/pollSchedule.js   drops the poll ticks inside the configured interval
src/devices/stateCache.js     drops the states that did not move since the last read
src/devices/publish.js        publishes only to the features the created device has
src/devices/readings.js       last reading per device, shared with the widgets
src/devices/refreshLoop.js    the container's own ticker over the created devices
src/devices/outage.js         3 failed reads and 3 min: unknown states, status line
src/scenes/triggers.js        scene events, computed between two polls of a device
src/scenes/actions.js         scene actions: a fresh read handed to the scene
src/widgets/index.js          dashboard widgets
scripts/update-stops.mjs      generates gtfs/ from the static GTFS (ZIP + CSV, no dependency)
gtfs/                         the stop table, shipped with the image
test/                         node:test suites; helpers: fake SDK, fetch stub, GTFS-RT encoder, fixtures
docs/en.md, docs/fr.md        user documentation (re-hosted by Gladys)
gladys-assistant-integration.json   the store manifest
```

Keep the separation: `index.js` holds no transit logic, `src/api/` only reads
the sources, `src/devices/` only turns a reading into features, `src/scenes/`
and `src/widgets/` only turn a blueprint's `read` into events, outputs and
cards.

## Data sources: what is known and how

- **Static GTFS**: `maps.durham.ca/OpenDataGTFS/GTFS_Durham_TXT.zip`
  (6.8 MB), listed on opendata.durham.ca ("GTFS Static Schedule", Region of
  Durham Open Data Licence). Checked on the GTFS read 2026-12-10 (calendars
  2026-11-30 to 2027-01-03: the Region republishes it for each board period):
  1,924 rows, 1,913 stop codes of two to five digits equal to their stop_id,
  except 22 `<code>_merged_<n>` stop_ids grouped under their code (11 codes:
  1591, 1593…); the real-time feed publishes those stops under the bare code,
  so `update-stops` adds the code to `ids` next to the two `_merged_` ids. The
  numbers change with every export (2026-12-31: 13 codes, 1,914 in all): update the table with each GTFS;
  the script keeps the keys in place. No station rows (`location_type` 0 everywhere). Names in mixed case,
  some with a double space ("Bayly @ Pickering Station"), folded.
- **Routes**: `route_id` equals the short name ("917", "900", "N1"); PULSE
  routes are 900, 901, 915 and 916 (long name "PULSE 900").
- **Real time**: `drtonline.durhamregiontransit.com/gtfsrealtime/TripUpdates`,
  keyless, `application/x-google-protobuf`, about 170 KB at 20:37 local, no
  Last-Modified; header timestamp 15 to 20 s behind the request, moving at
  least every 2 minutes (01:37:28 then 01:39:28 UTC on 2026-12-10). Same
  stop_ids, trip_ids and route_ids as the static GTFS (2026-12-10: every stop
  time update matches an `ids` entry once the bare code of the 11 `_merged_`
  codes is accepted, 88 updates of 5,078 otherwise; route 850, 3 updates, all
  cancelled trips, is not in the static GTFS: shown by its id). VehiclePositions exists, unused. Unknown paths answer
  403 (Azure Application Gateway).
- **Alerts**: `maps.durham.ca/OpenDataGTFS/alerts.pb`, listed on the portal
  ("GTFS-RT Service Alerts"), 295 bytes, Last-Modified 2023-08-29, one alert
  about the end of the 2023 strike: frozen, not used.
- **Headsigns**: destinations already ("Oshawa Centre Terminal", "B - North
  Campus Terminal"): no hook.
- **The decoder** (`src/api/gtfsRealtime.js`) is the sisters' one,
  cross-checked against `gtfs-realtime-bindings` 2.2.0. Re-run such a check
  if you touch the wire-format code.
- **Transitous**: ids are `ca-on-Durham-Region-Transit_<stop_id>`
  (`ca-on-Durham-Region-Transit_1695`), DRT real time included
  (`realTime: true`); a stop answers for the stops around it, filtered back
  to the code's own stop_ids. Usage policy: open-source non-commercial,
  User-Agent with a contact, stay light — keep the caches.
- **Politeness** (`src/api/http.js`): every request names the integration;
  a 429, a 5xx or no answer pauses that source (origin + path) for 1 minute
  doubling to 6 hours, never shorter than `Retry-After` (capped at 6 h);
  pauses run on the monotonic clock and are saved in `/data/pauses.json`
  dated on the wall clock; bodies are read up to 8 MB (errors 64 KB).
- Requests in flight together that fail together are one failure
  (`failuresInARow`: only a request sent after the last failure adds to the
  count); a good answer already on its way keeps the pause and puts the count back
  to one.
- "Departure approaching" fires once per passage (`passage` of a departure: its
  trip and its call at the stop) and threshold; the thresholds fired survive
  a long outage (5 min) and a configuration change (`forgetSceneReading`), not a
  restart.

## Conventions

- ES modules, Node >= 22, no runtime dependency besides the SDK. Do not add
  one without a strong reason (the 256 MB sandbox is why the GTFS-RT decoder is
  hand-written).
- Prettier decides formatting; ESLint decides the rest.
- Comments explain **why**, in full sentences, in English.
- Every user-visible string in the manifest, actions and widgets is bilingual
  (`{ en, fr }`); text features follow the `language` setting.
- **External ids, feature keys, manifest keys are forever**: Gladys keys the
  devices, their history, the scenes and the dashboards on them.
- **Features follow the core model.** Every feature has a numeric `min` and
  `max` (0/0 for text, `src/devices/featureRange.js`), `read_only` and
  `has_feedback`: Gladys answers HTTP 422 otherwise
  (`test/helpers/coreFeature.js` checks every device kind). Every device
  carries `poll_frequency` and `should_poll: true`: Gladys 5.3 polls them,
  and `src/devices/refreshLoop.js` covers the devices created before.
- **Created devices** are rebuilt from their params (`stop_code`, `routes`,
  `station_id`): never rename those params.
- **Versions belong to the Release workflow**: never edit `version` in
  `package.json` / the manifest, nor the `docker_image` tag, by hand.
- **Changelog**: every user-visible change adds a line under
  `## [Unreleased]` in `CHANGELOG.md`.
- **Never commit a personal stop**: use network landmarks in examples and
  tests (Oshawa Centre Terminal = 2595, Ajax Station = 2569, Whitby Station =
  2576, Pickering Parkway Terminal Platform B12 = 93112, Bayly Eastbound @
  Pickering Station = 1695 as the house).
- Tests never touch the network: `test/helpers/stubFetch.js` routes `fetch`.
  They do read the real `gtfs/` table: a regeneration that drops a landmark
  shows there.

## Roadmap ideas

- A lines device (PULSE 900, 901, 915, 916) if the Region starts updating
  `alerts.pb` again: fill `NETWORK.lines` and `realtime.alertsUrl`, put the
  line settings, trigger, action and widget back in the manifest (see
  gladys-mississauga-transit).
- Vehicle positions (`…/gtfsrealtime/VehiclePositions`), if a "where is my
  bus" feature is wanted.
- Ask the Transitous team for an explicit OK before the integration gets many
  users (their policy asks to be contacted for heavy use).
- Screenshots in the user documentation.
