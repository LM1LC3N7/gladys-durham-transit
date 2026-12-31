# Durham Transit (DRT)

The **next Durham Region Transit (DRT) bus departures** in real time near
your home, in Gladys: Pickering, Ajax, Whitby, Oshawa, Clarington and the
north of the Region, PULSE routes included.

Unofficial integration: it is not affiliated with, nor endorsed by, Durham
Region Transit or the Regional Municipality of Durham. It carries no DRT or
Region logo: the Region of Durham Open Data Licence does not cover public
sector logos, trade-marks, slogans or crests.

It was tested against the live DRT feed, never in a real home: tell us on the
Gladys forum how it behaves for you.

## Get started in 3 steps

No technical knowledge is needed, and no account: there is **nothing to
create, no key**.

1. **Check the address of your house in Gladys**: _Settings → Houses_. The
   house must have a position on the map. The integration uses it to find the
   stops near you. The position stays in your Gladys.
2. **Install the integration** from the integration catalog, and accept the
   access to the house location. Open its configuration page and press
   **Save**, without filling anything in.
3. Open the **Discover** tab of the integration. The 3 stops closest to your
   home are offered there, with their name and the direction of their routes,
   e.g. "DRT – Bayly Eastbound @ Pickering Station (917 → Oshawa Centre
   Terminal)". Press **Add** on each one you want.

That's it. You now get the **next departures** at each stop.

The message at the top of the configuration page tells you what to do next.
For example: "Ready: 3 stops to add. Open the Discover tab…".

Device names start with **DRT –**, so they are easy to find in the device
list of Gladys. You can rename them freely in Gladys.

### Showing the departures on the dashboard

1. Open the dashboard, then press **Edit**.
2. Add a widget and choose **DRT departures**.
3. Choose the stop, then save.

Departures tracked in real time are green. Scheduled times carry a **~** and
are grey: "~12 min" means "scheduled in 12 minutes".

## No line status

DRT publishes no live service alerts: the "GTFS-RT Service Alerts" file listed
on the Region's open data portal has not changed since August 2023. A line
status read from it would always be unknown, so this integration has no lines
device, no line widget and no line scene. It will come if the Region starts
updating that file.

## Where the departures come from

- **Buses**: the DRT real-time predictions (GTFS-Realtime, open, no key),
  read once a minute for all your stops at once. The integration never reads
  them more often than every 30 seconds in normal running (a restart, or saving a changed setting, reads once at once).
- **Directions and stop descriptions**: Transitous, a free community
  service, asked about once a day per stop (a restart of the integration
  asks again).

When the DRT server answers with an error, is overloaded (HTTP 429, 5xx) or does
not answer, the integration leaves it alone for a minute, then 2, 4… up to 6
hours, or longer if the server asks for it (`Retry-After`, capped at 6 hours).
This pause survives a restart of the integration. One failed read changes
nothing on the devices; after about 3 minutes of failures (3 failed reads in a
row at least), they show 999, an empty route and “No data right now” in the
summary, and the status line of the integration says when the next try is, until
the next good read. The widgets and the scene actions say it too.

## Watching other stops (work, school…)

For a stop far from home:

1. At the bottom of the configuration page, press **Find a stop**. Type a
   street, a terminal or the stop number, e.g. "Oshawa Centre Terminal" or
   "Bayly Liverpool".
2. The answer lists the stops with their number and the direction of their
   routes, e.g. `2595 — Oshawa Centre Terminal (917 → …)`.
3. Copy the number (`2595`) in **Stops**, save, then add the stop in the
   **Discover** tab.

The number is the one written on the DRT stop sign, two to five digits
(`10`, `1695`, `93112`), typed as written. Each platform of a terminal may
have its own number (Pickering Parkway Terminal Platform B12 is `93112`).

### Going further

The **Stops** field accepts several numbers separated by commas, a route
filter after `@` and a name after `:`.

| Entry                  | Meaning                                   |
| ---------------------- | ----------------------------------------- |
| `2595`                 | every route calling at stop 2595          |
| `2595@917`             | route 917 only                            |
| `2595@917\|901`        | routes 917 and 901                        |
| `2595@917:Bus to work` | route 917, displayed as "Bus to work"     |
| `93112@900`            | PULSE 900, Pickering Parkway Terminal B12 |

Routes are named by their number, as signed: `917`, `900`, `N1`.

## What each device holds

**Stop:**

- **Next departure**, **Departure 2**…: the minutes to wait. 999 means no
  departure is coming, or no data right now.
- **Next departure route**…: the route ("917", "900").
- **Next departures**: a summary, e.g. `917 3 min · 901 11 min`.

## Scenes

**Trigger:**

- **Departure approaching**: a departure gets under 1, 2, 3, 5, 10 or 15
  minutes. Example: "when the 917 is 5 minutes away, turn the hall light on".
  999 on a device can also mean "no data right now".

**Action:**

- **Read the next departures**: e.g. a message every morning "Your 917 comes
  in {{minutes}} minutes".

## Troubleshooting

| Message or symptom                                | What to do                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| "set the address of your house"                   | _Settings → Houses_: place the house on the map, then save the configuration of the integration again. |
| "Gladys did not share the location of your house" | Reinstall the integration and accept the location access, or type stop numbers.                        |
| Nothing in the Discover tab                       | Read the message of the configuration page: it says what is missing.                                   |
| "Stop … is not in the DRT stop list"              | Check the number on the sign. A brand new stop comes with the next version of the integration.         |
| "DRT did not answer well lately: next try in …"   | Nothing to do: the integration tries again by itself at that time; the devices show 999.               |
| A stop stays at 999                               | No departure coming (at night), or a route filter matching no route of the stop.                       |

## Privacy, data and licences

- The house location is only used to look the nearby stops up, in the stop
  list shipped with the integration: it is sent nowhere.
- Contains public sector information made available under The Regional
  Municipality of Durham's
  [Open Data Licence](https://www.durham.ca/en/regional-government/open-data.aspx):
  the DRT static GTFS (the stop list, updated with every version) and the DRT
  real time, listed on [opendata.durham.ca](https://opendata.durham.ca/). The
  data comes "as is", without any guarantee from the Region, and its use here
  suggests no official status nor endorsement.
- Durham Region Transit, DRT, PULSE and their logos are trademarks of the
  Regional Municipality of Durham; this integration is unofficial, not
  affiliated with nor endorsed by the Region.
- Directions and stop descriptions: [Transitous](https://transitous.org/sources/),
  a free community service, from the DRT data.
- Integration code: Apache 2.0 licence.
