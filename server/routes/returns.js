const router = require('express').Router();
const { db } = require('../db');

const rowToReturn = (row) => ({
  returnId: row.return_no,
  orderId: row.order_no,
  productName: row.product_name,
  reason: row.reason_label || row.reason,
  comments: row.comments,
  requestDate: row.request_date,
  requestTime: row.request_time,
  status: row.status,
  pickupDate: row.pickup_date,
});

const ownsOrder = (row, req) =>
  (row.user_id && req.user && row.user_id === req.user.id) ||
  (row.guest_id && req.guestId && row.guest_id === req.guestId);

/* POST /api/returns — request a return for one of my orders */
router.post('/', (req, res) => {
  const b = req.body || {};
  if (!b.orderId) return res.status(400).json({ error: 'Missing order id.' });
  if (!b.reason) return res.status(400).json({ error: 'Please select a reason for the return.' });
  if (!b.comments || String(b.comments).trim().length < 10) {
    return res.status(400).json({ error: 'Please describe the issue (at least 10 characters).' });
  }

  const order = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(Number(b.orderId));
  if (!order || !ownsOrder(order, req)) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  const returnNo = Math.floor(Math.random() * 1000000);
  db.prepare(`
    INSERT INTO returns (return_no, order_no, user_id, guest_id, product_name, reason,
      reason_label, comments, request_date, request_time, status, pickup_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Requested', '3-5 business days')
  `).run(
    returnNo,
    order.order_no,
    order.user_id,
    order.guest_id,
    order.product_name,
    String(b.reason),
    b.reasonLabel ? String(b.reasonLabel) : null,
    String(b.comments).trim(),
    new Date().toLocaleDateString(),
    new Date().toLocaleTimeString()
  );

  const row = db.prepare('SELECT * FROM returns WHERE return_no = ?').get(returnNo);
  res.status(201).json(rowToReturn(row));
});

/* GET /api/returns — my return requests */
router.get('/', (req, res) => {
  let rows = [];
  if (req.user) {
    rows = db.prepare('SELECT * FROM returns WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  } else if (req.guestId) {
    rows = db.prepare('SELECT * FROM returns WHERE guest_id = ? ORDER BY id DESC').all(req.guestId);
  }
  res.json(rows.map(rowToReturn));
});

module.exports = router;
