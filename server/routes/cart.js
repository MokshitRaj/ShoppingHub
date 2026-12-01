const router = require('express').Router();
const { db } = require('../db');

/* Cart key: signed-in users get a stable key per account, guests per browser. */
const cartKey = (req) => (req.user ? `u:${req.user.id}` : req.guestId ? `g:${req.guestId}` : null);

const validItems = (items) =>
  Array.isArray(items)
    ? items
        .filter((i) => i && typeof i.title === 'string' && Number(i.price) > 0)
        .slice(0, 100)
        .map((i) => ({ id: i.id, title: i.title, brand: i.brand, price: Number(i.price), qty: Math.max(1, Number(i.qty) || 1), category: i.category }))
    : null;

/* GET /api/cart — my saved cart */
router.get('/', (req, res) => {
  const key = cartKey(req);
  if (!key) return res.json({ items: [] });
  const row = db.prepare('SELECT items FROM carts WHERE key = ?').get(key);
  let items = [];
  try {
    items = row ? JSON.parse(row.items || '[]') : [];
  } catch {
    items = [];
  }
  res.json({ items });
});

/* PUT /api/cart — replace my cart */
router.put('/', (req, res) => {
  const key = cartKey(req);
  const items = validItems(req.body && req.body.items);
  if (!key) return res.status(400).json({ error: 'Missing identity.' });
  if (!items) return res.status(400).json({ error: 'items must be an array.' });

  db.prepare(`
    INSERT INTO carts (key, items, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET items = excluded.items, updated_at = datetime('now')
  `).run(key, JSON.stringify(items));

  res.json({ ok: true, count: items.length });
});

module.exports = router;
