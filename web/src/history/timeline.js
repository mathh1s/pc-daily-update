import { totalOf } from '../builds/totals'

const priceOn = (date) => (part) => (part.history.findLast((point) => point.date <= date) ?? part.history[0]).price

export function totalsOverTime(builds, overview) {
  const dates = [...new Set(overview.parts.flatMap((part) => part.history.map((point) => point.date)))].sort()
  return dates.map((date) => ({
    date,
    totals: builds.map((build) => totalOf(build, overview, priceOn(date))),
  }))
}

export function priceChanges(parts) {
  return parts
    .flatMap((part) =>
      part.history.slice(1).map((point, index) => ({
        part,
        date: point.date,
        from: part.history[index].price,
        to: point.price,
      })),
    )
    .filter((change) => change.from !== change.to)
    .sort((a, b) => b.date.localeCompare(a.date))
}
