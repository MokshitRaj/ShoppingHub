import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCatalog } from './CatalogContext';
import { useCart } from './CartContext';
import { buildBasket, basketStats } from './basket';
import ProductMedia, { categoryThemes } from './ProductMedia';
import {
  ArrowRightIcon,
  CheckIcon,
  RotateIcon,
  ZapIcon,
  CartIcon,
} from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const BUDGET_PRESETS = [500, 1000, 2000, 5000, 10000];

const clampAmount = (raw) => {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 2000;
  return Math.min(50000, Math.max(300, Math.round(n)));
};

const gradeColors = {
  S: { bg: 'linear-gradient(135deg,#f59e0b,#fbbf24)', ink: '#3a2a05' },
  A: { bg: 'linear-gradient(135deg,#16a34a,#4ade80)', ink: '#052e16' },
  B: { bg: 'linear-gradient(135deg,#2563eb,#60a5fa)', ink: '#0a1f44' },
  C: { bg: 'linear-gradient(135deg,#64748b,#94a3b8)', ink: '#111827' },
};

function BudgetBazaar() {
  const { amount: amountParam } = useParams();
  const { products } = useCatalog();
  const { addToCart } = useCart();

  const [amount, setAmount] = useState(clampAmount(amountParam));
  const [vibes, setVibes] = useState([]);
  const [basket, setBasket] = useState(() =>
    amountParam ? buildBasket(products, clampAmount(amountParam)) : null
  );
  const [added, setAdded] = useState(false);
  const [note, setNote] = useState('');

  const stats = basket ? basketStats(basket, amount) : null;

  const toggleVibe = (cat) => {
    setVibes((v) => (v.includes(cat) ? v.filter((c) => c !== cat) : [...v, cat]));
  };

  const build = () => {
    const items = buildBasket(products, amount, vibes);
    setBasket(items);
    setAdded(false);
    setNote('');
  };

  const reshuffle = () => {
    const items = buildBasket(products, amount, vibes);
    if (items.length > 0) {
      setBasket(items);
      setAdded(false);
      setNote('');
    }
  };

  const swapItem = (idx) => {
    setBasket((prev) => {
      if (!prev || !prev[idx]) return prev;
      const item = prev[idx];
      const others = prev.filter((_, i) => i !== idx);
      const remaining = amount - others.reduce((s, p) => s + p.price, 0);
      const candidates = products.filter(
        (p) =>
          p.category === item.category &&
          p.id !== item.id &&
          !others.some((o) => o.id === p.id) &&
          p.price <= remaining
      );
      if (candidates.length === 0) {
        setNote('No swap available in this category within your budget 🙂');
        setTimeout(() => setNote(''), 2200);
        return prev;
      }
      candidates.sort((a, b) => Math.abs(a.price - item.price) - Math.abs(b.price - item.price));
      const next = candidates[Math.floor(Math.random() * Math.min(3, candidates.length))];
      setNote(`Swapped in ${next.title} 👌`);
      setTimeout(() => setNote(''), 2200);
      return prev.map((p, i) => (i === idx ? next : p));
    });
  };

  const addAllToCart = () => {
    basket.forEach((p) => addToCart(p));
    setAdded(true);
  };

  const scoreStyle = gradeColors[stats?.grade || 'C'] || gradeColors.C;

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 1040 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">Budget Bazaar</span>
        </nav>

        <h1 className="page-title">Budget Bazaar 🧺</h1>
        <p className="page-subtitle">
          Tell us your budget — our smart basket packs the best-value mix across
          categories. Don't like an item? Swap it.
        </p>

        {/* Controls */}
        <div className="card-panel bazaar-controls">
          <div className="bazaar-budget">
            <span className="field-label">Your budget</span>
            <div className="bazaar-amount">{formatPrice(amount)}</div>
            <input
              type="range"
              className="budget-range"
              min="300"
              max="25000"
              step="100"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              aria-label="Budget amount"
            />
            <div className="bazaar-presets">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`chat-chip${amount === preset ? ' active' : ''}`}
                  onClick={() => setAmount(preset)}
                >
                  {formatPrice(preset)}
                </button>
              ))}
            </div>
          </div>

          <div className="bazaar-vibes">
            <span className="field-label">Focus (optional — leave empty for a mixed basket)</span>
            <div className="pay-options" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
              {Object.entries(categoryThemes).map(([cat, theme]) => (
                <button
                  key={cat}
                  type="button"
                  className={`pay-option${vibes.includes(cat) ? ' selected' : ''}`}
                  onClick={() => toggleVibe(cat)}
                >
                  <span
                    className="cat-chip-icon"
                    style={{ background: theme.bg, color: theme.color, width: 26, height: 26 }}
                  >
                    <theme.Icon />
                  </span>
                  {theme.label}
                </button>
              ))}
            </div>
          </div>

          <button type="button" className="btn-accent btn-lg" onClick={build}>
            <ZapIcon size={16} /> Build my basket
          </button>
        </div>

        {/* Results */}
        {basket && stats && (
          <div className="card-panel section bazaar-results" style={{ marginTop: 18 }}>
            <div className="section-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <h2 className="section-title">Your {formatPrice(amount)} basket</h2>
                <span className="basket-score" style={{ background: scoreStyle.bg, color: scoreStyle.ink }}>
                  Smart Score <b>{stats.grade}</b>
                </span>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn-outline btn-sm" onClick={reshuffle}>
                  <RotateIcon size={14} /> Reshuffle
                </button>
                {added ? (
                  <Link to="/cart" className="btn-brand btn-sm">
                    <CartIcon size={14} /> View cart
                  </Link>
                ) : (
                  <button type="button" className="btn-brand btn-sm" onClick={addAllToCart}>
                    <CartIcon size={14} /> Add all to cart
                  </button>
                )}
              </div>
            </div>

            {added && (
              <div className="alert-success">
                <CheckIcon size={15} />
                <span><b>Basket added!</b> All {basket.length} items are in your cart.</span>
              </div>
            )}

            {note && <div className="alert-info">{note}</div>}

            {/* Budget utilization meter */}
            <div className="budget-meter">
              <div className="budget-meter__track">
                <div
                  className="budget-meter__fill"
                  style={{ width: `${stats.usedPct}%` }}
                />
              </div>
              <div className="budget-meter__labels">
                <span>{formatPrice(stats.total)} used ({stats.usedPct}%)</span>
                <span>
                  saved {formatPrice(stats.saved)} ({stats.savedPct}% vs MRP)
                </span>
              </div>
            </div>

            {/* Items */}
            <div className="basket-grid">
              {basket.map((p, i) => (
                <div
                  key={`${p.id}-${i}`}
                  className="basket-item"
                  style={{ animationDelay: `${i * 0.07}s` }}
                >
                  <div onClick={() => {}} style={{ cursor: 'default', lineHeight: 0 }}>
                    <ProductMedia product={p} variant="thumb" />
                  </div>
                  <div className="basket-item__info">
                    <Link to={`/product/${p.id}`} className="basket-item__title">{p.title}</Link>
                    <span className="basket-item__meta">
                      {categoryThemes[p.category]?.label || p.category} · ⭐ {p.rating}
                    </span>
                    <span className="basket-item__price">
                      <b>{formatPrice(p.price)}</b>{' '}
                      <s>{formatPrice(p.originalPrice)}</s>{' '}
                      <span style={{ color: 'var(--success)', fontWeight: 700 }}>{p.discount}% off</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => swapItem(i)}
                  >
                    <RotateIcon size={12} /> Swap
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hint when nothing built yet */}
        {!basket && (
          <div className="card-panel empty-state" style={{ marginTop: 18 }}>
            <div className="empty-icon"><ZapIcon size={26} /></div>
            <h3>Pick a budget above and hit “Build my basket”</h3>
            <p>You'll get a hand-packed mix of top-value picks across categories.</p>
          </div>
        )}
      </div>
    </main>
  );
}

export default BudgetBazaar;
