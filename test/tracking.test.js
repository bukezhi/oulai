import test from 'node:test'
import assert from 'node:assert/strict'
import base from '../base.json' with { type: 'json' }
import landmarks from '../landmarks.json' with { type: 'json' }
import { lines, pins } from '../map.js'
import { titles, info } from '../content.js'
import { strings } from '../locales.js'
import { hikes } from '../hallasan.js'
import { count, group, track, totals, percentOf, previewPercent } from '../tracking.js'
const routes = base.map((r, i) => ({ ...r, points: [r.start, landmarks[i].slice(0, 2), r.end] }))
const visit = (log, [latitude, longitude], accuracy = 10) =>
  track(routes, log, { latitude, longitude, accuracy }, 123456)
test('All 27 routes, two A/B pairs, translated in five languages', () => {
  assert.equal(new Set(routes.map((r) => group(r.id))).size, 27)
  assert.equal(routes.length, 29)
  for (const [idx, r] of routes.entries()) {
    assert.ok(lines[r.id] && pins[r.id])
    assert.equal(landmarks[idx].length, 7)
    assert.ok(titles[idx] && info[idx])
    for (const [lat, lon] of r.points) assert.ok(lat > 33 && lat < 34 && lon > 126 && lon < 127)
  }
  for (const translations of [...titles, ...info, ...Object.values(strings)])
    assert.ok(translations.length === 5 && translations.every(Boolean))
})
test('Partial progress stays on the better branch, no mixing of sides', () => {
  const log = { '3-A': { marks: [1, 2, 0] }, '3-B': { marks: [0, 2, 3] } }
  assert.deepEqual(totals(routes, log), { done: 0, percent: 2 })
  log['3-A'].manual = 1
  log['3-B'].manual = 1
  assert.deepEqual(totals(routes, log), { done: 1, percent: 4 })
})
test('Shared endpoint alone, repeats, bad accuracy and distant fixes', () => {
  const log = {}
  assert.ok(visit(log, routes[0].start, 501).poor)
  assert.equal(visit(log, [39.9, 116.4]).hits.length, 0)
  assert.deepEqual(totals(routes, log), { done: 0, percent: 0 })
  assert.equal(visit(log, routes[0].end).choices.length, 2)
  assert.equal(visit(log, routes[0].end).hits.length, 0)
  assert.equal(totals(routes, log).done, 0)
})
test('Every route works independently in reverse, with no collateral completion', () => {
  for (const r of routes) {
    const log = {}
    for (const p of r.points.toReversed())
      track([r], log, { latitude: p[0], longitude: p[1], accuracy: 10 }, 123456)
    assert.equal(count(log[r.id]), 3, r.id)
    assert.equal(totals(routes, log).done, 1, r.id)
  }
})
test('100% requires all 27 numbers and works with either set of variants', () => {
  for (const skip of ['A', 'B']) {
    const log = {}
    const hikes = routes.filter((r) => !r.id.endsWith(skip))
    for (const r of hikes.slice(0, -1))
      for (const p of r.points) track([r], log, { latitude: p[0], longitude: p[1], accuracy: 10 }, 123456)
    assert.ok(totals(routes, log).percent < 100)
    for (const p of hikes.at(-1).points)
      track([hikes.at(-1)], log, { latitude: p[0], longitude: p[1], accuracy: 10 }, 123456)
    assert.deepEqual(totals(routes, log), { done: 27, percent: 100 })
  }
})
test('Completion rules: 0% none, 50% start/mid/end alone, 100% both start and end', () => {
  for (const r of [...routes, ...hikes]) {
    const log = {}
    const stop = (i) =>
      track([r], log, { latitude: r.points[i][0], longitude: r.points[i][1], accuracy: 15 }, 123456)
    stop(2)
    assert.equal(percentOf(log[r.id]), 50)
    stop(0)
    assert.equal(percentOf(log[r.id]), 100)
    assert.equal(stop(1).hits.length, 1)
    assert.equal(stop(1).hits.length, 0)
    assert.equal(percentOf(log[r.id]), 100)
  }
  assert.equal(percentOf({ marks: [0, 0, 0] }), 0)
  assert.equal(percentOf({ marks: [0, 1, 0] }), 50)
  assert.equal(percentOf({ marks: [1, 0, 0] }), 50)
  assert.equal(percentOf({ marks: [0, 0, 1] }), 50)
  assert.equal(percentOf({ marks: [1, 1, 0] }), 50)
  assert.equal(percentOf({ marks: [0, 1, 1] }), 50)
  assert.equal(percentOf({ marks: [1, 0, 1] }), 100)
  assert.equal(percentOf({ marks: [1, 1, 1] }), 100)
  assert.equal(percentOf({ manual: 123, marks: [0, 0, 0] }), 100)
})
test('Separate mountain totals and shared summit', () => {
  const log = {}
  const pos = { latitude: hikes[0].points[2][0], longitude: hikes[0].points[2][1], accuracy: 10 }
  assert.deepEqual(
    track(hikes, log, pos, 123).choices.map((c) => c.id),
    ['H1', 'H2', 'H3', 'H4', 'H5'],
  )
  assert.equal(totals(hikes, log).done, 0)
  for (const r of hikes) log[r.id] = { marks: [1, 0, 1] }
  assert.deepEqual(totals(hikes, log), { done: 7, percent: 100 })
  assert.deepEqual(totals(routes, log), { done: 0, percent: 0 })
})
test('1000m ends, 1500m waypoint, accuracy gate', () => {
  const r = hikes[0]
  const at = (i, m, accuracy = 500) =>
    track([r], {}, { latitude: r.points[i][0] + m / 111195, longitude: r.points[i][1], accuracy }, 123)
  for (const i of [0, 1, 2]) {
    const radius = i === 1 ? 1500 : 1000
    assert.equal(at(i, radius).hits.length, 1)
    assert.equal(at(i, radius - 1).hits.length, 1)
    assert.equal(at(i, radius + 1).hits.length, 0)
    assert.equal(at(i, 0, 501).poor, true)
  }
})

test('Overlapping stops do not award multiple stamps while stationary', () => {
  const r = hikes[5],
    log = {}

  for (let n = 0; n < 4; n++)
    track([r], log, { latitude: r.points[0][0], longitude: r.points[0][1], accuracy: 500 }, Date.now())
  assert.equal(count(log[r.id]), 1)
  assert.equal(percentOf(log[r.id]), 50)
})

test('Junction Plan A keeps single remaining choice for confirmation, previewPercent & nearby work', () => {
  const day = 1797465600000
  const log = { 1: { marks: [day, 0, day], gps: [day, 0, day] } }
  // At Route 1 end / Route 2 start junction: Route 1 end already checked, only Route 2 start remains
  const res = visit(log, routes[0].end, 15)
  assert.equal(res.hits.length, 0)
  assert.equal(res.near.length, 2)
  assert.equal(res.choices.length, 1)
  assert.equal(res.choices[0].id, '2')
  assert.equal(res.choices[0].i, 0)

  // previewPercent predictions
  assert.equal(previewPercent(undefined, 0), 50)
  assert.equal(previewPercent({ marks: [day, 0, 0] }, 2), 100)
  assert.equal(previewPercent({ marks: [0, day, 0] }, 0), 50)
  assert.equal(previewPercent({ marks: [0, day, 0] }, 2), 50)

  // Nearby closest list outside check-in range
  const jejuAirport = visit({}, [33.5113, 126.493], 20)
  assert.equal(jejuAirport.hits.length, 0)
  assert.equal(jejuAirport.near.length, 0)
  assert.equal(jejuAirport.nearby.length, 3)
  assert(jejuAirport.nearby[0].distance <= jejuAirport.nearby[1].distance)
})
