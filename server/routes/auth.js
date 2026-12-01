const router = require('express').Router();
const { db } = require('../db');
const { hashPassword, verifyPassword, signToken, requireUser } = require('../auth');

const emailOk = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));

const publicUser = (row) => ({ id: row.id, name: row.name, email: row.email });

/* POST /api/auth/register */
router.post('/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Please enter your name.' });
  if (!emailOk(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(String(email).toLowerCase());
  if (existing) return res.status(409).json({ error: 'An account with this email already exists. Try signing in.' });

  const result = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(String(name).trim(), String(email).toLowerCase(), hashPassword(String(password)));

  const user = { id: result.lastInsertRowid, name: String(name).trim(), email: String(email).toLowerCase() };
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

/* POST /api/auth/login */
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!emailOk(email) || !password) {
    return res.status(400).json({ error: 'Enter your email and password.' });
  }

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase());
  if (!row || !verifyPassword(String(password), row.password_hash)) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const user = { id: row.id, name: row.name, email: row.email };
  res.json({ token: signToken(user), user: publicUser(user) });
});

/* GET /api/auth/me — current signed-in user */
router.get('/me', requireUser, (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!row) return res.status(401).json({ error: 'Session expired — please sign in again.' });
  res.json({ user: publicUser(row) });
});

module.exports = router;
