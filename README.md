# Durham Transit (DRT) for Gladys

External integration for [Gladys Assistant](https://gladysassistant.com) that
brings Durham Region Transit (DRT), the buses of the Regional Municipality of
Durham (Ontario: Pickering, Ajax, Whitby, Oshawa, Clarington, and the north of
the Region), into your smart home:

- **next DRT bus departures in real time** for every stop (PULSE routes
  included).

**Nothing to configure, no key, no account:** the integration reads the
location of the house from Gladys and offers the closest stops in the
Discover tab, named the way people know them ("DRT – Bayly Eastbound @
Pickering Station (917 → Oshawa Centre Terminal)").

**No line status**: the "GTFS-RT Service Alerts" file listed on the Region's
open data portal has not changed since 2023-08-29; a line status read from it
would always be unknown, so this version has no lines device (see TODO.md
"Decisions").

**Unofficial**: not affiliated with, nor endorsed by, Durham Region Transit or
the Regional Municipality of Durham. Durham Region Transit, DRT, PULSE and
their logos are trademarks of the Regional Municipality of Durham; no DRT or
Region logo is used (the Region of Durham Open Data Licence does not cover
public sector logos, trade-marks, slogans or crests). Contains public sector
information made available under The Regional Municipality of Durham's
[Open Data Licence](https://www.durham.ca/en/regional-government/open-data.aspx).

User documentation: [français](docs/fr.md) · [English](docs/en.md).

## What you get in Gladys

| Kind                  | Content                                        |
| --------------------- | ---------------------------------------------- |
| Devices               | one per stop (minutes to wait, route, summary) |
| Dashboard widgets     | departures board                               |
| Scene triggers        | departure approaching (1–15 min)               |
| Scene actions         | read the next departures of a stop             |
| Configuration buttons | find a stop by name                            |

Requires Gladys **5.3.0** or later.

## How it works

- **The stop table** (`gtfs/stops.json`, `gtfs/routes.json`) is generated
  from the DRT static GTFS (`maps.durham.ca/OpenDataGTFS/GTFS_Durham_TXT.zip`,
  listed on [opendata.durham.ca](https://opendata.durham.ca/)) by
  `npm run update-stops` and ships with the image. It answers the stop search
  and the "near my home" suggestions without any request. Stop codes have two
  to five digits, written on the stop sign ("1695", "93112"); they are never
  padded.
- **Departures**: the DRT GTFS-Realtime TripUpdates
  (`drtonline.durhamregiontransit.com/gtfsrealtime/TripUpdates`, open, no
  key), read once a minute for every watched stop at once (never under 30 s in normal running).
  Same stop, trip and route ids as the static GTFS.
- **Directions and stop descriptions**: [Transitous](https://transitous.org/sources/).
- **Politeness**: a User-Agent naming the integration, one read of the feed
  per interval whatever the number of stops, bodies bounded (8 MB), and a
  pause per source after a 429, a 5xx or no answer (1 minute doubling up to
  6 hours, `Retry-After` kept), saved in `/data/pauses.json`.

## Development

```bash
npm install
npm test               # node --test, no network access
npm run lint           # ESLint
npm run format:check   # Prettier, as the CI runs it
npm run update-stops   # regenerate gtfs/ from the DRT static GTFS
node scripts/mutants.mjs   # the mutants of scripts/mutants.json, each must fail a test
npx github:GladysAssistant/integration-store .   # store admission checks
```

The project follows the official
[integration template](https://github.com/GladysAssistant/integration-template-js):
Node 22+, ES modules, the Gladys SDK as the only runtime dependency, a Docker
image published to GHCR by the Release workflow. It shares its code with
[gladys-mississauga-transit](https://github.com/LM1LC3N7/gladys-mississauga-transit),
[gladys-york-region-transit](https://github.com/LM1LC3N7/gladys-york-region-transit),
[gladys-stm](https://github.com/LM1LC3N7/gladys-stm) and the other Canadian
networks: the network lives in `src/network.js`. See [CLAUDE.md](CLAUDE.md)
for the architecture and the conventions.

### Publishing a version

1. In GitHub: **Actions → Release → Run workflow**. It bumps the version
   everywhere, rolls the changelog, tags, builds the multi-arch image
   (`linux/amd64`, `linux/arm64`) and creates the GitHub Release.
2. The first time only: make the GHCR package **public**
   (`github.com/LM1LC3N7/gladys-durham-transit/pkgs/container/gladys-durham-transit`
   → Package settings → Change visibility). The store refuses an image it
   cannot pull.
3. Add the topic `gladys-assistant-integration` to the repository: the store
   indexer picks the integration up within the hour.

## Data and licences

- Stop list and real time: DRT data made available by the Regional
  Municipality of Durham under the Region of Durham
  [Open Data Licence v1.0](https://www.durham.ca/en/regional-government/open-data.aspx)
  (world-wide, royalty-free, perpetual, non-exclusive licence to copy,
  publish, distribute, adapt and use commercially; credit optional; no
  official status or endorsement may be suggested; logos and trade-marks not
  covered; provided "as is"). Feeds listed on
  [opendata.durham.ca](https://opendata.durham.ca/) ("GTFS Static Schedule",
  "GTFS-RT Trip Updates").
- Directions and stop descriptions: [Transitous](https://transitous.org/sources/)
  (free community service; the integration sends a User-Agent naming it and
  caches every description for a day).
- Code: Apache License 2.0. Parts of `src/devices/` are adapted from
  [prohand/gladys-transport-commun-lyonnais](https://github.com/prohand/gladys-transport-commun-lyonnais)
  (Apache-2.0), see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
