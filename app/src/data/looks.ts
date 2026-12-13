/* The lineup: six looks. `item` links a piece to the rack (index in ITEMS). `pin` = [x, y] on the model image (0..1, model-N.webp is 500x1200 with the feet at y≈0.975). */
import { ITEMS } from './items'

export type PieceSource = 'FROM THE RACK' | 'STYLED WITH'
export interface Piece {
  src: PieceSource
  name: string
  price: number
  item?: number
  color: string
  pin: [number, number]
  slug: string
}
export interface Look {
  name: string
  tag: string
  sub: string
  color: string
  bundle: number
  pieces: Piece[]
  /** provisional model image: rendered as a translucent ghost until the final photo arrives */
  ghost?: boolean
}

const RACK: PieceSource = 'FROM THE RACK'
const STYLED: PieceSource = 'STYLED WITH'
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
type RawPiece = Omit<Piece, 'slug' | 'color'> & { color?: string }
const P = (p: RawPiece): Piece => ({ ...p, slug: slugify(p.name), color: p.item != null ? ITEMS[p.item].color : (p.color ?? '#ccc') })

export const LOOKS: Look[] = [
  { name: 'THE GETAWAY', tag: 'First one out, last one seen', sub: 'Keys in one hand, tan line on the other. Already halfway to the causeway.', color: '#ff6fa8', bundle: 205,
    pieces: [P({ src: RACK, name: 'Getaway Silk Shirt', price: 128, item: 0, pin: [0.620, 0.300] }),
             P({ src: STYLED, name: 'Frayed Denim Shorts', price: 64, color: '#9fbad6', pin: [0.640, 0.520] }),
             P({ src: STYLED, name: 'Pearl Hoop Earrings', price: 36, color: '#f4ece2', pin: [0.540, 0.130] })] },
  { name: 'THE DRIVER', tag: 'Knows every back road', sub: 'Never lost a tail, never got a ticket. Keeps the engine running.', color: '#9fb6cf', bundle: 367,
    pieces: [P({ src: RACK, name: 'Ride or Die Denim', price: 210, item: 6, pin: [0.400, 0.300] }),
             P({ src: STYLED, name: 'Gold Aviators', price: 88, color: '#c9a24a', pin: [0.410, 0.070] }),
             P({ src: STYLED, name: 'Night Cargo Pants', price: 110, color: '#2a2622', pin: [0.400, 0.660] })] },
  { name: 'THE LOOKOUT', tag: 'Eyes on the corner', sub: 'Number six, phone in hand, sees you before you see him.', color: '#e9e4ef', bundle: 162,
    pieces: [P({ src: RACK, name: 'Cash Run Jersey', price: 84, item: 5, pin: [0.480, 0.340] }),
             P({ src: RACK, name: 'Wanted Tee', price: 58, item: 2, pin: [0.770, 0.250] }),
             P({ src: STYLED, name: 'Cream Bucket Hat', price: 38, color: '#efe2c8', pin: [0.500, 0.050] })] },
  { name: 'SWAMP KING', tag: 'Owns the boat, the dock, the alibi', sub: 'Forty years on the water and not one fish on record.', color: '#7a7651', bundle: 169,
    pieces: [P({ src: RACK, name: 'Swamp Runner Shirt', price: 96, item: 3, pin: [0.420, 0.300] }),
             P({ src: STYLED, name: 'Faded Trucker Cap', price: 34, color: '#8f9aa0', pin: [0.500, 0.035] }),
             P({ src: STYLED, name: 'White Deck Boots', price: 58, color: '#f1efe8', pin: [0.400, 0.920] })] },
  { name: 'THE INSIDE WOMAN', tag: 'Already on the payroll', sub: 'Badge on the lanyard, vault combination in her head.', color: '#1f4d42', bundle: 376,
    pieces: [P({ src: RACK, name: 'Bail Bond Varsity', price: 240, item: 1, pin: [0.360, 0.300] }),
             P({ src: STYLED, name: 'Night Biker Shorts', price: 46, color: '#1d1a20', pin: [0.620, 0.560] }),
             P({ src: STYLED, name: 'Lagoon Court Sneakers', price: 132, color: '#d9e6ea', pin: [0.210, 0.930] })] },
  { name: 'THE CLOSER', tag: 'Signs off on everything', sub: 'Shows up last, leaves with the case. Nobody remembers her name.', color: '#f7c6d6', bundle: 274,
    pieces: [P({ src: RACK, name: 'Causeway Track Jacket', price: 148, item: 4, pin: [0.560, 0.270] }),
             P({ src: STYLED, name: 'White Pleated Trousers', price: 92, color: '#f3efe9', pin: [0.500, 0.660] }),
             P({ src: STYLED, name: 'Rose Gold Cuff', price: 64, color: '#e8a890', pin: [0.350, 0.470] })] },
]

/** thumbnails that exist in /public/img (thumb-<slug>.webp); anything else falls back to the rack cut-out or a drawn silhouette */
export const THUMBS = new Set([
  // rack pieces
  'getaway-silk-shirt', 'bail-bond-varsity', 'wanted-tee', 'swamp-runner-shirt', 'causeway-track-jacket', 'cash-run-jersey', 'ride-or-die-denim',
  // styled pieces (cut from the model photos, tools/thumbs_styled.py)
  'frayed-denim-shorts', 'pearl-hoop-earrings', 'gold-aviators', 'night-cargo-pants', 'cream-bucket-hat', 'faded-trucker-cap',
  'white-deck-boots', 'night-biker-shorts', 'lagoon-court-sneakers', 'white-pleated-trousers', 'rose-gold-cuff',
])

export const START_LOOK = 3
export const AUTOPLAY_MS = 1200
