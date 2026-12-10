# Third-party notices

Durham Transit for Gladys (gladys-durham-transit)
Copyright 2026 the gladys-durham-transit contributors, Apache License 2.0
(see LICENSE).

## Code

This product includes software adapted from:

- gladys-transport-commun-lyonnais
  (https://github.com/prohand/gladys-transport-commun-lyonnais), licensed
  under the Apache License 2.0: src/devices/pollSchedule.js, stateCache.js,
  readings.js, featureRange.js, publish.js, refreshLoop.js, and the
  structure of index.js, src/devices/index.js, src/scenes/ and src/widgets/.
- integration-template-js
  (https://github.com/GladysAssistant/integration-template-js), licensed
  under the Apache License 2.0: the GitHub workflows, the release script, the
  Dockerfile and the lint configuration.
- gladys-mississauga-transit
  (https://github.com/LM1LC3N7/gladys-mississauga-transit),
  gladys-york-region-transit, gladys-stm and their sister integrations,
  licensed under the Apache License 2.0: the rest of the code.

The only runtime dependency, @gladysassistant/integration-sdk, is licensed
under the Apache License 2.0.

## Data

Contains public sector information made available under The Regional
Municipality of Durham's Open Data Licence:
https://www.durham.ca/en/regional-government/open-data.aspx

This product includes data derived from the Durham Region Transit static
GTFS (gtfs/stops.json, gtfs/routes.json), made available by the Regional
Municipality of Durham under the Region of Durham Open Data Licence v1.0. The
data are provided "as is", without warranty. Their use here does not suggest
any official status, nor that the Regional Municipality of Durham endorses
this software or its use of the data. No public sector logo, trade-mark,
slogan or crest is used.

Data sources (not distributed with this software), listed on
https://opendata.durham.ca/ :

- DRT static GTFS (https://maps.durham.ca/OpenDataGTFS/GTFS_Durham_TXT.zip);
- DRT GTFS-Realtime trip updates
  (https://drtonline.durhamregiontransit.com/gtfsrealtime/TripUpdates), under
  the same licence;
- Transitous (https://transitous.org/sources/), community routing service
  built on the DRT timetables and OpenStreetMap (© OpenStreetMap
  contributors, ODbL).

## Trademarks

Durham Region Transit, DRT, PULSE and their logos are trademarks of the
Regional Municipality of Durham; this integration is unofficial, not
affiliated with nor endorsed by the Region.
