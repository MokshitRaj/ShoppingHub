/* Auth helpers — password hashing, JWT tokens, request identity. */
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, JWT_SECRET } = require('./db');

const hashPassword = (password) => bcrypt.hashSync(password, 10);
const verifyPassword = (password, hash) => bcrypt.compareSync(password, hash);

const signToken = (user) =>
  jwt.sign({ sub: user.id, name: user.name, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });

function getUserFromRequest(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return { id: payload.sub, name: payload.name, email: payload.email };
  } catch {
    return null;
  }
}

/**
 * Attaches req.user (signed-in user or null) and req.guestId (browser guest id).
 * Every /api request runs through this — orders/payments work for both
 * signed-in users and guests.
 */
function identity(req, res, next) {
  req.user = getUserFromRequest(req);
  req.guestId = typeof req.headers['x-guest-id'] === 'string' ? req.headers['x-guest-id'].slice(0, 64) : null;
  next();
}

function requireUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Please sign in first.' });
  }
  next();
}

module.exports = { hashPassword, verifyPassword, signToken, identity, requireUser };
