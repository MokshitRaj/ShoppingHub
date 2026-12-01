/**
 * Product image art — one distinct illustration per product.
 * Each product is mapped to a fitting emoji glyph (same visual language as
 * the hero banner), rendered large on its category-tinted tile.
 */

const emojiById = {
  // ---- fashion ----
  1: '👕', // Shirt
  2: '👖', // Cargos
  3: '🧥', // Hoodie
  17: '👟', // Sneakers
  19: '👕', // T-Shirt
  20: '👖', // Jeans
  21: '🧥', // Jacket
  22: '🩳', // Shorts
  23: '🧣', // Sweater
  24: '👔', // Blazer
  52: '👖', // Track Pants
  53: '👔', // Formal Shirt
  54: '🧥', // Cotton Kurta
  55: '🎽', // Polo T-Shirt
  56: '🧥', // Denim Jacket
  57: '🥻', // Banarasi Silk Saree
  82: '👗', // Women's Kurti
  83: '👟', // Running Shoes
  84: '🧥', // Fleece Sweatshirt
  85: '🩳', // Denim Shorts

  // ---- electronics ----
  4: '🎧', // Headphone
  6: '🔊', // Speaker
  7: '📺', // Samsung TV
  10: '⌚', // Smart Watch
  11: '⌨️', // Gaming Keyboard
  16: '🖱️', // Wireless Mouse
  25: '🖥️', // Monitor
  26: '🔋', // Power Bank
  27: '🔌', // USB-C Cable
  28: '🎧', // Earbuds
  29: '📷', // Webcam
  30: '⚡', // Phone Charger
  58: '📺', // 4K Smart TV
  59: '🎧', // Bluetooth Neckband
  60: '📷', // DSLR Camera
  61: '📡', // Wi-Fi Router
  62: '💡', // Smart LED Bulb
  63: '🎧', // Gaming Headset
  86: '🎮', // Gaming Console
  87: '🔊', // Smart Speaker
  88: '📲', // Tablet

  // ---- smartphones ----
  5: '📱', 8: '📱', 18: '📱', 31: '📱', 32: '📱', 33: '📱', 34: '📱',
  64: '📱', 65: '📱', 66: '📱', 67: '📱', 94: '📱', 95: '📱',

  // ---- kitchen ----
  12: '🍟', // Air Fryer
  14: '🥤', // Mixer Grinder
  35: '🫖', // Electric Kettle
  36: '🍞', // Toaster
  37: '🍹', // Blender
  38: '🍲', // Microwave Oven
  39: '🍲', // Pressure Cooker
  40: '☕', // Coffee Maker
  68: '🍚', // Rice Cooker
  69: '🔥', // Induction Cooktop
  70: '🥪', // Sandwich Maker
  71: '🍗', // Electric Tandoor
  72: '🥤', // Hand Blender
  90: '🤖', // Robot Vacuum
  91: '💧', // Water Purifier
  92: '🍳', // Cookware Set
  93: '💨', // Electric Chimney

  // ---- sports ----
  13: '⚽', // Football
  41: '🏀', // Basketball
  42: '🏏', // Cricket Bat
  43: '🏸', // Badminton Racket
  44: '🏐', // Volleyball
  45: '🎾', // Tennis Racket
  73: '🧘', // Yoga Mat
  74: '🏋️', // Dumbbell Set
  75: '🪢', // Skipping Rope
  76: '🏏', // Cricket Kit
  77: '🧤', // Gym Gloves
  96: '⛸️', // Roller Skates
  97: '🏓', // Table Tennis Set
  98: '🏃', // Motorized Treadmill

  // ---- other ----
  9: '💻', // Laptop
  15: '🎒', // Backpack
  46: '⌚', // Wrist Watch
  47: '🎒', // School Bag
  48: '☂️', // Umbrella
  49: '💡', // Desk Lamp
  50: '🧳', // Luggage Bag
  51: '🌀', // Portable Fan
  78: '🕶️', // Sunglasses
  79: '🍶', // Insulated Bottle
  80: '📟', // Bluetooth Tracker
  81: '💈', // Grooming Trimmer
  99: '🎒', // Laptop Backpack
  100: '🕰️', // Wooden Wall Clock
  101: '🧸', // Teddy Bear
  102: '🛌', // Travel Neck Pillow
};

/* Keyword fallback — keeps unmapped products illustrated too. */
const emojiByKeyword = [
  ['shirt', '👕'], ['jeans', '👖'], ['jacket', '🧥'], ['hoodie', '🧥'], ['kurta', '🧥'],
  ['sneaker', '👟'], ['shoe', '👟'], ['saree', '🥻'], ['kurti', '👗'], ['blazer', '👔'],
  ['phone', '📱'], ['tv', '📺'], ['headphone', '🎧'], ['earbud', '🎧'], ['speaker', '🔊'],
  ['camera', '📷'], ['webcam', '📷'], ['laptop', '💻'], ['tablet', '📲'], ['console', '🎮'],
  ['gaming', '🎮'], ['watch', '⌚'], ['bulb', '💡'], ['lamp', '💡'], ['router', '📡'],
  ['mouse', '🖱️'], ['keyboard', '⌨️'], ['monitor', '🖥️'], ['kettle', '🫖'], ['toaster', '🍞'],
  ['microwave', '🍲'], ['cooker', '🍚'], ['fryer', '🍟'], ['blender', '🥤'], ['purifier', '💧'],
  ['chimney', '💨'], ['treadmill', '🏃'], ['yoga', '🧘'], ['umbrella', '☂️'], ['bag', '🎒'],
  ['clock', '🕰️'], ['teddy', '🧸'], ['ball', '⚽'], ['racket', '🎾'], ['bat', '🏏'],
  ['skates', '⛸️'], ['fan', '🌀'], ['sunglass', '🕶️'], ['bottle', '🍶'], ['trimmer', '💈'],
];

export function getProductEmoji(product) {
  if (!product) return null;
  if (emojiById[product.id]) return emojiById[product.id];
  const title = String(product.title || '').toLowerCase();
  for (const [keyword, emoji] of emojiByKeyword) {
    if (title.includes(keyword)) return emoji;
  }
  return null;
}
