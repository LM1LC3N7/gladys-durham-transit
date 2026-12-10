# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

### Added

- First version, derived from gladys-mississauga-transit (the code base shared
  with gladys-york-region-transit, gladys-stm and the other Canadian
  networks).
- Next departures of every DRT stop, in real time, without any key or account
  (DRT GTFS-Realtime TripUpdates).
- The closest stops suggested from the house location; stop search by name
  or number, in the stop list shipped with the image.
- Dashboard widget, scene trigger and scene action for the departures.
- A pause per source after a 429, a 5xx or no answer (1 minute doubling up to
  6 hours, `Retry-After` kept), saved in `/data`; bounded response bodies; the
  configuration read again on `connected` until Gladys answers.
- No line status: the DRT service alerts file has not changed since 2023.
