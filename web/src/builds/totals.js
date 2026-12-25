import { currentPrice } from '../parts/price'

export function partsOf(build, parts) {
  return parts.filter((part) => part.slot === 'shared' || part.id === build.gpu || part.id === build.ram)
}

export function totalOf(build, overview, priceOf = currentPrice) {
  return partsOf(build, overview.parts).reduce((sum, part) => sum + priceOf(part), overview.shipping)
}
