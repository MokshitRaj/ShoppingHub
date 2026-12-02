/**
 * Budget Bazaar — the smart basket packing algorithm.
 * Given a budget (and optional category focus), builds a diverse,
 * value-maximizing basket: highest discount×rating picks, spread across
 * categories, greedy-filled to use most of the budget.
 */

export function buildBasket(products, budget, vibes = []) {
  const maxItem = Math.max(299, Math.min(budget * 0.55, budget));
  let pool = products.filter((p) => p.price <= maxItem);
  if (vibes.length > 0) {
    pool = pool.filter((p) => vibes.includes(p.category));
  }
  if (pool.length === 0) pool = products.filter((p) => p.price <= budget);

  // Group by category, best value first
  const byCat = new Map();
  pool.forEach((p) => {
    const list = byCat.get(p.category) || [];
    list.push(p);
    byCat.set(p.category, list);
  });
  byCat.forEach((list) =>
    list.sort((a, b) => b.discount + b.rating * 3 - (a.discount + a.rating * 3))
  );

  const chosen = new Set();
  const items = [];
  let remaining = budget;
  let guard = 0;

  // Round-robin by category so the basket stays diverse
  while (items.length < 7 && remaining > 199 && guard < 60) {
    guard += 1;
    const available = remaining; // stable snapshot for the closures below
    const order = [...byCat.keys()].sort(() => Math.random() - 0.5);
    let added = false;

    // Prefer categories not yet in the basket
    const fresh = order.filter((c) => !items.some((i) => i.category === c));
    for (const cat of fresh.length && guard < 8 ? fresh : order) {
      const pick = byCat.get(cat).find((p) => !chosen.has(p.id) && p.price <= available);
      if (pick) {
        items.push(pick);
        chosen.add(pick.id);
        remaining -= pick.price;
        added = true;
        break;
      }
    }

    // Nothing new fits — fill with the best affordable item from any category
    if (!added) {
      const flat = pool.filter((p) => !chosen.has(p.id) && p.price <= available);
      if (flat.length === 0) break;
      flat.sort((a, b) => b.discount - a.discount);
      items.push(flat[0]);
      chosen.add(flat[0].id);
      remaining -= flat[0].price;
    }
  }

  // Spend most of the leftover on the biggest affordable item
  const leftover = pool
    .filter((p) => !chosen.has(p.id) && p.price <= remaining)
    .sort((a, b) => b.price - a.price);
  if (leftover.length > 0 && remaining > 199 && items.length < 8) {
    items.push(leftover[0]);
    chosen.add(leftover[0].id);
    remaining -= leftover[0].price;
  }

  return items;
}

/* Value stats + a fun Smart Score grade */
export function basketStats(items, budget) {
  const total = items.reduce((s, p) => s + p.price, 0);
  const mrp = items.reduce((s, p) => s + p.originalPrice, 0);
  const saved = mrp - total;
  const savedPct = mrp > 0 ? Math.round((saved / mrp) * 100) : 0;
  const avgRating = items.length ? items.reduce((s, p) => s + p.rating, 0) / items.length : 0;
  const grade =
    savedPct >= 62 && avgRating >= 4.3 ? 'S'
      : savedPct >= 55 ? 'A'
      : savedPct >= 45 ? 'B'
      : 'C';

  return {
    total,
    mrp,
    saved,
    savedPct,
    avgRating,
    grade,
    usedPct: budget ? Math.min(100, Math.round((total / budget) * 100)) : 0,
  };
}
