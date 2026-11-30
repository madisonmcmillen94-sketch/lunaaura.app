export interface ShopItemInput {
  id: string
  qty: number
}

export const SHOP_CATALOG: Record<string, { name: string; unitAmount: number }> = {
  'chakra-tumbled-stone-set': { name: 'Seven Stone Chakra Set', unitAmount: 2600 },
  'amethyst-bead-bracelet': { name: 'Amethyst Bead Bracelet', unitAmount: 2400 },
  'backflow-incense-burner-bundle': { name: 'Backflow Incense Burner & Cones Set', unitAmount: 2900 },
  'botanical-bath-soak-sachets': { name: 'Botanical Bath Soak Sachets — Set of 3', unitAmount: 2200 },
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 5000
export const FLAT_SHIPPING_CENTS = 599

export function parseShopItems(raw: unknown): ShopItemInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null
  const out: ShopItemInput[] = []
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') return null
    const { id, qty } = entry as { id?: unknown; qty?: unknown }
    if (typeof id !== 'string' || !(id in SHOP_CATALOG)) return null
    if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1 || qty > 10) return null
    out.push({ id, qty })
  }
  return out
}

export function shopSubtotalCents(items: ShopItemInput[]): number {
  return items.reduce((sum, i) => sum + SHOP_CATALOG[i.id].unitAmount * i.qty, 0)
}

export function itemsToMetadata(items: ShopItemInput[]): string {
  return items.map((i) => `${i.id}:${i.qty}`).join(',')
}

export function parseItemsMetadata(value: string | undefined | null): ShopItemInput[] {
  if (!value) return []
  const out: ShopItemInput[] = []
  for (const part of value.split(',')) {
    const [id, qtyRaw] = part.split(':')
    const qty = Number(qtyRaw)
    if (id && id in SHOP_CATALOG && Number.isInteger(qty) && qty >= 1) out.push({ id, qty })
  }
  return out
}
