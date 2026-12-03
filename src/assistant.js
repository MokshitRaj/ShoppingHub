/**
 * Hub AI — the brains of the shopping assistant.
 * A conversational engine over the product catalog with:
 *  - Natural, personalized responses with reasoning
 *  - Context awareness (follow-ups like "cheaper options", "the first one")
 *  - Smart budget & gift curation with explanations
 *  - Value scoring and comparison intelligence
 *  - Personality that scales with deal quality
 */

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const CATEGORY_HINTS = {
  smartphone: ['phone', 'mobile', 'smartphone', 'android', 'iphone', '5g'],
  clothes: ['cloth', 'shirt', 'jeans', 'fashion', 'wear', 'kurta', 'kurti', 'saree', 'hoodie', 'jacket', 'sneaker', 'shoe', 'dress', 'polo', 'blazer', 'sweater', 'sweatshirt', 'track pant', 'shorts'],
  kitchen: ['kitchen', 'appliance', 'cook', 'fryer', 'microwave', 'kettle', 'mixer', 'chimney', 'vacuum', 'purifier', 'rice cooker', 'induction', 'toaster', 'blender', 'tandoor', 'cookware', 'coffee maker', 'pressure cooker'],
  sports: ['sport', 'gym', 'cricket', 'fitness', 'yoga', 'football', 'badminton', 'treadmill', 'skates', 'dumbbell', 'skipping', 'volleyball', 'tennis', 'basketball', 'table tennis', 'gloves'],
  electronics: ['electronic', 'gadget', 'headphone', 'earbud', 'tv', 'laptop', 'speaker', 'camera', 'watch', 'gaming', 'monitor', 'router', 'charger', 'power bank', 'tablet', 'console', 'keyboard', 'mouse', 'webcam', 'neckband', 'bulb', 'headset', 'printer'],
};

const CATEGORY_LABELS = {
  smartphone: 'smartphones',
  clothes: 'fashion',
  electronics: 'electronics',
  kitchen: 'kitchen appliances',
  sports: 'sports gear',
  other: 'essentials',
};

const GIFT_SETS = {
  mom: [57, 82, 35, 46, 101, 102],
  mother: [57, 82, 35, 46, 101, 102],
  wife: [57, 82, 54, 46, 101],
  dad: [81, 53, 46, 26, 89, 25],
  father: [81, 53, 46, 26, 89, 25],
  husband: [81, 53, 46, 86, 26],
  friend: [28, 101, 75, 80, 79, 99],
  girlfriend: [57, 101, 28, 46, 82],
  boyfriend: [83, 28, 63, 80, 86],
  kids: [101, 96, 19, 76, 97],
  sister: [82, 101, 46, 79, 99],
  brother: [63, 83, 76, 26, 80],
};

const GIFT_NICKNAMES = {
  mom: 'Mom', mother: 'Mom', wife: 'her', dad: 'Dad', father: 'Dad',
  husband: 'him', friend: 'your friend', girlfriend: 'her', boyfriend: 'him',
  kids: 'the kids', sister: 'your sister', brother: 'your brother',
};

/* ---------- help text ---------- */

const HELP = `I can help you shop smart! 🛍️ Try:
• **"phones under ₹20,000"** — I'll find the best picks
• **"gift for mom under ₹1,500"** — curated gift ideas
• **"best rated kitchen stuff"** — top-rated only
• **"compare iPhone and Samsung S23"** — head-to-head
• **"deals over 60% off"** — biggest discounts
• **"build a basket under ₹2,000"** — Budget Bazaar 🧺
• Then just say **"add the 2nd one"** — and it's in your cart!`;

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

  const under = cleaned.match(/(?:under|below|less than|upto|up to|cheaper than|max|within|budget of|spend)\s*(?:₹?\s*)?(\d[\d,.]*k?)/);
  if (under) max = toNumber(under[1]);

  const over = cleaned.match(/(?:over|above|more than|costlier than|starting from)\s*(?:₹?\s*)?(\d[\d,.]*k?)/);
  if (over) min = toNumber(over[1]);

  return { min, max };
}

function detectCategories(text) {
  const found = Object.entries(CATEGORY_HINTS).filter(([, words]) =>
    words.some((w) => text.includes(w))
  );
  return found.map(([cat]) => cat);
}

function detectBrands(text, products) {
  const brands = [...new Set(products.map((p) => p.brand.toLowerCase()))];
  return brands.filter((b) => b.length > 1 && text.includes(b));
}

function findProduct(query, products) {
  const q = String(query).toLowerCase().trim();
  if (!q || q.length < 2) return null;

  const exact = products.find((p) => `${p.brand} ${p.title}`.toLowerCase().includes(q));
  if (exact) return exact;

  const tokens = q.split(/\s+/).filter((t) => t.length > 1 && !['the', 'and', 'for', 'add', 'buy', 'me', 'show', 'find'].includes(t));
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

const valueScore = (p) => p.discount * 0.7 + p.rating * 3 - (p.price / 100);

/* ---------- response builders ---------- */

function buildProductLine(p) {
  return `**${p.title}** — ${formatPrice(p.price)} (${p.discount}% off, ${p.rating}⭐)`;
}

function buildDealText(items, applied) {
  const best = items[0];
  if (!best) return { text: '' };
  const totalSaved = items.reduce((s, p) => s + (p.originalPrice - p.price), 0);
  const excitement = best.discount >= 70 ? 'Massive steal! 🔥🔥' : best.discount >= 55 ? 'Great deal! 🔥' : 'Solid savings 👍';
  return {
    text: `Hunting for deals? ${excitement}\n\nI found **${items.length} products** with ${applied}. Together you'd save **${formatPrice(totalSaved)}** vs original prices!\n\nMy top pick: ${buildProductLine(best)} — that's ${best.discount}% off the original ${formatPrice(best.originalPrice)}. Hard to beat.`,
  };
}

function buildRatingText(items, applied) {
  const best = items[0];
  if (!best) return { text: '' };
  return {
    text: `Quality matters! 🏆 Here are the **highest-rated** ${applied} — all rated ${best.rating}⭐ or above.\n\nLeading the pack: ${buildProductLine(best)} — loved by **${Number(best.reviews).toLocaleString('en-IN')} shoppers**. The reviews speak for themselves.`,
  };
}

function buildGiftText(who, items, budgetNote) {
  const nickname = GIFT_NICKNAMES[who] || 'them';
  const best = items[0];
  if (!best) return { text: '' };
  return {
    text: `Gift shopping for ${nickname}? How thoughtful! 🎁\n\nHere's what I'd pick${budgetNote}:\n\nMy #1 choice: **${best.title}** at ${formatPrice(best.price)} — ${best.discount}% off and rated ${best.rating}⭐ by ${Number(best.reviews).toLocaleString('en-IN')} shoppers. ${best.category === 'clothes' ? 'A classic that never goes out of style.' : best.category === 'kitchen' ? 'Practical yet thoughtful — they\'ll use it every day.' : best.category === 'other' && best.id === 101 ? 'Sometimes cute wins over practical!' : 'Solid quality at a fair price.'}\n\nWant me to add any of these to your cart?`,
  };
}

function buildCompareText(a, b, pick) {
  const priceDiff = Math.abs(a.price - b.price);
  const ratingDiff = Math.abs(a.rating - b.rating);
  let reasoning = '';

  if (priceDiff > 5000 && pick.price < (a.id === pick.id ? b.price : a.price)) {
    reasoning = `It saves you **${formatPrice(priceDiff)}** while still maintaining a ${pick.rating}⭐ rating — that's smart shopping.`;
  } else if (ratingDiff >= 0.3) {
    reasoning = `It's rated **${ratingDiff.toFixed(1)} stars higher** — the crowd has spoken.`;
  } else if (pick.discount > (a.id === pick.id ? b.discount : a.discount)) {
    reasoning = `At ${pick.discount}% off, you're getting **more value for your money**.`;
  } else {
    reasoning = `It strikes the best balance of price, quality and value.`;
  }

  return {
    text: `Let's break it down 👇\n\n**${a.title}** (${formatPrice(a.price)}) vs **${b.title}** (${formatPrice(b.price)}).\n\nMy pick: **${pick.title}** — ${reasoning}\n\nWant me to add it to your cart?`,
  };
}

function buildSearchText(items, query) {
  const best = items[0];
  if (!best) return { text: '' };
  return {
    text: `Found **${items.length} match${items.length === 1 ? '' : 'es'}** for "${query}" 🔍\n\nBest match: ${buildProductLine(best)}\n\nHere's everything I found — the rest are sorted by rating so you can compare quality.`,
  };
}

function buildBasketText(amount) {
  return `Great idea! 🧺 Opening Budget Bazaar with **${formatPrice(amount)}** — I'll pack the smartest basket across categories. You can swap anything you don't love.`;
}

/* ---------- main ---------- */

export function respond(message, products, context) {
  const text = String(message || '').toLowerCase().trim();
  const ctx = context || {};
  const lastItems = ctx.lastItems || [];

  if (!text) return { text: HELP };

  /* greetings — with personality */
  if (/^(hi|hii+|hello+|hey+|namaste|hola|yo|sup|good (morning|evening|afternoon))\b/.test(text)) {
    const greetings = [
      `Hey there! 👋 I'm Hub AI — your personal shopping buddy. I know all **${products.length} products** in this store, their prices, ratings and deals.\n\n${HELP}`,
      `Hello! 😊 Ready to find something amazing? I can hunt deals, compare products, suggest gifts — or just chat about what you're looking for.\n\n${HELP}`,
    ];
    return { text: greetings[Math.floor(Math.random() * greetings.length)] };
  }

  /* help */
  if (/(help|what can you do|who are you|how do you work|what do you know|guide me)/.test(text)) {
    return { text: `I'm Hub AI 🤖 — I know this entire catalog inside out.\n\n${HELP}\n\nOr just tell me what you're looking for and I'll do the rest!` };
  }

  /* thanks */
  if (/(thank|thanks|awesome|cool|nice|great|amazing|love it|perfect|appreciate)/.test(text) && text.length < 40) {
    return { text: `You're welcome! 😊 Anything else I can help you find? Maybe a gift, a deal, or a Budget Bazaar basket?` };
  }

  /* navigation */
  if (/(my orders|order status|track my|where.*order)/.test(text)) {
    return { text: `Opening your orders 📦 — you can track everything there, expand each order for the full timeline.`, route: '/order-status' };
  }
  if (/(my cart|open cart|go to cart|show cart|view cart|see cart)/.test(text) && !/add/.test(text)) {
    return { text: `Here's your cart 🛒 — ready when you are.`, route: '/cart' };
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
    return { text: buildBasketText(amt), route: `/budget/${amt}` };
  }

  /* add to cart — with better feedback */
  const addMatch = text.match(/add\s+(?:the\s+)?(.+?)\s+to\s+(?:my\s+|the\s+)?cart/) ||
    text.match(/(?:buy|order|purchase)\s+(?:the\s+)?(.+)/);
  if (addMatch) {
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
        text: `Done! ✅\n\n**${target.title}** (${formatPrice(target.price)}) is in your cart.\n\n${savings > 100 ? `Smart choice — you saved ${formatPrice(savings)} vs the original price!` : `Great pick — it's rated ${target.rating}⭐.`}\n\nWant to keep shopping or head to checkout?`,
        addToCart: target,
      };
    }
    return { text: `Hmm, I couldn't find that specific item 🤔\n\nTry telling me what you're looking for first — e.g. **"show me phones under 20k"** — then say **"add the 2nd one"** to grab it.` };
  }

  /* bare number → detail about the nth result */
  if (/^\d+$/.test(text) && lastItems[Number(text) - 1]) {
    const p = lastItems[Number(text) - 1];
    return {
      text: `**${p.title}** by ${p.brand}\n\n💰 ${formatPrice(p.price)} (was ${formatPrice(p.originalPrice)} — **${p.discount}% off!**)\n⭐ ${p.rating} rating from ${Number(p.reviews).toLocaleString('en-IN')} shoppers\n📦 ${p.delivery}\n\nWant it? Just say **"add to cart"** 🛒`,
      items: [p],
    };
  }

  /* surprise */
  if (/(surprise|random|pick for me|you choose|anything works|whatever|lucky)/.test(text)) {
    const picks = [...products].sort(() => Math.random() - 0.5).slice(0, 3);
    return {
      text: `Feeling adventurous? 🎲 Here are 3 random picks from across the store — you never know what you'll discover!`,
      items: picks,
    };
  }

  /* follow-up: cheaper / better options */
  if (/(cheaper|less expensive|budget option|lower price|too expensive|can.?t afford)/.test(text) && lastItems.length > 0) {
    const lastCat = lastItems[0].category;
    const maxPrice = Math.min(...lastItems.map((p) => p.price)) * 0.7;
    const cheaper = products
      .filter((p) => p.category === lastCat && p.price <= maxPrice)
      .sort((a, b) => valueScore(b) - valueScore(a));
    if (cheaper.length > 0) {
      return {
        text: `On a tighter budget? No problem! 💪 Here are **${CATEGORY_LABELS[lastCat] || 'alternatives'}** under ${formatPrice(maxPrice)} — still great quality, just easier on the wallet.`,
        items: topBy(cheaper, 'discount', 4),
      };
    }
    return { text: `I hear you — but that's already our best price in that category 😅 Want me to look in a different category instead?` };
  }

  /* follow-up: show more */
  if (/(more|other options|show more|anything else|what else)/.test(text) && lastItems.length > 0 && text.length < 30) {
    const lastCat = lastItems[0].category;
    const more = products.filter((p) => p.category === lastCat && !lastItems.some((l) => l.id === p.id));
    if (more.length > 0) {
      return {
        text: `Sure! Here are **more ${CATEGORY_LABELS[lastCat] || 'options'}** you haven't seen yet 👀`,
        items: topBy(more, 'rating', 4),
      };
    }
  }

  /* gifts — with reasoning */
  const giftMatch = text.match(/(?:gift|present|buy for|get for|something for)[^.]*?\b(mom|mother|wife|dad|father|husband|friend|girlfriend|boyfriend|kids|sister|brother)\b/) ||
    text.match(/\b(mom|mother|wife|dad|father|husband|girlfriend|boyfriend)\b.*(?:gift|present|something)/);
  if (giftMatch) {
    const who = giftMatch[1];
    const ids = GIFT_SETS[who] || GIFT_SETS.friend;
    const { max } = extractBudget(text);
    let items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
    if (max) items = items.filter((p) => p.price <= max);
    if (items.length === 0) items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
    items = topBy(items, 'rating', 5);

    const budgetNote = max ? ` under ${formatPrice(max)}` : '';
    const result = buildGiftText(who, items, budgetNote);
    return { ...result, items };
  }

  /* compare — with reasoning */
  const cmp = text.match(/compare\s+(.+?)\s+(?:and|vs\.?|versus|with)\s+(.+)/);
  if (cmp) {
    const a = findProduct(cmp[1], products);
    const b = findProduct(cmp[2], products);
    if (a && b && a.id !== b.id) {
      const pick = a.rating >= b.rating ? a : b;
      const result = buildCompareText(a, b, pick);
      return {
        ...result,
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
      };
    }
    return { text: `I need two products I can actually find 🤔 Try something like:\n\n**"compare iPhone and Samsung Galaxy S23"**\nor\n**"compare boAt earbuds and Portronics speaker"**` };
  }

  /* ---- shopping queries ---- */

  const { min, max } = extractBudget(text);
  const discMatch = text.match(/(\d+)\s*%/);
  const wantsDiscount = /(deal|discount|sale|offer|off\b|cheap|budget|save|lowest price)/.test(text) || discMatch;
  const discThreshold = discMatch ? Number(discMatch[1]) : null;
  const wantsRating = /(best|top|top-rated|top rated|highest|good quality|premium|popular|recommend|which is good|quality)/.test(text);

  const categories = detectCategories(text);
  const brands = detectBrands(text, products);

  let items = products;
  let applied = [];

  if (categories.length) {
    items = items.filter((p) => categories.includes(p.category));
    applied.push(categories.map((c) => CATEGORY_LABELS[c] || c).join('/'));
  }
  if (brands.length) {
    const brandSet = new Set(brands);
    items = items.filter((p) => brandSet.has(p.brand.toLowerCase()));
    const prettyBrands = brands
      .map((b) => b.replace(/\b\w/g, (c) => c.toUpperCase()))
      .join(', ');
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

  /* Nothing specific → search by title/brand */
  if (applied.length === 0) {
    const named = findProduct(
      text.replace(/(show|find|me|the|under|below|above|over|between|and|to|deals?|off|best|top|rated|phones?|price|for|want|need|looking|good|buy|get)/g, ' ').replace(/\s+/g, ' ').trim(),
      products
    );
    if (named) {
      const savings = named.originalPrice - named.price;
      return {
        text: `Found it! 🎯\n\n**${named.title}** by ${named.brand}\n\n${formatPrice(named.price)} — **${named.discount}% off** (was ${formatPrice(named.originalPrice)})\n${named.rating}⭐ from ${Number(named.reviews).toLocaleString('en-IN')} reviews\n\n${savings > 500 ? `That's ${formatPrice(savings)} in savings — great deal!` : `Solid pick at this price point.`}\n\nWant me to add it to your cart?`,
        items: [named],
      };
    }

    const q = text.replace(/[^\w\s]/g, '');
    const matches = products.filter((p) => `${p.brand} ${p.title} ${p.description}`.toLowerCase().includes(q));
    if (matches.length > 0) {
      const result = buildSearchText(topBy(matches, 'rating', 5), message.trim());
      return { ...result, items: topBy(matches, 'rating', 5) };
    }
    return { text: HELP };
  }

  /* Sort and build response */
  const sorted = wantsRating
    ? topBy(items, 'rating', 5)
    : topBy(items, 'discount', 5);

  if (sorted.length === 0) {
    const suggestion = max ? `widen the budget to ${formatPrice(Math.ceil(max * 1.5 / 500) * 500)}` : 'try a different category';
    return {
      text: `Hmm, nothing matched **${applied.join(' + ')}** 😅\n\nWant me to ${suggestion}, or ask me for something specific like **"best phones under 15k"**?`,
    };
  }

  let result;
  if (wantsRating) {
    result = buildRatingText(sorted, applied.join(', '));
  } else if (wantsDiscount || discThreshold) {
    result = buildDealText(sorted, applied.join(', '));
  } else {
    const best = sorted[0];
    const totalSaved = sorted.reduce((s, p) => s + (p.originalPrice - p.price), 0);
    result = {
      text: `Shopping for ${applied.join(', ')}? 🛍️\n\nI found **${items.length} products** — here are the top 5 by value. Together they'd save you **${formatPrice(totalSaved)}** vs original prices!\n\nMy pick: **${best.title}** at ${formatPrice(best.price)} (${best.discount}% off, ${best.rating}⭐) — the best balance of price, quality and savings.`,
    };
  }

  return {
    ...result,
    items: sorted,
    searchRoute: `/search/${encodeURIComponent(message.trim())}`,
  };
}
