const router = require('express').Router();
const { db } = require('../db');

const rowToProduct = (row) => {
  let features = [];
  try {
    features = JSON.parse(row.features || '[]');
  } catch {
    features = [];
  }
  return { ...row, features };
};

/* GET /api/products — full catalog */
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY id').all();
  res.json(rows.map(rowToProduct));
});

/* GET /api/products/categories — category counts */
router.get('/categories', (req, res) => {
  const rows = db
    .prepare('SELECT category, COUNT(*) AS count FROM products GROUP BY category ORDER BY category')
    .all();
  res.json(rows);
});

/* GET /api/products/:id — single product */
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Product not found' });
  res.json(rowToProduct(row));
});

module.exports = router;
