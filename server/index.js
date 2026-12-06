/* ShoppingHub API — Express + SQLite backend. */
const express = require('express');
const cors = require('cors');
const { identity } = require('./auth');

const app = express();

/* CORS — allows the frontend (GitHub Pages, localhost, etc.) to call this API */
app.use(cors({
  origin: [
    'https://mokshitraj.github.io',
    'http://localhost:3000',
    'http://localhost:3001',
  ],
  credentials: true,
}));

app.use(express.json({ limit: '1mb' }));

/* Every request gets an identity: signed-in user (JWT) and/or guest id. */
app.use(identity);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'shoppinghub-api', time: new Date().toISOString() });
});

app.use('/api/products', require('./routes/products'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/returns', require('./routes/returns'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/cart', require('./routes/cart'));

/* 404 for unknown API paths */
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

/* Error handler */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[api]', err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 4001;app.listen(PORT, () => {
  console.log(`ShoppingHub API listening on http://localhost:${PORT}`);
});
