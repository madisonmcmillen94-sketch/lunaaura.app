export interface ShopProduct {
  id: string
  slug: string
  name: string
  price: number
  tagline: string
  description: string
  highlights: string[]
  inPractice: string
  inBox: string[]
  shipsFrom: string
}

export const FREE_SHIPPING_THRESHOLD = 50
export const FLAT_SHIPPING = 5.99

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'chakra-tumbled-stone-set',
    slug: 'chakra-tumbled-stone-set',
    name: 'Seven Stone Chakra Set',
    price: 26,
    tagline: 'Seven tumbled stones, one for each energy center in the traditional chakra system.',
    description:
      'Seven tumbled stones in a gift box, one chosen for each of the seven chakras in the traditional system that runs from the base of the spine to the crown of the head. Each stone is smooth from tumbling — made to be held, carried in a pocket, or set out where you will see it. The included card names every stone and the energy center it is traditionally paired with.',
    highlights: [
      'Seven genuine tumbled stones, one per chakra in the traditional system',
      'Smooth, palm-friendly finish — made to be held during practice',
      'Gift box with a LunaAura card naming each stone and its traditional association',
      'Pairs with LunaAura\u2019s birth chart and body-map features — find the stones that match your chart',
    ],
    inPractice:
      'Lay the stones along the body during a body-scan or Breathe session in the app, in the order of the traditional map — a physical way to follow the same body-first attention the Journal asks for.',
    inBox: ['7 tumbled stones (one per chakra)', 'Gift box', 'LunaAura card naming each stone and its traditional association'],
    shipsFrom: 'Ships from a US or partner warehouse — see Shipping & Returns for timelines.',
  },
  {
    id: 'amethyst-bead-bracelet',
    slug: 'amethyst-bead-bracelet',
    name: 'Amethyst Bead Bracelet',
    price: 24,
    tagline: 'Natural amethyst, worn where you can see it — a small, steady point of attention through the day.',
    description:
      'An 8 mm stretch bracelet of natural amethyst beads, strung to be worn all day. In traditional stone lore, amethyst is the stone paired with the crown and with quiet, clear-headed moments — which is why it has been worn as jewelry for thousands of years. It arrives in a gift pouch with a card on the stone\u2019s traditional associations.',
    highlights: [
      'Natural amethyst beads, 8 mm, on a comfortable stretch cord',
      'Unisex, giftable, and easy to wear daily',
      'Gift pouch and LunaAura stone card included',
      'The wearable companion to the Seven Stone Chakra Set',
    ],
    inPractice:
      'Wear it as a touchstone during the day — when you notice it on your wrist, that is the cue to take the one slow breath your Nervous System Journal entry keeps asking for.',
    inBox: ['1 stretch bracelet, 8 mm natural amethyst beads', 'Gift pouch', 'LunaAura card with the stone\u2019s traditional association'],
    shipsFrom: 'Ships from a US or partner warehouse — see Shipping & Returns for timelines.',
  },
  {
    id: 'backflow-incense-burner-bundle',
    slug: 'backflow-incense-burner-bundle',
    name: 'Backflow Incense Burner & Cones Set',
    price: 29,
    tagline: 'A ceramic waterfall burner with backflow cones — the smoke pours downward, like water finding its level.',
    description:
      'A ceramic backflow burner shaped so the smoke does something unusual: instead of rising, it pours downward in a slow cascade, pooling like water. The set includes a pack of backflow cones in sandalwood, lavender, and rose. Light one at the start of an evening practice and the room has a visible beginning — smoke, scent, and a few minutes that are spoken for.',
    highlights: [
      'Ceramic waterfall burner — the smoke cascades down, not up',
      'Backflow cones included (sandalwood, lavender, and rose assortment)',
      'The most visual ritual in the shop — made for a quiet corner, desk, or bath tray',
      'LunaAura ritual card included',
    ],
    inPractice:
      'Light a cone before a Journal or Breathe session in the app; the length of the burn gives the practice a natural container — when the smoke settles, the session closes.',
    inBox: ['1 ceramic backflow (waterfall) burner', '1 pack of backflow incense cones (sandalwood, lavender, and rose)', 'LunaAura ritual card'],
    shipsFrom: 'Ships from a US or partner warehouse — see Shipping & Returns for timelines.',
  },
  {
    id: 'botanical-bath-soak-sachets',
    slug: 'botanical-bath-soak-sachets',
    name: 'Botanical Bath Soak Sachets — Set of 3',
    price: 22,
    tagline: 'Dried lavender, rose, chamomile, and calendula in steep-ready sachets. Bath use only.',
    description:
      'Three sachets of dried botanicals — lavender, rose, chamomile, and calendula — portioned to drop straight into a warm bath, where they steep like a tea for the water. No loose petals to clean up afterward; the sachet lifts out whole. These are bath and ritual sachets only, made to scent the water and mark the bath as a deliberate pause.',
    highlights: [
      'Set of 3 pre-filled sachets — lavender, rose, chamomile, and calendula',
      'Steeps directly in the bath; no mess, the sachet lifts out whole',
      'Bath and ritual use only — not a tea, not a supplement',
      'LunaAura ritual card included',
    ],
    inPractice:
      'Run the bath, drop in a sachet, and give it the length of one Breathe session in the app before you get in — the soak becomes the physical half of the evening wind-down your guide describes.',
    inBox: ['3 pre-filled botanical bath soak sachets', 'LunaAura ritual card'],
    shipsFrom: 'Ships from a US or partner warehouse — see Shipping & Returns for timelines.',
  },
]
