/* Database layer — SQLite via better-sqlite3, schema + seed on first run. */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Database = require('better-sqlite3');

const DATA_DIR = path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, 'shoppinghub.db'));
db.pragma('journal_mode = WAL');

/* JWT secret — auto-generated once and kept on disk */
const secretFile = path.join(DATA_DIR, '.jwt-secret');
if (!fs.existsSync(secretFile)) {
  fs.writeFileSync(secretFile, crypto.randomBytes(32).toString('hex'));
}
const JWT_SECRET = fs.readFileSync(secretFile, 'utf8').trim();

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    price REAL NOT NULL,
    originalPrice REAL NOT NULL,
    discount INTEGER NOT NULL,
    brand TEXT NOT NULL,
    size TEXT,
    color TEXT,
    material TEXT,
    rating REAL,
    reviews INTEGER,
    stock TEXT,
    delivery TEXT,
    warranty TEXT,
    description TEXT,
    features TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no INTEGER NOT NULL UNIQUE,
    user_id INTEGER,
    guest_id TEXT,
    product_id TEXT,
    items TEXT NOT NULL DEFAULT '[]',
    product_name TEXT NOT NULL,
    product_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    total_price REAL NOT NULL,
    delivery_address TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    payment_instrument TEXT,
    payment_status TEXT,
    transaction_id TEXT,
    order_date TEXT NOT NULL,
    order_time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Confirmed',
    estimated_delivery TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS returns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    return_no INTEGER NOT NULL,
    order_no INTEGER NOT NULL,
    user_id INTEGER,
    guest_id TEXT,
    product_name TEXT NOT NULL,
    reason TEXT NOT NULL,
    reason_label TEXT,
    comments TEXT,
    request_date TEXT NOT NULL,
    request_time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Requested',
    pickup_date TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    txn_id TEXT,
    user_id INTEGER,
    guest_id TEXT,
    method TEXT NOT NULL,
    instrument TEXT,
    amount REAL NOT NULL,
    status TEXT NOT NULL,
    reason TEXT,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS carts (
    key TEXT PRIMARY KEY,
    items TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
  CREATE INDEX IF NOT EXISTS idx_orders_guest ON orders(guest_id);
  CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
  CREATE INDEX IF NOT EXISTS idx_returns_user ON returns(user_id);
`);

/* Seed products from the catalog JSON on first run */
const productCount = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
if (productCount === 0) {
  const seed = require('./data/products.json');
  const insert = db.prepare(`
    INSERT INTO products (id, category, title, price, originalPrice, discount, brand,
      size, color, material, rating, reviews, stock, delivery, warranty, description, features)
    VALUES (@id, @category, @title, @price, @originalPrice, @discount, @brand,
      @size, @color, @material, @rating, @reviews, @stock, @delivery, @warranty, @description, @features)
  `);
  const seedAll = db.transaction((rows) => {
    rows.forEach((r) => insert.run({ ...r, features: JSON.stringify(r.features || []) }));
  });
  seedAll(seed);
  console.log(`[db] seeded ${seed.length} products`);
}

module.exports = { db, JWT_SECRET };
