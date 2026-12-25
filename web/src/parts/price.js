export const latest = (part) => part.history.at(-1)

export const currentPrice = (part) => latest(part).price

export function lastChange(part) {
  const now = currentPrice(part)
  const before = part.history.findLast((point) => point.price !== now)
  return before ? now - before.price : 0
}
