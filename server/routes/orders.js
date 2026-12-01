const router = require('express').Router();
const { db } = require('../db');

const ORDER_STATUSES = ['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const rowToOrder = (row) => ({
  orderId: row.order_no,
  productId: row.product_id,
  items: JSON.parse(row.items || '[]'),
  productName: row.product_name,
  productPrice: row.product_price,
  quantity: row.quantity,
  totalPrice: row.total_price,
  deliveryAddress: row.delivery_address,
  paymentMethod: row.payment_method,
  paymentInstrument: row.payment_instrument,
  paymentStatus: row.payment_status,
  transactionId: row.transaction_id,
  orderDate: row.order_date,
  orderTime: row.order_time,
  status: row.status,
  estimatedDelivery: row.estimated_delivery,
});

const ownsOrder = (row, req) =>
  (row.user_id && req.user && row.user_id === req.user.id) ||
  (row.guest_id && req.guestId && row.guest_id === req.guestId);

/* POST /api/orders — create an order (works for users and guests) */
router.post('/', (req, res) => {
  const b = req.body || {};
  const items = Array.isArray(b.items) ? b.items.filter((i) => i && i.title && i.price) : [];

  if (items.length === 0) return res.status(400).json({ error: 'No items in the order.' });
  if (!b.deliveryAddress || String(b.deliveryAddress).trim().length < 10) {
    return res.status(400).json({ error: 'A valid delivery address is required.' });
  }
  if (!req.user && !req.guestId) {
    return res.status(400).json({ error: 'Missing identity — please refresh and try again.' });
  }

  const orderNo = Math.floor(Math.random() * 1000000);
  const info = db
    .prepare(`
      INSERT INTO orders (order_no, user_id, guest_id, product_id, items, product_name,
        product_price, quantity, total_price, delivery_address, payment_method,
        payment_instrument, payment_status, transaction_id, order_date, order_time,
        status, estimated_delivery)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      orderNo,
      req.user ? req.user.id : null,
      req.user ? null : req.guestId,
      b.productId ? String(b.productId) : null,
      JSON.stringify(items),
      String(b.productName || items[0].title),
      Number(b.totalPrice || 0),
      Number(b.quantity || items.reduce((s, i) => s + (i.qty || 1), 0)),
      Number(b.totalPrice || 0),
      String(b.deliveryAddress).trim(),
      String(b.paymentMethod || ''),
      b.paymentInstrument ? String(b.paymentInstrument) : null,
      b.paymentStatus ? String(b.paymentStatus) : null,
      b.transactionId ? String(b.transactionId) : null,
      String(b.orderDate || new Date().toLocaleDateString()),
      String(b.orderTime || new Date().toLocaleTimeString()),
      ORDER_STATUSES.includes(b.status) ? b.status : 'Confirmed',
      String(b.estimatedDelivery || '3-5 business days')
    );

  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(rowToOrder(row));
});

/* GET /api/orders — my orders (signed-in user or guest) */
router.get('/', (req, res) => {
  let rows = [];
  if (req.user) {
    rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  } else if (req.guestId) {
    rows = db.prepare('SELECT * FROM orders WHERE guest_id = ? ORDER BY id DESC').all(req.guestId);
  }
  res.json(rows.map(rowToOrder));
});

/* GET /api/orders/:orderNo — single order (owner only) */
router.get('/:orderNo', (req, res) => {
  const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(Number(req.params.orderNo));
  if (!row || !ownsOrder(row, req)) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  res.json(rowToOrder(row));
});

/* PATCH /api/orders/:orderNo — update status (e.g. cancel) */
router.patch('/:orderNo', (req, res) => {
  const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(Number(req.params.orderNo));
  if (!row || !ownsOrder(row, req)) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  const status = req.body && req.body.status;
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  if (row.status === 'Cancelled' || row.status === 'Delivered') {
    return res.status(409).json({ error: `This order is already ${row.status.toLowerCase()}.` });
  }

  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, row.id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id);
  res.json(rowToOrder(updated));
});

module.exports = router;
