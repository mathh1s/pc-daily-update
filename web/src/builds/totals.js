import { currentPrice } from '../parts/price'

export const partsOf = (build, parts) => build.parts.map((id) => parts.find((part) => part.id === id))

export function totalOf(build, overview, priceOf = currentPrice) {
  return partsOf(build, overview.parts).reduce((sum, part) => sum + priceOf(part), overview.shipping)
}
