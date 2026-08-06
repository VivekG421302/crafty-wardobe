export const PALETTE = [
  { name: 'White',        hex: '#ffffff', group: 'neutral' },
  { name: 'Ivory',        hex: '#f8f4ec', group: 'neutral' },
  { name: 'Cream',        hex: '#f5ead8', group: 'neutral' },
  { name: 'Beige',        hex: '#e8d8c0', group: 'neutral' },
  { name: 'Camel',        hex: '#c4955a', group: 'neutral' },
  { name: 'Tan',          hex: '#b08858', group: 'neutral' },
  { name: 'Brown',        hex: '#7a4f2c', group: 'neutral' },
  { name: 'Black',        hex: '#1a1a1a', group: 'neutral' },
  { name: 'Charcoal',     hex: '#36332e', group: 'neutral' },
  { name: 'Grey',         hex: '#8c8880', group: 'neutral' },
  { name: 'Light Grey',   hex: '#d4d0ca', group: 'neutral' },
  { name: 'Navy',         hex: '#1c2d5e', group: 'cool' },
  { name: 'Royal Blue',   hex: '#2952cc', group: 'cool' },
  { name: 'Sky Blue',     hex: '#6aaee8', group: 'cool' },
  { name: 'Teal',         hex: '#00797c', group: 'cool' },
  { name: 'Mint',         hex: '#7ecfba', group: 'cool' },
  { name: 'Sage',         hex: '#88a490', group: 'cool' },
  { name: 'Forest Green', hex: '#2d6438', group: 'cool' },
  { name: 'Olive',        hex: '#6b7240', group: 'cool' },
  { name: 'Red',          hex: '#c8202e', group: 'warm' },
  { name: 'Burgundy',     hex: '#72192a', group: 'warm' },
  { name: 'Coral',        hex: '#e8634a', group: 'warm' },
  { name: 'Orange',       hex: '#d95e1a', group: 'warm' },
  { name: 'Mustard',      hex: '#c89520', group: 'warm' },
  { name: 'Yellow',       hex: '#f0c830', group: 'warm' },
  { name: 'Pink',         hex: '#e8508c', group: 'warm' },
  { name: 'Blush',        hex: '#f0c4c4', group: 'warm' },
  { name: 'Purple',       hex: '#6a2ea0', group: 'cool' },
  { name: 'Lavender',     hex: '#b8a4d8', group: 'cool' },
  { name: 'Mauve',        hex: '#a87898', group: 'cool' },
];

export const COLOUR_PAIRS = [
  { a: '#1a1a1a', b: '#ffffff', an: 'Black', bn: 'White',       vibe: 'Timeless contrast', rating: 5, type: 'Classic' },
  { a: '#1c2d5e', b: '#f8f4ec', an: 'Navy',  bn: 'Ivory',       vibe: 'Polished & refined', rating: 5, type: 'Classic' },
  { a: '#c4955a', b: '#f8f4ec', an: 'Camel', bn: 'Ivory',       vibe: 'Monochrome warmth', rating: 5, type: 'Tonal' },
  { a: '#6b7240', b: '#e8d8c0', an: 'Olive', bn: 'Beige',       vibe: 'Earthy harmony', rating: 4, type: 'Tonal' },
  { a: '#00797c', b: '#e8d8c0', an: 'Teal',  bn: 'Beige',       vibe: 'Fresh & calm', rating: 4, type: 'Complementary' },
  { a: '#2952cc', b: '#d95e1a', an: 'Blue',  bn: 'Orange',      vibe: 'Bold contrast', rating: 4, type: 'Complementary' },
  { a: '#c8202e', b: '#1a1a1a', an: 'Red',   bn: 'Black',       vibe: 'Power statement', rating: 5, type: 'Bold' },
  { a: '#72192a', b: '#c4955a', an: 'Burgundy', bn: 'Camel',    vibe: 'Autumn richness', rating: 4, type: 'Tonal' },
  { a: '#6a2ea0', b: '#c89520', an: 'Purple', bn: 'Mustard',    vibe: 'Regal & vivid', rating: 3, type: 'Bold' },
  { a: '#88a490', b: '#f8f4ec', an: 'Sage',  bn: 'Ivory',       vibe: 'Soft & botanical', rating: 4, type: 'Tonal' },
  { a: '#e8508c', b: '#1a1a1a', an: 'Pink',  bn: 'Black',       vibe: 'Chic & playful', rating: 4, type: 'Bold' },
  { a: '#d4d0ca', b: '#c8202e', an: 'Grey',  bn: 'Red',         vibe: 'Modern pop', rating: 4, type: 'Complementary' },
  { a: '#1c2d5e', b: '#c89520', an: 'Navy',  bn: 'Mustard',     vibe: 'Smart casual', rating: 4, type: 'Complementary' },
  { a: '#2d6438', b: '#c4955a', an: 'Forest', bn: 'Camel',      vibe: 'Nature tones', rating: 4, type: 'Complementary' },
  { a: '#7a4f2c', b: '#f0c4c4', an: 'Brown', bn: 'Blush',       vibe: 'Gentle warmth', rating: 4, type: 'Tonal' },
  { a: '#f8f4ec', b: '#36332e', an: 'Ivory', bn: 'Charcoal',    vibe: 'Quiet luxury', rating: 5, type: 'Classic' },
];

export const STYLE_TIPS = [
  { title: '60-30-10 rule', body: 'Build outfits with 60% dominant colour, 30% secondary, and 10% accent for instant visual balance.' },
  { title: 'Neutral anchors', body: 'White, ivory, beige, navy, and grey pair with almost everything. Build your core wardrobe around these.' },
  { title: 'Complementary colours', body: 'Colours opposite on the wheel (blue–orange, purple–yellow) create dynamic, energetic pairings.' },
  { title: 'Tonal dressing', body: 'Different shades of the same hue always look intentional — try head-to-toe beige or all-blue.' },
  { title: 'Shoe grounding', body: 'Keep your shoes in the same tonal family as your bottoms to visually lengthen your legs.' },
  { title: 'Metallic rule', body: 'Gold accessories warm cool tones; silver cools warm ones. Pick one metal family per outfit.' },
  { title: 'Pattern mixing', body: 'Mix patterns by keeping one element constant — scale, colour, or base tone — across both pieces.' },
  { title: 'Black vs navy', body: 'Black and navy are different neutrals. Mixing them unintentionally reads as a mistake.' },
];

export const CATEGORIES = [
  { id: 'all',        label: 'All',        icon: 'LayoutGrid' },
  { id: 'tops',       label: 'Tops',       icon: 'Shirt' },
  { id: 'bottoms',    label: 'Bottoms',    icon: 'Layers' },
  { id: 'dresses',    label: 'Dresses',    icon: 'Star' },
  { id: 'outerwear',  label: 'Outerwear',  icon: 'Wind' },
  { id: 'footwear',   label: 'Footwear',   icon: 'Footprints' },
  { id: 'accessories',label: 'Accessories',icon: 'Watch' },
];

export const ACC_TYPES = [
  { id: 'bags',       label: 'Bags',         icon: 'ShoppingBag' },
  { id: 'jewellery',  label: 'Jewellery',    icon: 'Gem' },
  { id: 'hats',       label: 'Hats & Caps',  icon: 'HardHat' },
  { id: 'scarves',    label: 'Scarves',       icon: 'Wind' },
  { id: 'belts',      label: 'Belts',        icon: 'AlignCenter' },
  { id: 'sunglasses', label: 'Sunglasses',   icon: 'Glasses' },
  { id: 'watches',    label: 'Watches',      icon: 'Watch' },
  { id: 'shoes',      label: 'Shoes',        icon: 'Footprints' },
  { id: 'other',      label: 'Other',        icon: 'Sparkles' },
];

export const TRACE_SHAPES = [
  { id: 'none',      label: 'None' },
  { id: 'tshirt',    label: 'T-Shirt' },
  { id: 'hoodie',    label: 'Hoodie' },
  { id: 'pants',     label: 'Pants' },
  { id: 'dress',     label: 'Dress' },
  { id: 'accessory', label: 'Accessory' },
];

// Time-based accent hue
export function getTimeAccent() {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  if (h < 5.5)  return { hue: 230, sat: '60%', lig: '50%' }; // deep night - indigo
  if (h < 8)    return { hue: 30,  sat: '85%', lig: '52%' }; // sunrise - amber
  if (h < 11)   return { hue: 195, sat: '70%', lig: '42%' }; // morning - cyan
  if (h < 14)   return { hue: 155, sat: '55%', lig: '38%' }; // noon - teal
  if (h < 17)   return { hue: 28,  sat: '72%', lig: '46%' }; // afternoon - orange
  if (h < 20)   return { hue: 10,  sat: '75%', lig: '48%' }; // sunset - coral
  if (h < 22)   return { hue: 265, sat: '50%', lig: '48%' }; // evening - purple
  return             { hue: 230, sat: '60%', lig: '50%' }; // night - indigo
}
