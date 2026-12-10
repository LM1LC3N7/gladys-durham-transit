// -----------------------------------------------------------------------------
// The stop table (gtfs/) and the script that generates it.
// -----------------------------------------------------------------------------

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import {
  fold,
  normalizeRoute,
  routeLabel,
  searchStops,
  stopByCode,
  stopsNear,
} from '../src/api/stops.js';
import {
  buildRoutes,
  buildStops,
  parseCsv,
  routeLabel as gtfsRouteLabel,
  zipEntries,
} from '../scripts/update-stops.mjs';
import { NETWORK, tidyName } from '../src/network.js';

test('a stop code gives its name, its position and its GTFS stop_ids', () => {
  const stop = stopByCode('2595');
  assert.equal(stop.name, 'Oshawa Centre Terminal');
  assert.deepEqual(stop.ids, ['2595']);
  assert.deepEqual(stop.query, ['2595']);
  assert.equal(stop.scheduleOnly, false);
  assert.equal(stopByCode('1695').name, 'Bayly Eastbound @ Pickering Station');
  assert.equal(stopByCode(' 1695 '), stopByCode('1695'));
  // DRT codes have two to five digits and are never padded.
  assert.equal(stopByCode('10').name, 'Garden Northbound @ Bassett (South stop)');
  assert.equal(stopByCode('010'), null);
  assert.equal(stopByCode('01695'), null);
  assert.equal(stopByCode('169a'), null);
  // A code of merged stop_ids ("1591_merged_94440", "1591_merged_94451")
  // is one stop with both ids, and the bare code the real-time feed uses.
  assert.deepEqual(stopByCode('1591').ids, ['1591_merged_94440', '1591_merged_94451', '1591']);
  assert.deepEqual(stopByCode('1591').query, ['1591_merged_94440', '1591_merged_94451']);
  assert.equal(stopByCode('00000'), null);
});

test('route ids become the labels riders use', () => {
  assert.equal(routeLabel('917'), '917');
  assert.equal(routeLabel('900'), '900');
  assert.equal(routeLabel('nope'), null);
  assert.equal(normalizeRoute(' 0917 '), '917');
  assert.equal(normalizeRoute('0'), '0');
  assert.equal(normalizeRoute('45a'), '45A');
});

test('the stops near a point come closest first, within the radius', () => {
  // Bayly Eastbound @ Pickering Station (1695); Bayly Eastbound @ Liverpool
  // (1694) is 143 m away.
  const near = stopsNear({ lat: 43.829157, lon: -79.084959 }, 150);
  assert.ok(near.length > 1);
  assert.ok(near.every((stop) => stop.distance <= 150));
  assert.deepEqual(
    near.map((stop) => stop.distance),
    [...near.map((stop) => stop.distance)].sort((a, b) => a - b),
  );
  assert.equal(near[0].code, '1695');
});

test('the search matches every word of the query, or the code itself', () => {
  // Two stops of a crossing share a name, not a code.
  const codes = searchStops('garrard northbound dryden').map((stop) => stop.code);
  assert.ok(codes.includes('356') && codes.includes('93737'), codes.join());
  assert.equal(searchStops('2595')[0].code, '2595');
  assert.deepEqual(searchStops('   '), []);
  assert.equal(fold('Côte-des-Neiges'), 'cote des neiges');
});

test('the feed names, in capitals, read in mixed case; acronyms stay', () => {
  assert.equal(tidyName('SIMCOE / TAUNTON'), 'Simcoe / Taunton');
  assert.equal(tidyName('WHITBY GO STATION'), 'Whitby GO Station');
  assert.equal(tidyName('KING EASTBOUND @ SIMCOE'), 'King Eastbound @ Simcoe');
  // A name already in mixed case is the operator's choice (DRT's are).
  assert.equal(tidyName('Bayly Eastbound @ Liverpool'), 'Bayly Eastbound @ Liverpool');
  assert.equal(stopByCode('1694').name, 'Bayly Eastbound @ Liverpool');
  // The double spaces of the feed ("Bayly  @ Pickering Station") are one.
  assert.equal(
    NETWORK.gtfs.stopName({ stop_name: 'Bayly  @ Pickering Station' }),
    'Bayly @ Pickering Station',
  );
  assert.equal(stopByCode('1771').name, 'Bayly @ Pickering Station');
  // DRT routes keep their short name ("917", "N1"), not "PULSE 900".
  assert.equal(
    gtfsRouteLabel({ route_id: '900', route_short_name: '900', route_long_name: 'PULSE 900' }),
    '900',
  );
});

test('the CSV parser handles quotes, commas in fields and a byte order mark', () => {
  const rows = parseCsv('﻿stop_id,stop_name\r\n1,"Main St, ""North"""\n2,Plain\n');
  assert.deepEqual(rows, [
    { stop_id: '1', stop_name: 'Main St, "North"' },
    { stop_id: '2', stop_name: 'Plain' },
  ]);
});

test('the stop table groups the platforms of a station under its code', () => {
  const rows = parseCsv(
    [
      'stop_id,stop_code,stop_name,stop_lat,stop_lon,location_type,parent_station',
      'S,3009,RIDEAU,45.4262,-75.6917,1,',
      'A,3009,RIDEAU A,45.4261,-75.6916,0,S',
      'B,3009,RIDEAU B,45.4263,-75.6918,0,S',
      'E,,RIDEAU ENTRANCE,45.4263,-75.6918,2,S',
      'X,0513,WOODROFFE / STRANDHERD,45.27,-75.75,0,',
      'Y,0513,STRANDHERD / WOODROFFE,45.27,-75.75,0,',
      'Z,,NO CODE,45,-75,0,',
    ].join('\n'),
  );
  const stops = buildStops(rows, (row) => row.stop_name);
  assert.deepEqual(stops, [
    ['0513', 'WOODROFFE / STRANDHERD', 45.27, -75.75, ['X', 'Y'], ['X', 'Y']],
    ['3009', 'RIDEAU', 45.4262, -75.6917, ['S', 'A', 'B'], ['S']],
  ]);
  assert.equal(gtfsRouteLabel({ route_id: '1', route_short_name: '099' }), '99');
  // A network versioning its route_ids (ETS): the short name maps too.
  assert.deepEqual(
    buildRoutes([
      { route_id: '201-20786', route_short_name: '201' },
      { route_id: '201-20801', route_short_name: '201' },
      { route_id: '7', route_short_name: '7' },
    ]),
    { 7: '7', 201: '201', '201-20786': '201', '201-20801': '201' },
  );
  assert.equal(
    gtfsRouteLabel({ route_id: '2', route_short_name: '', route_long_name: 'Expo Line' }),
    'Expo Line',
  );
});

test('the ZIP reader finds a deflated file in an archive', () => {
  const name = Buffer.from('stops.txt');
  const content = Buffer.from('stop_id\n1\n');
  const data = deflateRawSync(content);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(content.length, 22);
  local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(content.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(0, 42);
  const centralOffset = local.length + name.length + data.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + name.length, 12);
  end.writeUInt32LE(centralOffset, 16);
  const zip = Buffer.concat([local, name, data, central, name, end]);
  const entries = zipEntries(zip);
  assert.equal(entries.get('stops.txt')().toString(), 'stop_id\n1\n');
  assert.throws(() => zipEntries(Buffer.alloc(40)), /Not a ZIP/);
});

test('the Region of Durham Open Data Licence travels with the data and every text', async () => {
  const { readFileSync } = await import('node:fs');
  const url = NETWORK.gtfs.termsUrl;
  assert.equal(url, 'https://www.durham.ca/en/regional-government/open-data.aspx');
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  for (const path of ['README.md', 'docs/en.md', 'docs/fr.md', 'THIRD_PARTY_NOTICES.md']) {
    assert.ok(read(path).includes(url), `${path} lacks the terms URL`);
  }
  for (const path of ['gtfs/stops.json', 'gtfs/routes.json']) {
    assert.equal(JSON.parse(read(path)).terms, url, `${path} lacks the terms field`);
  }
  assert.ok(read('scripts/update-stops.mjs').includes('NETWORK.gtfs.termsUrl'));
});

test('the real table accepts the bare code of every stop whose ids are merged', () => {
  const table = JSON.parse(readFileSync(new URL('../gtfs/stops.json', import.meta.url), 'utf8'));
  let merged = 0;
  for (const [code, , , , ids] of table.stops) {
    if (!ids.some((id) => id.startsWith(`${code}_merged_`))) continue;
    merged += 1;
    assert.ok(ids.includes(code), `stop ${code}: the feed's bare stop_id is not in ids`);
  }
  assert.ok(merged >= 11);
});

test('buildStops adds the bare code next to the "<code>_merged_<n>" ids', () => {
  const rows = [
    { stop_id: '1591_merged_1', stop_code: '1591', stop_name: 'A', stop_lat: '1', stop_lon: '2' },
    { stop_id: '1591_merged_2', stop_code: '1591', stop_name: 'A', stop_lat: '1', stop_lon: '2' },
    { stop_id: '1695', stop_code: '1695', stop_name: 'B', stop_lat: '1', stop_lon: '2' },
  ];
  const [merged, plain] = buildStops(rows, (row) => row.stop_name);
  assert.deepEqual(merged[4], ['1591_merged_1', '1591_merged_2', '1591']);
  assert.deepEqual(merged[5], ['1591_merged_1', '1591_merged_2']);
  assert.deepEqual(plain[4], ['1695']);
});
