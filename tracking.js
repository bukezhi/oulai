export const group = (id) => id.replace(/-[AB]$/, '')
export const marked = (row, i) => row?.marks?.[i] || (i !== 1 && row?.manual) || 0
export const count = (row) => [0, 1, 2].filter((i) => marked(row, i)).length
export const percentOf = (row) => {
  const start = !!marked(row, 0)
  const mid = !!marked(row, 1)
  const end = !!marked(row, 2)
  if (start && end) return 100
  if (start || mid || end) return 50
  return 0
}
export function previewPercent(row, i) {
  const marks = [0, 1, 2].map((k) => (k === i ? 1 : marked(row, k)))
  return percentOf({ marks })
}
export function totals(routes, log) {
  const best = new Map()
  for (const { id } of routes) best.set(group(id), Math.max(best.get(group(id)) || 0, percentOf(log[id])))
  const steps = [...best.values()]
  return {
    done: steps.filter((n) => n === 100).length,
    percent: Math.round(steps.reduce((a, b) => a + b, 0) / steps.length),
  }
}
export function meters([lat, lon], [x, y]) {
  return 111195 * Math.hypot(lat - x, (lon - y) * Math.cos(((lat + x) * Math.PI) / 360))
}
export const radius = (i) => (i === 1 ? 1500 : 1000)
export function track(routes, log, { latitude, longitude, accuracy }, time) {
  if (![latitude, longitude, accuracy].every(Number.isFinite) || accuracy > 500 || accuracy < 0)
    return { poor: true }
  const hits = [],
    near = [],
    allClosest = []
  let nearest = null
  for (const { id, points } of routes) {
    let closestNear
    let closestAny
    points.forEach((point, i) => {
      const distance = meters(point, [latitude, longitude])
      if (!nearest || distance < nearest.distance) nearest = { id, i, distance }
      if (!closestAny || distance < closestAny.distance) closestAny = { id, i, distance }
      if (distance <= radius(i) + 1e-7 && (!closestNear || distance < closestNear.distance))
        closestNear = { id, i, distance }
    })
    if (closestAny) allClosest.push(closestAny)
    // Overlapping circles on short trails must not grant extra stamps on repeated fixes.
    if (closestNear) near.push(closestNear)
  }
  // Never credit several routes from one GPS fix at a junction.
  near.sort((a, b) => a.distance - b.distance)
  allClosest.sort((a, b) => a.distance - b.distance)
  const nearby = allClosest.slice(0, 3)
  const choices = near.filter(({ id, i }) => !log[id]?.gps?.[i])
  if (near.length > 1) return { hits, nearest, near, nearby, choices }
  if (choices.length) {
    const { id, i } = choices[0]
    const row = (log[id] ??= { marks: [0, 0, 0] })
    const stamp = jejuDay(time)
    row.marks[i] = stamp
    ;(row.gps ??= [0, 0, 0])[i] = stamp
    hits.push({ id, i })
  }
  return { hits, nearest, near, nearby }
}

// A date is represented by midnight UTC of the calendar day in Jeju (UTC+9).
export function jejuDay(time) {
  return time > 0 && Number.isSafeInteger(time)
    ? Math.max(86400000, Math.floor((time + 32400000) / 86400000) * 86400000)
    : 0
}
export function resultLog(source) {
  const out = {}
  for (const [id, row] of Object.entries(source || {})) {
    if (!/^(?:H)?[0-9]+(?:-[AB12])?$/.test(id) || !row?.marks) continue
    const dates = (k) => [0, 1, 2].map((i) => jejuDay(row[k]?.[i]))
    out[id] = { marks: dates('marks'), gps: dates('gps') }
    if (row.manual) out[id].manual = jejuDay(row.manual)
  }
  return out
}
export function validRegion(s) {
  return typeof s === 'string' && s.length <= 100 && !/[0-9０-９]/.test(s)
}
