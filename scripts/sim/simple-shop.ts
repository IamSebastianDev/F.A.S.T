import { partSlots } from '../../src/game/car/part-slots'
import { PART } from '../../src/game/defs/part'
import { buyPart } from '../../src/game/season/buy-part'
import { type Run } from '../../src/game/season/run'
import { sellPart } from '../../src/game/season/sell-part'

/** Buy the priciest affordable part; when the bays are full, swap out the cheapest if the new one costs more. No crew, cards or restocks. */
export const simpleShop = (run: Run): Run => {
  let r = run
  const offers = r.shop.parts.map((p, i) => ({ p, i })).filter((o) => o.p).sort((a, b) => PART[b.p!.defId].cost - PART[a.p!.defId].cost)
  for (const { p, i } of offers) {
    const cost = PART[p!.defId].cost
    if (r.money < cost) continue
    if (r.parts.length >= partSlots(r.crew)) {
      const cheapest = [...r.parts].sort((a, b) => PART[a.defId].cost - PART[b.defId].cost)[0]
      if (PART[cheapest.defId].cost >= cost) continue
      r = sellPart(r, cheapest.uid)
    }
    r = buyPart(r, i) ?? r
  }
  return r
}
