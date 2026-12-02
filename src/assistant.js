/**
 * Hub AI — the brains of the shopping assistant.
 * A rule-based natural-language engine over the product catalog:
 * budgets, categories, brands, discounts, ratings, gifts, comparisons,
 * add-to-cart by name or position, and navigation.
 */

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const CATEGORY_HINTS = {
  smartphone: ['phone', 'mobile', 'smartphone', 'android', 'iphone'],
  clothes: ['cloth', 'shirt', 'jeans', 'fashion', 'wear', 'kurta', 'kurti', 'saree', 'hoodie', 'jacket', 'sneaker', 'shoe', 'dress'],
  kitchen: ['kitchen', 'appliance', 'cook', 'fryer', 'microwave', 'kettle', 'mixer', 'chimney', 'vacuum', 'purifier'],
  sports: ['sport', 'gym', 'cricket', 'fitness', 'yoga', 'football', 'badminton', 'treadmill', 'skates'],
  electronics: ['electronic', 'gadget', 'headphone', 'earbud', 'tv', 'laptop', 'speaker', 'camera', 'watch', 'gaming', 'monitor', 'router', 'charger', 'power bank', 'tablet', 'console'],
};

const GIFT_SETS = {
  mom: [57, 82, 35, 46, 101],
  mother: [57, 82, 35, 46, 101],
  wife: [57, 82, 54, 46, 101],
  dad: [81, 53, 46, 26, 89],
  father: [81, 53, 46, 26, 89],
  husband: [81, 53, 46, 86, 26],
  friend: [28, 101, 75, 80, 79],
  girlfriend: [57, 101, 28, 46],
  boyfriend: [83, 28, 63, 80],
  kids: [101, 96, 19, 76],
  sister: [82, 101, 46, 79],
  brother: [63, 83, 76, 26],
};

const HELP = `I'm Hub AI, your shopping buddy 🤖 Try asking:
• "phones under ₹20,000"
• "best rated kitchen products"
• "deals over 60% off"
• "gift for mom under ₹1,500"
• "compare iPhone and Samsung S23"
• "add the 2nd one to cart"`;

/* ---------- helpers ---------- */

const toNumber = (raw) => {
  const n = Number(String(raw).replace(/[,₹\s]/g, '').replace(/k$/i, '000'));
  return Number.isFinite(n) ? n : null;
};

function extractBudget(text) {
  // Percentages are discounts, not prices — strip them first
  const cleaned = text.replace(/(\d+)\s*%/g, ' ');

  let min = null;
  let max = null;

  const between = cleaned.match(/between\s*(?:₹?\s*)?(\d[\d,.]*k?)\s*(?:and|to|-)\s*(?:₹?\s*)?(\d[\d,.]*k?)/);
  if (between) {
    min = toNumber(between[1]);
    max = toNumber(between[2]);
    return { min, max };
  }

  const under = cleaned.match(/(?:under|below|less than|upto|up to|cheaper than|max|within)\s*(?:₹?\s*)?(\d[\d,.]*k?)/);
  if (under) max = toNumber(under[1]);

  const over = cleaned.match(/(?:over|above|more than|costlier than|min)\s*(?:₹?\s*)?(\d[\d,.]*k?)/);
  if (over) min = toNumber(over[1]);

  return { min, max };
}

function detectCategory(text) {
  const found = Object.entries(CATEGORY_HINTS).filter(([, words]) =>
    words.some((w) => text.includes(w))
  );
  return found.length ? found.map(([cat]) => cat) : [];
}

function detectBrands(text, products) {
  const brands = [...new Set(products.map((p) => p.brand.toLowerCase()))];
  return brands.filter((b) => b.length > 1 && text.includes(b));
}

function findProduct(query, products) {
  const q = String(query).toLowerCase().trim();
  if (!q) return null;

  // Whole-phrase match on brand + title
  const exact = products.find((p) => `${p.brand} ${p.title}`.toLowerCase().includes(q));
  if (exact) return exact;

  // Token overlap scoring
  const tokens = q.split(/\s+/).filter((t) => t.length > 1 && !['the', 'and', 'for', 'add'].includes(t));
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

/* ---------- main ---------- */

export function respond(message, products, context) {
  const text = String(message || '').toLowerCase().trim();
  const ctx = context || {};
  const lastItems = ctx.lastItems || [];

  if (!text) return { text: HELP };

  /* greetings */
  if (/^(hi|hii|hello|hey|namaste|hola|yo|good (morning|evening|afternoon))\b/.test(text)) {
    return { text: `Hi there! 👋 ${HELP}` };
  }

  /* help */
  if (/(help|what can you do|who are you|how do you work)/.test(text)) {
    return { text: HELP };
  }

  /* navigation */
  if (/(my orders|order status|track my|where.*order)/.test(text)) {
    return { text: 'Opening your orders page… 📦', route: '/order-status' };
  }
  if (/(my cart|open cart|go to cart|show cart|view cart)/.test(text) && !/add/.test(text)) {
    return { text: 'Here is your cart 🛒', route: '/cart' };
  }
  if (/(go home|back to home|home page|take me home)/.test(text)) {
    return { text: 'Taking you home 🏠', route: '/' };
  }
  if (/(sign in|login|my account)/.test(text)) {
    return { text: 'Opening your account…', route: '/signin' };
  }

  /* add to cart */
  const addMatch = text.match(/add\s+(?:the\s+)?(.+?)\s+to\s+(?:my\s+|the\s+)?cart/) ||
    text.match(/(?:buy|order)\s+(?:the\s+)?(.+)/);
  if (addMatch) {
    let target = null;
    let label = addMatch[1].replace(/^(the|a|an|item|product|number)\s+/i, '').trim();

    // "add the 2nd one" / "add 2 to cart" → pick from last shown results
    const ordinal = label.match(/^(\d+)(?:st|nd|rd|th)?\s*(?:one|item|product)?$/);
    if (ordinal && lastItems[Number(ordinal[1]) - 1]) {
      target = lastItems[Number(ordinal[1]) - 1];
    } else if (/^\d+$/.test(label) && lastItems[Number(label) - 1]) {
      target = lastItems[Number(label) - 1];
    } else {
      target = findProduct(label, products);
    }

    if (target) {
      return {
        text: `Added **${target.title}** (${formatPrice(target.target ?? target.price)}) to your cart ✅`,
        addToCart: target,
      };
    }
    return { text: "I couldn't find that item — try the exact name, or ask me to show some products first 🙂" };
  }

  /* bare number → detail about the nth last result */
  if (/^\d+$/.test(text) && lastItems[Number(text) - 1]) {
    const p = lastItems[Number(text) - 1];
    return {
      text: `**${p.title}** — ${formatPrice(p.price)} (~~${formatPrice(p.originalPrice)}~~ ${p.discount}% off), rated ${p.rating}⭐ by ${Number(p.reviews).toLocaleString('en-IN')} shoppers. Want it? Say "add to cart" 🛒`,
      items: [p],
    };
  }

  /* surprise me */
  if (/(surprise|random|pick for me|you choose|anything works|whatever)/.test(text)) {
    const picks = [...products].sort(() => Math.random() - 0.5).slice(0, 3);
    return { text: 'Feeling lucky? Here are my picks for you 🎲', items: picks };
  }

  /* Budget Bazaar */
  if (/\bbasket\b|budget bazaar|build me (a|one)|what.*(can|should) i (get|buy) with/.test(text)) {
    const { max } = extractBudget(text);
    const amt = max || 2000;
    return {
      text: `Opening Budget Bazaar with ${formatPrice(amt)} 🧺 — I'll pack the best-value basket for you. Swap anything you don't like!`,
      route: `/budget/${amt}`,
    };
  }

  /* gifts */
  const giftMatch = text.match(/(?:gift|present|buy for|get for)[^.]*?\b(mom|mother|wife|dad|father|husband|friend|girlfriend|boyfriend|kids|sister|brother)\b/) ||
    text.match(/\b(mom|mother|wife|dad|father|husband|girlfriend|boyfriend)\b.*(?:gift|present)/);
  if (giftMatch) {
    const who = giftMatch[1];
    const ids = GIFT_SETS[who] || GIFT_SETS.friend;
    const { max } = extractBudget(text);
    let items = ids
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);
    if (max) items = items.filter((p) => p.price <= max);
    if (items.length === 0) items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);

    const budgetNote = max ? ` under ${formatPrice(max)}` : '';
    return {
      text: `Thoughtful gifts for ${who === 'father' ? 'dad' : who}${budgetNote} 🎁 (best-value first)`,
      items: topBy(items, 'rating', 5),
    };
  }

  /* compare two products */
  const cmp = text.match(/compare\s+(.+?)\s+(?:and|vs\.?|versus|with)\s+(.+)/);
  if (cmp) {
    const a = findProduct(cmp[1], products);
    const b = findProduct(cmp[2], products);
    if (a && b && a.id !== b.id) {
      const pick = a.rating >= b.rating ? a : b;
      return {
        text: `Here's how they stack up 💡 My pick: **${pick.title}** — ${pick.rating}⭐ at ${formatPrice(pick.price)} (${pick.discount}% off)`,
        compare: {
          a,
          b,
          rows: [
            ['Price', formatPrice(a.price), formatPrice(b.price)],
            ['Discount', `${a.discount}% off`, `${b.discount}% off`],
            ['Rating', `${a.rating} ⭐`, `${b.rating} ⭐`],
            ['Reviews', Number(a.reviews).toLocaleString('en-IN'), Number(b.reviews).toLocaleString('en-IN')],
            ['Brand', a.brand, b.brand],
            ['Warranty', a.warranty, b.warranty],
          ],
        },
      };
    }
    return { text: "I need two products I can find — e.g. \"compare iPhone and Redmi Phone\" 🙂" };
  }

  /* ---- shopping queries: budget + category + brand + discount + rating ---- */

  const { min, max } = extractBudget(text);

  const discMatch = text.match(/(\d+)\s*%/);
  const wantsDiscount = /(deal|discount|sale|offer|off\b|cheap)/.test(text) || discMatch;
  const discThreshold = discMatch ? Number(discMatch[1]) : null;

  const wantsRating = /(best|top|top-rated|top rated|highest|good quality|premium|popular)/.test(text);

  const categories = detectCategory(text);
  const brands = detectBrands(text, products);

  // A name mentioned? (e.g. "show me the iPhone")
  const named = findProduct(
    text.replace(/(show|find|me|the|under|below|above|over|between|and|to|deals?|off|best|top|rated|phones?|price|for)/g, ' ').replace(/\s+/g, ' ').trim(),
    products
  );

  let items = products;
  let applied = [];

  if (categories.length) {
    items = items.filter((p) => categories.includes(p.category));
    applied.push(categories.map((c) => CATEGORY_LABELS[c] || c).join('/'));
  }
  if (brands.length) {
    const brandSet = new Set(brands);
    items = items.filter((p) => brandSet.has(p.brand.toLowerCase()));
    const prettyBrands = brands.map((b) => b.replace(/\b\w/g, (c) => c.toUpperCase())).join(", ");
    applied.push(prettyBrands);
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

  // Nothing specific at all? → try a plain title/brand search
  if (applied.length === 0) {
    if (named) {
      return {
        text: `Found it — **${named.title}** by ${named.brand}, ${formatPrice(named.price)} (${named.discount}% off) ⭐ ${named.rating}`,
        items: [named],
      };
    }
    const q = text.replace(/[^\w\s]/g, '');
    const matches = products.filter((p) =>
      `${p.brand} ${p.title} ${p.description}`.toLowerCase().includes(q)
    );
    if (matches.length > 0) {
      return { text: `Found ${matches.length} match${matches.length === 1 ? '' : 'es'} 🔍 (best rated first)`, items: topBy(matches, 'rating', 5) };
    }
    return { text: HELP };
  }

  // Sort: rating-first for "best" asks, otherwise biggest discount
  const sorted = wantsRating
    ? topBy(items, 'rating', 5)
    : topBy(items, 'discount', 5);

  if (sorted.length === 0) {
    return {
      text: `Hmm, nothing matched ${applied.join(' + ')} 😅 Try widening the budget or asking for a different category.`,
    };
  }

  const headline = wantsRating
    ? `Top-rated picks ${applied.join(', ')} ⭐ (${items.length} total)`
    : wantsDiscount || discThreshold
    ? `Best deals ${applied.join(', ')} 🔥 (${items.length} total)`
    : `Here's what I found ${applied.join(', ')} — ${items.length} products 🛍️`;

  return {
    text: headline,
    items: sorted,
    searchRoute: `/search/${encodeURIComponent(message.trim())}`,
  };
}

const CATEGORY_LABELS = {
  smartphone: 'smartphones',
  clothes: 'fashion',
  electronics: 'electronics',
  kitchen: 'kitchen appliances',
  sports: 'sports gear',
  other: 'essentials',
};
