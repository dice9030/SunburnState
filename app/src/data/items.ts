/* The rack: seven pieces. Edit names, prices and copy here. Images live in /public/img. */
export type GarmentKind = 'shirt' | 'tee' | 'jacket' | 'jersey'

export interface Colorway {
  name: string
  hex: string
  img: string
  /** CSS class used when the colourway image is missing and the base image is hue-shifted instead */
  hue?: 'hue-lagoon' | 'hue-sunset'
  /** product photo for the modal (full-bleed photo with background) */
  modal?: string
}

export interface Item {
  slug: string
  name: string
  price: number
  kind: GarmentKind
  color: string
  colorName?: string
  desc: string
  details: string[]
  sizes: string[]
  sold: string[]
  colors?: Colorway[]
  /** dedicated back image (otherwise the front is mirrored) */
  back?: string
}

export const ITEMS: Item[] = [
  {
    slug: 'getaway-silk-shirt', name: 'GETAWAY SILK SHIRT', price: 128, kind: 'shirt', color: '#ff4f9a',
    desc: 'Camp-collar washed silk, printed with palm fronds, flamingos and a sun that never quite sets. Cut loose for a warm night and a quick exit.',
    details: ['100% washed silk', 'Mother-of-pearl buttons', 'Boxy fit, true to size', 'Dry clean only'],
    sizes: ['S', 'M', 'L', 'XL'], sold: ['XL'],
    colors: [
      { name: 'FLAMINGO', hex: '#ff3c8e', img: 'item-1.webp' },
      { name: 'LAGOON', hex: '#17c3b0', img: 'item-1-lagoon.webp', hue: 'hue-lagoon', modal: 'modal-shirt.webp' },
      { name: 'SUNSET', hex: '#ff9a3c', img: 'item-1-sunset.webp', hue: 'hue-sunset' },
    ],
  },
  {
    slug: 'bail-bond-varsity', name: 'BAIL BOND VARSITY', price: 240, kind: 'jacket', color: '#1f4d42', colorName: 'EVERGLADE',
    desc: 'Melton wool body, cream leather sleeves and a chenille patch from a school nobody admits to attending. Posts bail, keeps the receipt.',
    details: ['Wool-blend melton body', 'Leather sleeves', 'Striped rib trims', 'Snap front, quilted lining'], sizes: ['S', 'M', 'L', 'XL'], sold: [],
  },
  {
    slug: 'wanted-tee', name: 'WANTED TEE', price: 58, kind: 'tee', color: '#232026', colorName: 'NIGHT SHIFT',
    desc: 'Heavyweight cotton tee, garment-dyed the colour of an unlit alley. Small print on the chest, the full poster on the back.',
    details: ['240 gsm organic cotton', 'Garment dyed', 'Relaxed fit', 'Machine wash cold'], sizes: ['S', 'M', 'L', 'XL'], sold: ['S'],
  },
  {
    slug: 'swamp-runner-shirt', name: 'SWAMP RUNNER SHIRT', price: 96, kind: 'shirt', color: '#6f6b4c', colorName: 'MANGROVE',
    desc: 'Vented fishing shirt in a reed camo that was designed for airboats and works just as well for disappearing in plain sight.',
    details: ['Quick-dry ripstop', 'Back cape vent', 'Two flap pockets', 'Machine wash'], sizes: ['M', 'L', 'XL', 'XXL'], sold: [],
  },
  {
    slug: 'causeway-track-jacket', name: 'CAUSEWAY TRACK JACKET', price: 148, kind: 'jacket', color: '#ff6b4a', colorName: 'AFTERGLOW',
    desc: 'Crinkle nylon shell blocked in violet, coral and tangerine, the exact colours of the bay at quarter past seven. Packs into its own pocket.',
    details: ['Crinkle nylon shell', 'Mesh lining', 'Packable hood', 'Elastic cuffs'], sizes: ['S', 'M', 'L', 'XL'], sold: ['L'],
  },
  {
    slug: 'cash-run-jersey', name: 'CASH RUN JERSEY', price: 84, kind: 'jersey', color: '#efeaf2', colorName: 'HOME WHITE',
    desc: 'Mesh basketball jersey with violet trim and a lucky number six. Breathes on hot courts and hotter getaways.',
    details: ['Recycled poly mesh', 'Tackle-twill numbers', 'Oversized cut', 'Machine wash'], sizes: ['S', 'M', 'L', 'XL'], sold: [],
  },
  {
    slug: 'ride-or-die-denim', name: 'RIDE OR DIE DENIM', price: 210, kind: 'jacket', color: '#a8c2dc', colorName: 'BLEACH BLUE', back: 'item-7-back.webp',
    desc: 'Bleached trucker jacket with a hand-airbrushed back panel: sunset, palms and a red convertible on the sand. Ride or die, nothing in between.',
    details: ['13 oz rigid denim', 'Hand-airbrushed back panel', 'Copper shank buttons', 'Wash inside out, cold'], sizes: ['S', 'M', 'L', 'XL'], sold: ['S'],
  },
]

export const itemImage = (i: number) => `item-${i + 1}.webp`
