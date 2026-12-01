const router = require('express').Router();
const { db } = require('../db');

const rowToPayment = (row) => ({
  txnId: row.txn_id,
  method: row.method,
  instrument: row.instrument,
  amount: row.amount,
  status: row.status,
  reason: row.reason,
  date: row.date,
  time: row.time,
});

/* POST /api/payments — log a payment attempt (success or failure) */
router.post('/', (req, res) => {
  const b = req.body || {};
  if (!b.method || b.amount == null || !b.status) {
    return res.status(400).json({ error: 'method, amount and status are required.' });
  }
  if (!req.user && !req.guestId) {
    return res.status(400).json({ error: 'Missing identity — please refresh and try again.' });
  }

  db.prepare(`
    INSERT INTO payments (txn_id, user_id, guest_id, method, instrument, amount, status, reason, date, time)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    b.txnId ? String(b.txnId) : null,
    req.user ? req.user.id : null,
    req.user ? null : req.guestId,
    String(b.method),
    b.instrument ? String(b.instrument) : null,
    Number(b.amount),
    String(b.status),
    b.reason ? String(b.reason) : null,
    new Date().toLocaleDateString(),
    new Date().toLocaleTimeString()
  );

  res.status(201).json({ ok: true });
});

/* GET /api/payments — my payment history */
router.get('/', (req, res) => {
  let rows = [];
  if (req.user) {
    rows = db.prepare('SELECT * FROM payments WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  } else if (req.guestId) {
    rows = db.prepare('SELECT * FROM payments WHERE guest_id = ? ORDER BY id DESC').all(req.guestId);
  }
  res.json(rows.map(rowToPayment));
});

module.exports = router;
