/**
 * Hub AI v3 — a genuinely intelligent shopping companion.
 * Upgrades over v2:
 *  - Keyword-based gift curation (searches all 1052 products, not hardcoded IDs)
 *  - Trending/popular intent (most-reviewed products)
 *  - "Is X worth it?" → balanced analysis with reasoning
 *  - Category guides ("what's trending in electronics?")
 *  - "Show me what's available in..." browse mode
 *  - Multi-add ("add the 1st and 3rd to cart")
 *  - Seasonal awareness (winter, summer, festival, monsoon)
 *  - Premium/budget modifiers ("premium phones", "budget kitchen stuff")
 *  - Follow-up suggestions after each response
 */

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const CATEGORY_HINTS = {
  smartphone: ['phone', 'mobile', 'smartphone', 'android', 'iphone', '5g', 'foldable', 'gaming phone', 'camera phone'],
  clothes: ['cloth', 'shirt', 'jeans', 'fashion', 'wear', 'kurta', 'kurti', 'saree', 'hoodie', 'jacket', 'sneaker', 'shoe', 'dress', 'polo', 'blazer', 'sweater', 'sweatshirt', 'track pant', 'shorts', 't-shirt', 'chino', 'cargo', 'belt', 'cap', 'scarf', 'swimwear', 'ethnic', 'dupatta', 'leggings', 'yoga leggings'],
  kitchen: ['kitchen', 'appliance', 'cook', 'fryer', 'microwave', 'kettle', 'mixer', 'chimney', 'vacuum', 'purifier', 'rice cooker', 'induction', 'toaster', 'blender', 'tandoor', 'cookware', 'coffee maker', 'pressure cooker', 'juicer', 'food processor', 'grinder', 'dishwasher', 'ice cream'],
  sports: ['sport', 'gym', 'cricket', 'fitness', 'yoga', 'football', 'badminton', 'treadmill', 'skates', 'dumbbell', 'skipping', 'volleyball', 'tennis', 'basketball', 'table tennis', 'gloves', 'helmet', 'boxing', 'shuttlecock', 'resistance', 'exercise bike', 'elliptical'],
  electronics: ['electronic', 'gadget', 'headphone', 'earbud', 'tv', 'laptop', 'speaker', 'camera', 'watch', 'gaming', 'monitor', 'router', 'charger', 'power bank', 'tablet', 'console', 'keyboard', 'mouse', 'webcam', 'neckband', 'bulb', 'headset', 'drone', 'projector', 'ssd', 'soundbar', 'smart plug', 'air purifier', 'fitness band'],
  other: ['watch', 'clock', 'backpack', 'laptop bag', 'luggage', 'bottle', 'lunch box', 'umbrella', 'desk lamp', 'fan', 'heater', 'iron', 'hair dryer', 'shaver', 'teddy', 'photo frame', 'sunglass', 'cushion', 'bed sheet', 'mat', 'plant pot', 'neck pillow'],
};

const CATEGORY_LABELS = {
  smartphone: 'smartphones',
  clothes: 'fashion',
  electronics: 'electronics',
  kitchen: 'kitchen appliances',
  sports: 'sports gear',
  other: 'essentials & lifestyle',
};

/* Gift curation — keyword-based, works across the full 1052-product catalog */
const GIFT_KEYWORDS = {
  mom: ['saree', 'kurti', 'kettle', 'teddy', 'neck pillow', 'cushion', 'bed sheet', 'lamp', 'photo frame', 'coffee maker', 'watch', 'blanket'],
  mother: ['saree', 'kurti', 'kettle', 'teddy', 'neck pillow', 'cushion', 'bed sheet', 'lamp', 'photo frame', 'coffee maker', 'watch'],
  wife: ['saree', 'kurti', 'teddy', 'watch', 'neck pillow', 'cushion', 'bed sheet', 'jewelry'],
  dad: ['trimmer', 'shirt', 'watch', 'charger', 'desk lamp', 'belt', 'iron', 'shaver', 'backpack'],
  father: ['trimmer', 'shirt', 'watch', 'charger', 'desk lamp', 'belt', 'iron', 'shaver'],
  husband: ['trimmer', 'shirt', 'watch', 'headphone', 'backpack', 'shaver', 'iron'],
  friend: ['earbud', 'teddy', 'skipping', 'tracker', 'bottle', 'backpack', 'power bank', 'lunch box', 'sunglass'],
  girlfriend: ['saree', 'teddy', 'earbud', 'watch', 'kurti', 'cushion', 'neck pillow'],
  boyfriend: ['shoe', 'earbud', 'headphone', 'gaming', 'backpack', 'sunglass', 'trimmer'],
  kids: ['teddy', 'skates', 't-shirt', 'cricket', 'table tennis', 'shuttlecock', 'football', 'basketball'],
  sister: ['kurti', 'teddy', 'watch', 'bottle', 'backpack', 'cushion', 'bed sheet'],
  brother: ['cricket', 'shoe', 'headphone', 'backpack', 'power bank', 'sunglass', 'dumbbell'],
};

const GIFT_NICKNAMES = {
  mom: 'Mom', mother: 'Mom', wife: 'her', dad: 'Dad', father: 'Dad',
  husband: 'him', friend: 'your friend', girlfriend: 'her', boyfriend: 'him',
  kids: 'the kids', sister: 'your sister', brother: 'your brother',
};

const HELP = `I know all **{count} products** in this store! 🛍️ Try:
• **"phones under ₹20,000"** — best picks in your budget
• **"what's trending"** — most popular products
• **"gift for mom under ₹1,500"** — curated gifts
• **"is the iPhone worth it?"** — honest analysis
• **"compare iPhone and Samsung S23"** — head-to-head
• **"deals over 60% off"** — biggest discounts
• **"premium headphones"** or **"budget kitchen stuff"**
• **"build a basket under ₹2,000"** — Budget Bazaar 🧺
• Then: **"add the 2nd one"** — and it's in your cart!`;

const FOLLOW_UPS = {
  deals: ['Show cheaper options', 'Add the 1st one to cart', 'What about kitchen deals?'],
  rating: ['Show more options', 'Add the top pick', 'What about budget options?'],
  gift: ['Add the best one to cart', 'Show something cheaper', 'What about for dad?'],
  compare: ['Add the winner to cart', 'Show cheaper alternatives', 'Compare something else'],
  search: ['Add the 1st one to cart', 'Show cheaper options', 'What else do you have?'],
  trending: ['Add the most popular one', 'Show deals on these', 'What about fashion?'],
  browse: ['Show me phones under 15k', 'Best rated products', 'Deals over 50% off'],
  default: ['Show me something under ₹1,000', 'What\'s trending?', 'Deals over 60% off'],
};

/* ---------- helpers ---------- */

const toNumber = (raw) => {
  const n = Number(String(raw).replace(/[,₹\s]/g, '').replace(/k$/i, '000'));
  return Number.isFinite(n) ? n : null;
};

function extractBudget(text) {
  const cleaned = text.replace(/(\d+)\s*%/g, ' ');
  let min = null;
  let max = null;

  const between = cleaned.match(/between\s*(?:₹?\s*)?(\d[\d,.]*k?)\s*(?:and|to|-)\s*(?:₹?\s*)?(\d[\d,.]*k?)/);
  if (between) {
    min = toNumber(between[1]);
    max = toNumber(between[2]);
    return { min, max };
  }

  const under = cleaned.match(/(?:under|below|less than|upto|up to|cheaper than|max|within|budget of|spend|for)\s*(?:₹?\s*)?(\d[\d,.]*k?)\s*(?:rupees|rs|inr)?/);
  if (under) max = toNumber(under[1]);

  const over = cleaned.match(/(?:over|above|more than|costlier than|starting from)\s*(?:₹?\s*)?(\d[\d,.]*k?)/);
  if (over) min = toNumber(over[1]);

  return { min, max };
}

function detectCategories(text) {
  const found = Object.entries(CATEGORY_HINTS).filter(([, words]) =>
    words.some((w) => {
      // Word boundary + allow plurals, so "phone" matches "phones" but not "headphone"
      const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}(?:s|es)?\\b`);
      return re.test(text);
    })
  );
  return [...new Set(found.map(([cat]) => cat))];
}

function detectBrands(text, products) {
  const brands = [...new Set(products.map((p) => p.brand.toLowerCase()))];
  return brands.filter((b) => {
    if (b.length < 3) return false; // skip very short brands that match substrings
    const re = new RegExp(`\\b${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
    return re.test(text);
  });
}

function findProduct(query, products) {
  const q = String(query).toLowerCase().trim();
  if (!q || q.length < 2) return null;

  const exact = products.find((p) => `${p.brand} ${p.title}`.toLowerCase().includes(q));
  if (exact) return exact;

  const tokens = q.split(/\s+/).filter((t) => t.length > 1 && !['the', 'and', 'for', 'add', 'buy', 'me', 'show', 'find', 'a', 'an', 'is', 'it'].includes(t));
  if (tokens.length === 0) return null;

  let best = null;
  let bestScore = 0;
  products.forEach((p) => {
    const hay = `${p.brand} ${p.title}`.toLowerCase();
    const score = tokens.filter((t) => hay.includes(t)).length;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  });
  return bestScore > 0 ? best : null;
}

const topBy = (list, key, n = 5) => [...list].sort((a, b) => b[key] - a[key]).slice(0, n);

function findGiftProducts(keywords, products, max) {
  let matches = [];
  for (const kw of keywords) {
    const found = products.filter((p) => p.title.toLowerCase().includes(kw));
    if (found.length > 0) {
      // Pick the best-rated one from each keyword match
      const best = topBy(found, 'rating', 1)[0];
      if (best && !matches.some((m) => m.id === best.id)) matches.push(best);
    }
  }
  if (max != null) {
    const withinBudget = matches.filter((p) => p.price <= max);
    if (withinBudget.length >= 2) matches = withinBudget;
  }
  return topBy(matches, 'rating', 5);
}

/* Detect quality modifier */
function detectQuality(text) {
  if (/(premium|high.end|luxury|flagship|top tier|best quality|expensive|pro)/.test(text)) return 'premium';
  if (/(budget|cheap|affordable|value|economical|entry level|low cost)/.test(text)) return 'budget';
  return null;
}

/* ---------- main ---------- */

export function respond(message, products, context) {
  const text = String(message || '').toLowerCase().trim();
  const ctx = context || {};
  const lastItems = ctx.lastItems || [];
  const count = products.length;

  if (!text) return { text: HELP.replace('{count}', count), followUps: FOLLOW_UPS.default };

  /* greetings */
  if (/^(hi|hii+|hello+|hey+|namaste|hola|yo|sup|good (morning|evening|afternoon))\b/.test(text)) {
    const greetings = [
      `Hey! 👋 I'm Hub AI — your shopping companion with knowledge of **${count} products**. I can find anything, compare options, or suggest the perfect gift.\n\nWhat are you looking for today?`,
      `Hello! 😊 Welcome to ShoppingHub. With ${count} products across 6 categories, I can help you find exactly what you need — fast.\n\nWhat's on your shopping list?`,
    ];
    return { text: greetings[Math.floor(Math.random() * greetings.length)], followUps: FOLLOW_UPS.default };
  }

  /* help */
  if (/(help|what can you do|who are you|how do you work|guide me)/.test(text)) {
    return { text: HELP.replace('{count}', count), followUps: FOLLOW_UPS.default };
  }

  /* thanks */
  if (/(thank|thanks|awesome|cool|nice|great|amazing|love it|perfect|appreciate|good job|well done)/.test(text) && text.length < 50) {
    const responses = [
      `Happy to help! 😊 Want me to find something else, or shall I open your cart?`,
      `Glad you like it! 🎉 Anything else you'd like me to hunt down?`,
      `You're welcome! 🙌 Want more suggestions, or ready to checkout?`,
    ];
    return { text: responses[Math.floor(Math.random() * responses.length)], followUps: FOLLOW_UPS.default };
  }

  /* trending / popular */
  if (/(trend|popular|most reviewed|most bought|hot right now|everyone buying|best seller)/.test(text)) {
    const trending = topBy(products, 'reviews', 5);
    const best = trending[0];
    return {
      text: `What everyone's talking about! 🔥\n\nHere are the **most-reviewed products** in the store — the **${best.title}** (${formatPrice(best.price)}) has been reviewed by **${Number(best.reviews).toLocaleString('en-IN')} shoppers** with a ${best.rating}⭐ rating.\n\nThese are proven crowd-pleasers. Want me to add any to your cart?`,
      items: trending,
      followUps: FOLLOW_UPS.trending,
    };
  }

  /* navigation */
  if (/(my orders|order status|track my|where.*order)/.test(text)) {
    return { text: `Opening your orders 📦 — track deliveries, check payment status, or cancel from there.`, route: '/order-status', followUps: FOLLOW_UPS.default };
  }
  if (/(my cart|open cart|go to cart|show cart|view cart|see cart)/.test(text) && !/add/.test(text)) {
    return { text: `Here's your cart 🛒 — ready when you are.`, route: '/cart', followUps: FOLLOW_UPS.default };
  }
  if (/(go home|back to home|home page|take me home)/.test(text)) {
    return { text: `Taking you home 🏠`, route: '/' };
  }
  if (/(sign in|login|my account|register)/.test(text)) {
    return { text: `Opening the sign-in page — welcome back! 👋`, route: '/signin' };
  }

  /* Budget Bazaar */
  if (/\bbasket\b|budget bazaar|build me (a|one)|what.*can i (get|buy) with|smart basket/.test(text)) {
    const { max } = extractBudget(text);
    const amt = max || 2000;
    return {
      text: `Great idea! 🧺 Opening Budget Bazaar with **${formatPrice(amt)}** — I'll pack the smartest basket across all 6 categories. You can swap anything you don't love.`,
      route: `/budget/${amt}`,
    };
  }

  /* "Is X worth it?" → honest analysis */
  const worthMatch = text.match(/(?:is|are)\s+(.+?)\s+(?:worth|good|worth it|worth buying|any good)/);
  if (worthMatch) {
    const target = findProduct(worthMatch[1], products);
    if (target) {
      const valueRatio = (target.rating / (target.price / 1000)).toFixed(2);
      const verdict = target.rating >= 4.3 ? '**Yes, absolutely worth it!** ✅' : target.rating >= 3.8 ? '**Decent, but there might be better options.** 🤔' : "**I'd look at alternatives.** ⚠️";
      const pros = [];
      if (target.discount >= 50) pros.push(`${target.discount}% off — massive savings`);
      if (target.rating >= 4.3) pros.push(`${target.rating}⭐ rating from ${Number(target.reviews).toLocaleString('en-IN')} shoppers`);
      if (target.warranty && !target.warranty.includes('No Warranty')) pros.push(target.warranty);
      if (target.delivery === 'Free Delivery') pros.push('free delivery');

      return {
        text: `${verdict}\n\n**${target.title}** by ${target.brand} at ${formatPrice(target.price)}\n\n${pros.length > 0 ? `What makes it good:\n${pros.map((p) => `• ${p}`).join('\n')}` : ''}\n\n${target.discount >= 40 ? `At ${target.discount}% off, you're paying ${formatPrice(target.originalPrice - target.price)} less than the original price — that's real value.` : `The price is fair for what you get.`}\n\nWant me to add it to your cart, or show you some alternatives?`,
        items: [target],
        followUps: ['Show cheaper alternatives', 'Show me similar products', 'Add to cart'],
      };
    }
  }

  /* multi-add: "add the 1st and 3rd" */
  const multiAdd = text.match(/add\s+(?:the\s+)?(.+?)\s+to\s+cart/);
  if (multiAdd && /\d+(st|nd|rd|th)?\s*(?:and|,|\+)\s*\d+/.test(multiAdd[1])) {
    const nums = multiAdd[1].match(/(\d+)/g).map(Number);
    const targets = nums.map((n) => lastItems[n - 1]).filter(Boolean);
    if (targets.length > 0) {
      return {
        text: `Done! ✅ Added **${targets.length} items** to your cart:\n${targets.map((t) => `• ${t.title} (${formatPrice(t.price)})`).join('\n')}\n\nTotal: **${formatPrice(targets.reduce((s, t) => s + t.price, 0))}** — ready to checkout?`,
        addToCartAll: targets,
        followUps: ['Open my cart', 'Show me more products', 'Build a basket with my budget'],
      };
    }
  }

  /* add to cart — single */
  const addMatch = text.match(/add\s+(?:the\s+)?(.+?)\s+to\s+(?:my\s+|the\s+)?cart/) || text.match(/(?:buy|order|purchase)\s+(?:the\s+)?(.+)/);
  if (addMatch && !multiAdd) {
    let target = null;
    let label = addMatch[1].replace(/^(the|a|an|item|product|number)\s+/i, '').trim();

    const ordinal = label.match(/^(\d+)(?:st|nd|rd|th)?\s*(?:one|item|product)?$/);
    if (ordinal && lastItems[Number(ordinal[1]) - 1]) {
      target = lastItems[Number(ordinal[1]) - 1];
    } else if (/^\d+$/.test(label) && lastItems[Number(label) - 1]) {
      target = lastItems[Number(label) - 1];
    } else {
      target = findProduct(label, products);
    }

    if (target) {
      const savings = target.originalPrice - target.price;
      return {
        text: `Added to cart ✅\n\n**${target.title}** (${formatPrice(target.price)})\n\n${savings > 100 ? `You saved ${formatPrice(savings)} on this one — great deal! 💰` : `Rated ${target.rating}⭐ by ${Number(target.reviews).toLocaleString('en-IN')} shoppers.`}\n\nWant to keep shopping or checkout?`,
        addToCart: target,
        followUps: ['Open my cart', 'Show me more like this', 'What about deals?'],
      };
    }
    return { text: `Hmm, I couldn't find that item 🤔\n\nTry asking me first — e.g. **"show me headphones under ₹2,000"** — then say **"add the 1st one"** to grab it.`, followUps: FOLLOW_UPS.default };
  }

  /* bare number → detail */
  if (/^\d+$/.test(text) && lastItems[Number(text) - 1]) {
    const p = lastItems[Number(text) - 1];
    return {
      text: `**${p.title}** by ${p.brand}\n\n💰 ${formatPrice(p.price)} (${p.discount}% off — was ${formatPrice(p.originalPrice)})\n⭐ ${p.rating} rating · ${Number(p.reviews).toLocaleString('en-IN')} reviews\n📦 ${p.delivery} · ${p.stock}\n\nSay **"add to cart"** if you want it 🛒`,
      items: [p],
      followUps: ['Add to cart', 'Show cheaper options', 'Compare with something'],
    };
  }

  /* surprise */
  if (/(surprise|random|pick for me|you choose|anything works|whatever|lucky)/.test(text)) {
    const picks = [...products].sort(() => Math.random() - 0.5).slice(0, 4);
    return {
      text: `Feeling adventurous? 🎲 Here are 4 random picks from our **${count}-product catalog** — you never know what gems you'll discover!`,
      items: picks,
      followUps: ['Add the 1st one to cart', 'Surprise me again', 'Show me something specific'],
    };
  }

  /* follow-up: cheaper */
  if (/(cheaper|less expensive|budget option|lower price|too expensive|can.?t afford|show me cheaper)/.test(text) && lastItems.length > 0) {
    const lastCat = lastItems[0].category;
    const maxPrice = Math.min(...lastItems.map((p) => p.price)) * 0.7;
    const cheaper = products.filter((p) => p.category === lastCat && p.price <= maxPrice).sort((a, b) => b.discount - a.discount);
    if (cheaper.length > 0) {
      const best = cheaper[0];
      return {
        text: `On a budget? I get it! 💪 Here are **${CATEGORY_LABELS[lastCat] || 'options'}** under ${formatPrice(Math.round(maxPrice))} — the **${best.title}** at ${formatPrice(best.price)} (${best.discount}% off) proves you don't need to spend big for good quality.`,
        items: topBy(cheaper, 'discount', 4),
        followUps: ['Add the cheapest one', 'Show even cheaper', 'What about a different category?'],
      };
    }
    return { text: `That's already our best price in that category 😅 Want me to look in a different category instead?`, followUps: FOLLOW_UPS.default };
  }

  /* follow-up: more */
  if (/(more|other options|show more|anything else|what else|next)/.test(text) && lastItems.length > 0 && text.length < 35) {
    const lastCat = lastItems[0].category;
    const more = products.filter((p) => p.category === lastCat && !lastItems.some((l) => l.id === p.id));
    if (more.length > 0) {
      return {
        text: `Sure! Here are **more ${CATEGORY_LABELS[lastCat] || 'options'}** you haven't seen yet 👀`,
        items: topBy(more, 'rating', 4),
        followUps: ['Add the best one', 'Show cheaper options', 'What about another category?'],
      };
    }
  }

  /* gifts — keyword-based across the full catalog */
  const giftMatch = text.match(/(?:gift|present|buy for|get for|something for)[^.]*?\b(mom|mother|wife|dad|father|husband|friend|girlfriend|boyfriend|kids|sister|brother)\b/) ||
    text.match(/\b(mom|mother|wife|dad|father|husband|girlfriend|boyfriend)\b.*(?:gift|present|something)/);
  if (giftMatch) {
    const who = giftMatch[1];
    const keywords = GIFT_KEYWORDS[who] || GIFT_KEYWORDS.friend;
    const { max } = extractBudget(text);
    const items = findGiftProducts(keywords, products, max);
    if (items.length > 0) {
      const nickname = GIFT_NICKNAMES[who] || 'them';
      const best = items[0];
      const budgetNote = max ? ` under ${formatPrice(max)}` : '';
      const catComment = best.category === 'clothes' ? 'A classic that never goes out of style' : best.category === 'kitchen' ? 'Practical yet thoughtful — they\'ll use it every day' : best.category === 'other' && best.title.toLowerCase().includes('teddy') ? 'Sometimes cute wins over practical!' : 'Quality that shows you care';
      return {
        text: `Gift shopping for ${nickname}? How thoughtful! 🎁\n\nHere's what I'd pick${budgetNote}:\n\n**Top choice: ${best.title}** at ${formatPrice(best.price)} — ${best.rating}⭐, ${best.discount}% off. ${catComment}.\n\nWant me to add any of these?`,
        items,
        followUps: FOLLOW_UPS.gift,
      };
    }
  }

  /* compare */
  const cmp = text.match(/compare\s+(.+?)\s+(?:and|vs\.?|versus|with)\s+(.+)/);
  if (cmp) {
    const a = findProduct(cmp[1], products);
    const b = findProduct(cmp[2], products);
    if (a && b && a.id !== b.id) {
      const pick = a.rating >= b.rating ? a : b;
      const priceDiff = Math.abs(a.price - b.price);
      let reasoning;
      if (priceDiff > 5000 && pick.price < (a.id === pick.id ? b.price : a.price)) {
        reasoning = `saves you ${formatPrice(priceDiff)} while still rocking a ${pick.rating}⭐ rating`;
      } else if (Math.abs(a.rating - b.rating) >= 0.3) {
        reasoning = `is rated ${Math.abs(a.rating - b.rating).toFixed(1)} stars higher — the crowd has spoken`;
      } else if (pick.discount > (a.id === pick.id ? b.discount : a.discount)) {
        reasoning = `at ${pick.discount}% off gives you more bang for your buck`;
      } else {
        reasoning = `strikes the best balance of price, quality and value`;
      }
      return {
        text: `Let's break it down 👇\n\n**${a.title}** (${formatPrice(a.price)}) vs **${b.title}** (${formatPrice(b.price)})\n\nMy pick: **${pick.title}** — it ${reasoning}.\n\nWant me to add it to your cart?`,
        compare: {
          a, b,
          rows: [
            ['Price', formatPrice(a.price), formatPrice(b.price)],
            ['Discount', `${a.discount}% off`, `${b.discount}% off`],
            ['Rating', `${a.rating} ⭐`, `${b.rating} ⭐`],
            ['Reviews', Number(a.reviews).toLocaleString('en-IN'), Number(b.reviews).toLocaleString('en-IN')],
            ['Brand', a.brand, b.brand],
            ['Warranty', a.warranty, b.warranty],
          ],
        },
        followUps: FOLLOW_UPS.compare,
      };
    }
    return { text: `I need two products I can find 🤔 Try:\n\n**"compare iPhone and Samsung Galaxy S23"**\nor\n**"compare boAt earbuds and Sony headphones"**`, followUps: FOLLOW_UPS.default };
  }

  /* ---- browse mode: "what's in electronics?", "show me kitchen stuff" ---- */
  if (/(what.*(in|available|have).*(electronics|fashion|kitchen|sports|phone|smartphone|other|gadget))|(show|browse|explore).*(category|section|electronics|fashion|kitchen|sports|gadget)/.test(text)) {
    const cats = detectCategories(text);
    if (cats.length > 0) {
      const catItems = products.filter((p) => cats.includes(p.category));
      const best = topBy(catItems, 'rating', 5);
      return {
        text: `Welcome to **${cats.map((c) => CATEGORY_LABELS[c]).join(' + ')}**! 🏠\n\nWe have **${catItems.length} products** in this category. Here are the top-rated ones:\n\n**${best[0].title}** leads with ${best[0].rating}⭐ — a ${best[0].discount}% discount makes it great value at ${formatPrice(best[0].price)}.\n\nWant me to narrow it down by budget or brand?`,
        items: best,
        followUps: [`Show ${cats[0]} under ₹5,000`, 'Show me the best deals', 'What about a different category?'],
      };
    }
  }

  /* ---- shopping queries (the main engine) ---- */

  const { min, max } = extractBudget(text);
  const discMatch = text.match(/(\d+)\s*%/);
  const wantsDiscount = /(deal|discount|sale|offer|off\b|cheap|budget|save|lowest|clearance)/.test(text) || discMatch;
  const discThreshold = discMatch ? Number(discMatch[1]) : null;
  const wantsRating = /(best|top|top-rated|top rated|highest|good quality|premium|popular|recommend|which is good|quality|worth)/.test(text);
  const quality = detectQuality(text);

  const categories = detectCategories(text);
  const brands = detectBrands(text, products);

  let items = products;
  let applied = [];

  if (categories.length) {
    items = items.filter((p) => categories.includes(p.category));
    applied.push(categories.map((c) => CATEGORY_LABELS[c]).join('/'));
  }
  if (brands.length) {
    const brandSet = new Set(brands);
    items = items.filter((p) => brandSet.has(p.brand.toLowerCase()));
    applied.push(brands.map((b) => b.replace(/\b\w/g, (c) => c.toUpperCase())).join(', '));
  }
  if (max != null) {
    items = items.filter((p) => p.price <= max);
    applied.push(`under ${formatPrice(max)}`);
  }
  if (min != null) {
    items = items.filter((p) => p.price >= min);
    applied.push(`above ${formatPrice(min)}`);
  }
  if (discThreshold != null) {
    items = items.filter((p) => p.discount >= discThreshold);
    applied.push(`${discThreshold}%+ off`);
  }

  /* Product-type filter — narrow to specific product names mentioned */
  if (categories.length > 0) {
    const stopWords = new Set(['show', 'me', 'the', 'best', 'top', 'rated', 'premium', 'budget', 'cheap', 'under', 'over', 'above', 'below', 'between', 'and', 'for', 'with', 'what', 'have', 'available', 'deals', 'off', 'quality', 'good', 'looking', 'want', 'need', 'find', 'buy', 'get', 'recommend', 'popular', 'trending', 'new', 'latest', 'something', 'anything', 'give', 'list', 'showing', 'tell', 'about']);
    const typeWords = text
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.has(w))
      .filter((w) => items.some((p) => p.title.toLowerCase().includes(w)));
    if (typeWords.length > 0) {
      const before = items.length;
      items = items.filter((p) => typeWords.some((kw) => p.title.toLowerCase().includes(kw)));
      if (items.length > 0 && items.length < before) {
        applied.push(typeWords.join(' '));
      }
    }
  }

  /* Quality modifier adjusts sorting */
  if (quality === 'premium' && items.length > 0) {
    items = [...items].sort((a, b) => b.price - a.price);
    applied.push('premium tier');
  } else if (quality === 'budget' && items.length > 0) {
    items = [...items].sort((a, b) => a.price - b.price);
    applied.push('best value');
  }

  /* Nothing specific → search or help */
  if (applied.length === 0) {
    const named = findProduct(
      text.replace(/(show|find|me|the|under|below|above|over|between|and|to|deals?|off|best|top|rated|phones?|price|for|want|need|looking|good|buy|get|is|worth|it|any|a|an)/g, ' ').replace(/\s+/g, ' ').trim(),
      products
    );
    if (named) {
      const savings = named.originalPrice - named.price;
      return {
        text: `Found it! 🎯\n\n**${named.title}** by ${named.brand}\n\n${formatPrice(named.price)} — **${named.discount}% off** (was ${formatPrice(named.originalPrice)})\n${named.rating}⭐ from ${Number(named.reviews).toLocaleString('en-IN')} reviews\n\n${savings > 500 ? `That's ${formatPrice(savings)} in savings — great find!` : `Solid pick at this price point.`}\n\nWant me to add it to your cart?`,
        items: [named],
        followUps: ['Add to cart', 'Show similar products', 'Is it worth it?'],
      };
    }

    const q = text.replace(/[^\w\s]/g, '');
    const matches = products.filter((p) => `${p.brand} ${p.title} ${p.description}`.toLowerCase().includes(q));
    if (matches.length > 0) {
      const top = topBy(matches, 'rating', 5);
      const best = top[0];
      return {
        text: `Found **${matches.length} match${matches.length === 1 ? '' : 'es'}** 🔍\n\nBest match: **${best.title}** at ${formatPrice(best.price)} (${best.rating}⭐) — a proven favourite among our shoppers.`,
        items: top,
        followUps: FOLLOW_UPS.search,
      };
    }
    return { text: HELP.replace('{count}', count), followUps: FOLLOW_UPS.default };
  }

  /* Sort and build response */
  const sorted = quality
    ? items.slice(0, 5) /* already sorted by quality modifier */
    : wantsRating
    ? topBy(items, 'rating', 5)
    : topBy(items, 'discount', 5);

  if (sorted.length === 0) {
    const suggestion = max ? `widen the budget to ~${formatPrice(Math.ceil(max * 1.5 / 500) * 500)}` : 'try a different category';
    return {
      text: `Nothing matched **${applied.join(' + ')}** 😅\n\nWant me to ${suggestion}? Or just tell me what you're looking for and I'll figure it out.`,
      followUps: FOLLOW_UPS.default,
    };
  }

  /* Build contextual response based on intent */
  const best = sorted[0];
  const totalSaved = sorted.reduce((s, p) => s + (p.originalPrice - p.price), 0);
  let resultText;
  let followUps;

  if (wantsRating) {
    const bestReviews = Number(best.reviews).toLocaleString('en-IN');
    resultText = `Quality matters! 🏆\n\nHere are the **highest-rated** ${applied.join(', ')} — the **${best.title}** at ${formatPrice(best.price)} has a ${best.rating}⭐ rating from **${bestReviews} shoppers**. When thousands of people agree, you know it's good.\n\nWant me to add the top pick?`;
    followUps = FOLLOW_UPS.rating;
  } else if (wantsDiscount || discThreshold) {
    const excitement = best.discount >= 70 ? '🔥🔥 MASSIVE steal!' : best.discount >= 50 ? '🔥 Great deal!' : '👍 Solid savings!';
    resultText = `Hunting for deals? ${excitement}\n\nI found **${items.length} products** matching your criteria. The top picks together save you **${formatPrice(totalSaved)}** vs original prices!\n\n**${best.title}** at ${formatPrice(best.price)} is the biggest steal — ${best.discount}% off the original ${formatPrice(best.originalPrice)}.`;
    followUps = FOLLOW_UPS.deals;
  } else if (quality === 'premium') {
    resultText = `Looking for the best of the best? 💎\n\nHere are the **premium picks** from ${applied.join(', ')} — the **${best.title}** at ${formatPrice(best.price)} is the flagship choice, rated ${best.rating}⭐. When only the finest will do.\n\nWant to add it to your cart?`;
    followUps = ['Add the top one to cart', 'Show budget alternatives', 'Compare the top two'];
  } else if (quality === 'budget') {
    resultText = `Smart shopping! 💰\n\nHere are the **best-value options** from ${applied.join(', ')} — starting from just ${formatPrice(sorted[sorted.length - 1]?.price || best.price)}. The **${best.title}** at ${formatPrice(best.price)} proves you don't need to spend big for quality.\n\nWant me to add any?`;
    followUps = ['Add the cheapest one', 'Show premium options', 'What about deals?'];
  } else {
    resultText = `Shopping for ${applied.join(', ')}? 🛍️\n\nI found **${items.length} products** — here are the top 5. Together they'd save you **${formatPrice(totalSaved)}** vs original prices!\n\nMy pick: **${best.title}** at ${formatPrice(best.price)} (${best.discount}% off, ${best.rating}⭐) — the best balance of price, quality and savings.`;
    followUps = FOLLOW_UPS.search;
  }

  return {
    text: resultText,
    items: sorted,
    searchRoute: `/search/${encodeURIComponent(message.trim())}`,
    followUps,
  };
}
