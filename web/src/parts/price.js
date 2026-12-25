export const latest = (part) => part.history.at(-1)

export const currentPrice = (part) => latest(part).price

export const previousPrice = (part) => part.history.findLast((point) => point.price !== currentPrice(part))?.price

export const lastCheck = (parts) => parts.map((part) => latest(part).date).sort().at(-1)
