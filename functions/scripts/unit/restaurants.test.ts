/** Unit tests for the restaurant-tables helpers (no network). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apiDate, apiTime, freeTables, resolveCity } from '../../src/mcp/tools/restaurants/ontopo';

test('city names in any spelling', () => {
  assert.equal(resolveCity('Tel Aviv'), 'tel-aviv');
  assert.equal(resolveCity('Tel-Aviv Yafo'), 'tel-aviv');
  assert.equal(resolveCity('Nétanya'), 'netanya');
  assert.equal(resolveCity('Natanya'), 'netanya');
  assert.equal(resolveCity('Bat Yam'), 'holon');
  assert.equal(resolveCity('Paris'), undefined);
  assert.equal(resolveCity(''), undefined);
});

test('dates and times', () => {
  assert.equal(apiDate('2026-12-05'), '20261205');
  assert.equal(apiDate('2026-02-30'), undefined);
  assert.equal(apiDate('05/12/2026'), undefined);
  assert.equal(apiTime('20:30'), '2030');
  assert.equal(apiTime('8:05'), '0805');
  assert.equal(apiTime('25:00'), undefined);
});

test('free tables: only bookable times, nearest to the requested one, in clock order', () => {
  const opt = (time: string, method = 'seat') => ({ time, method });
  const response = {
    posts: [
      {
        post: { venue_name: 'A', page_slug: '111' },
        availability: { areas: [
          { name: 'Inside', options: [opt('1900'), opt('1930'), opt('2000'), opt('2015', 'standby'), opt('2130')] },
          { name: 'Bar', options: [opt('2000'), opt('2045'), opt('2200')] },
        ] },
      },
      { post: { venue_name: 'Full', page_slug: '222' }, availability: { areas: [{ options: [opt('2000', 'standby'), opt('2030', 'phone')] }] } },
      { post: { venue_name: '', page_slug: '333' }, availability: { areas: [{ options: [opt('2000')] }] } },
      { post: { venue_name: 'B', page_slug: '444' }, availability: { areas: [{ options: [opt('1800')] }] } },
    ],
  };
  assert.deepEqual(freeTables(response, '2000'), [
    { name: 'A', times: ['19:00', '19:30', '20:00', '20:45'], bookingUrl: 'https://ontopo.com/en/il/page/111' },
    { name: 'B', times: ['18:00'], bookingUrl: 'https://ontopo.com/en/il/page/444' },
  ]);
  assert.deepEqual(freeTables(response, '2000', 1).map((t) => t.name), ['A']);
  assert.deepEqual(freeTables({}, '2000'), []);
  assert.deepEqual(freeTables(null, '2000'), []);
});
