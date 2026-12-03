import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ProductCard from './productcard';
import BannerCarousel from './BannerCarousel';
import VerticalTicker from './VerticalTicker';
import { useCatalog } from './CatalogContext';
import { categoryThemes } from './ProductMedia';
import { Reveal } from './reveal';
import {
  ArrowRightIcon,
  TruckIcon,
  RotateIcon,
  LockIcon,
  HeadphonesIcon,
  ClockIcon,
  TagIcon,
  CheckIcon,
  ZapIcon,
  StarIcon,
} from './Icons';

const quickCats = ['smartphone', 'electronics', 'clothes', 'kitchen', 'sports', 'other'];

const trustItems = [
  { Icon: TruckIcon, tint: { background: '#fff1e0', color: '#d97706' }, title: 'Free & Fast Delivery', sub: 'On all orders over ₹499' },
  { Icon: LockIcon, tint: { background: '#e8f7ee', color: '#15803d' }, title: '100% Secure Payments', sub: 'Cards, UPI & net banking' },
  { Icon: RotateIcon, tint: { background: '#eaf2fb', color: '#1d4ed8' }, title: 'Easy 7-Day Returns', sub: 'No-questions-asked policy' },
  { Icon: HeadphonesIcon, tint: { background: '#f3effe', color: '#6d28d9' }, title: '24×7 Customer Support', sub: 'We are always here to help' },
];

const stats = [
  { value: 50000, suffix: '+', label: 'Happy Customers' },
  { value: 102, suffix: '', label: 'Curated Products' },
  { value: 46, suffix: '', label: 'Avg. Rating (×0.1⭐)', divideBy: 10, display: '4.6★' },
  { value: 2400, suffix: '+', label: 'Orders Delivered' },
];

const testimonials = [
  { name: 'Priya Sharma', role: 'Mumbai', text: 'The Hub AI assistant found me a phone within my budget in seconds — I didn\'t even need to browse. Genius!', tint: '#e91e63' },
  { name: 'Rajesh Kumar', role: 'Bengaluru', text: 'Budget Bazaar packed a full gift basket for my mom in one click. The swap feature is brilliant — I swapped two items and hit checkout.', tint: '#2563eb' },
  { name: 'Ananya Reddy', role: 'Hyderabad', text: 'The UPI payment demo is so real, my colleagues thought I was actually shopping. The PIN approval screen is next level.', tint: '#16a34a' },
  { name: 'Vikram Singh', role: 'Delhi', text: 'Fast checkout, clean design, real order tracking. This doesn\'t feel like a demo store at all — it feels like the real thing.', tint: '#d97706' },
];

function useCountUp(target, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function StatItem({ value, suffix, label, display }) {
  const count = useCountUp(value);
  return (
    <div className="stat-hero">
      <b>{display || `${count.toLocaleString('en-IN')}${suffix}`}</b>
      <span>{label}</span>
    </div>
  );
}

function SectionHead({ title, sub, linkTo, right }) {
  return (
    <div className="section-head">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
      {right ||
        (linkTo && (
          <Link className="section-link" to={linkTo}>
            View all <ArrowRightIcon size={15} />
          </Link>
        ))}
    </div>
  );
}

function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const { products } = useCatalog();
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [countdown, setCountdown] = useState('00:00:00');
  const [promoCopied, setPromoCopied] = useState(false);

  // Suggestions reshuffle when the catalog loads or the user refreshes
  const suggested = useMemo(
    () => [...products].sort(() => Math.random() - 0.5).slice(0, 8),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, shuffleSeed] // shuffleSeed intentionally re-randomizes
  );

  // Recently viewed from localStorage
  const recentlyViewed = useMemo(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('sh_recent')) || [];
      return ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
    } catch {
      return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  // Scroll to section anchors (e.g. /#deals from the Offers menu)
  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        const t = setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
        return () => clearTimeout(t);
      }
    }
  }, [location]);

  // Live countdown to midnight — "deal ends" timer
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end - now);
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setCountdown(`${h}:${m}:${s}`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const copyPromo = async () => {
    try {
      await navigator.clipboard.writeText('HUB100');
    } catch {
      /* clipboard unavailable — still show feedback */
    }
    setPromoCopied(true);
    setTimeout(() => setPromoCopied(false), 1600);
  };

  const dealProducts = useMemo(
    () => [...products].sort((a, b) => b.discount - a.discount).slice(0, 10),
    [products]
  );
  const clothingProducts = useMemo(
    () => products.filter((p) => p.category === 'clothes').slice(0, 10),
    [products]
  );
  const electronicsProducts = useMemo(
    () => products.filter((p) => p.category === 'electronics').slice(0, 10),
    [products]
  );
  const smartphoneProducts = useMemo(
    () => products.filter((p) => p.category === 'smartphone').slice(0, 10),
    [products]
  );
  const festivalProducts = useMemo(
    () => [...products].sort((a, b) => b.rating - a.rating).slice(0, 10),
    [products]
  );
  const saleProducts = useMemo(
    () =>
      products.filter((p) => p.category === 'kitchen' || p.category === 'sports').slice(0, 10),
    [products]
  );

  const sections = [
    { id: 'fashion', title: "Men's & Women's Fashion", sub: 'Wardrobe staples from top brands', data: clothingProducts, linkTo: '/category/clothes' },
    { id: null, title: 'Electronics', sub: 'Gadgets and accessories you will love', data: electronicsProducts, linkTo: '/category/electronics' },
    { id: null, title: 'Smartphones', sub: 'Latest launches, unbeatable prices', data: smartphoneProducts, linkTo: '/category/smartphone' },
    { id: 'offers', title: 'Festival Offers', sub: 'Customer favourites, top-rated picks', data: festivalProducts, linkTo: '/categories' },
    { id: 'sale', title: 'Home, Kitchen & Sports Sale', sub: 'Up to 60% off on everyday essentials', data: saleProducts, linkTo: '/category/kitchen' },
  ];

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 1240 }}>
        {/* Hero: promo ticker + banner carousel */}
        <div className="hero-row">
          <VerticalTicker />
          <div className="hero-carousel">
            <BannerCarousel />
          </div>
        </div>

        {/* Category quick-nav */}
        <div className="card-panel cat-quick">
          <div className="cat-strip">
            {quickCats.map((cat) => {
              const theme = categoryThemes[cat] || categoryThemes.other;
              const Icon = theme.Icon;
              return (
                <button
                  key={cat}
                  type="button"
                  className="cat-chip"
                  onClick={() => navigate(`/category/${cat}`)}
                >
                  <span className="cat-chip-icon" style={{ background: theme.bg, color: theme.color }}>
                    <Icon />
                  </span>
                  {theme.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stats hero strip */}
        <Reveal className="stats-hero">
          {stats.map((s) => (
            <StatItem key={s.label} {...s} />
          ))}
        </Reveal>

        {/* Budget Bazaar — signature feature */}
        <div className="bazaar-hero">
          <div className="bazaar-hero__text">
            <h3>🧺 Budget Bazaar</h3>
            <p>
              Got ₹2,000? Our smart basket packs the best-value mix across
              categories — don't like an item? Swap it. One click adds everything
              to your cart.
            </p>
          </div>
          <Link to="/budget" className="btn-accent btn-lg">
            <ZapIcon size={16} /> Try Budget Bazaar <ArrowRightIcon size={15} />
          </Link>
        </div>

        {/* Trust strip */}
        <div className="trust-strip">
          {trustItems.map(({ Icon, tint, title, sub }) => (
            <div className="trust-item" key={title}>
              <div className="trust-icon" style={tint}><Icon size={22} /></div>
              <div>
                <b>{title}</b>
                <span>{sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Deal of the Day — live countdown + promo code */}
        <section id="deals" className="card-panel section" style={{ marginTop: 24, scrollMarginTop: 90, background: '#fffdf4' }}>
          <div className="section-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <h2 className="section-title">Deal of the Day</h2>
              <button
                type="button"
                className={`promo-chip${promoCopied ? ' copied' : ''}`}
                onClick={copyPromo}
                title="Click to copy coupon code"
              >
                {promoCopied ? <CheckIcon size={13} /> : <TagIcon size={13} />}
                {promoCopied ? 'Code copied!' : 'HUB100 · Flat ₹100 off'}
              </button>
            </div>
            <span className="countdown-chip" aria-live="polite">
              <ClockIcon size={13} /> Ends in <b>{countdown}</b>
            </span>
          </div>
          <div className="product-grid">
            {dealProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        {/* Remaining sections with scroll reveal */}
        {sections.map((s) => (
          <Reveal key={s.title} style={{ marginTop: 18 }}>
            <section id={s.id} style={{ scrollMarginTop: 90 }}>
              <div className="card-panel section">
                <SectionHead title={s.title} sub={s.sub} linkTo={s.linkTo} />
                <div className="product-grid">
                  {s.data.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </div>
            </section>
          </Reveal>
        ))}

        {/* Testimonials */}
        <Reveal style={{ marginTop: 18 }}>
          <div className="card-panel section">
            <SectionHead title="What Our Customers Say" sub="Real reviews from real shoppers" />
            <div className="testimonial-grid">
              {testimonials.map((t) => (
                <div key={t.name} className="testimonial-card">
                  <div className="testimonial-stars">
                    {[1, 2, 3, 4, 5].map((i) => <StarIcon key={i} size={13} />)}
                  </div>
                  <p className="testimonial-text">"{t.text}"</p>
                  <div className="testimonial-author">
                    <span className="testimonial-avatar" style={{ background: t.tint }}>
                      {t.name.charAt(0)}
                    </span>
                    <div>
                      <b>{t.name}</b>
                      <span>{t.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Recently viewed */}
        {recentlyViewed.length > 0 && (
          <Reveal style={{ marginTop: 18 }}>
            <div className="card-panel section">
              <SectionHead title="Recently Viewed" sub="Pick up where you left off" />
              <div className="product-grid">
                {recentlyViewed.slice(0, 6).map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          </Reveal>
        )}

        {/* Suggestions */}
        <Reveal style={{ marginTop: 18 }}>
          <section className="card-panel section">
            <SectionHead
              title="Suggestions For You"
              sub="Handpicked based on what shoppers love"
              right={
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() => setShuffleSeed((s) => s + 1)}
                >
                  <RotateIcon size={14} /> Refresh picks
                </button>
              }
            />
            <div className="product-grid">
              {suggested.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        </Reveal>

        {/* View all */}
        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Link to="/categories" className="btn-outline btn-lg">
            Browse All Categories <ArrowRightIcon size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default Home;
