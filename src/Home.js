import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ProductCard from './productcard';
import BannerCarousel from './BannerCarousel';
import VerticalTicker from './VerticalTicker';
import { products } from './products';
import { ArrowRightIcon, TruckIcon, RotateIcon, LockIcon, HeadphonesIcon } from './Icons';

function SectionHead({ title, sub, linkTo }) {
  return (
    <div className="section-head">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
      {linkTo && (
        <Link className="section-link" to={linkTo}>
          View all <ArrowRightIcon size={15} />
        </Link>
      )}
    </div>
  );
}

const trustItems = [
  { Icon: TruckIcon, title: 'Free & Fast Delivery', sub: 'On all orders over ₹499' },
  { Icon: LockIcon, title: '100% Secure Payments', sub: 'Cards, UPI & net banking' },
  { Icon: RotateIcon, title: 'Easy 7-Day Returns', sub: 'No-questions-asked policy' },
  { Icon: HeadphonesIcon, title: '24×7 Customer Support', sub: 'We are always here to help' },
];

function Home() {
  const location = useLocation();

  // Shuffle suggestions once per visit (stable, no jumping layout)
  const [suggested] = useState(() =>
    [...products].sort(() => Math.random() - 0.5).slice(0, 6)
  );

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

  const dealProducts = useMemo(
    () => [...products].sort((a, b) => b.discount - a.discount).slice(0, 8),
    []
  );
  const clothingProducts = useMemo(
    () => products.filter((p) => p.category === 'clothes').slice(0, 8),
    []
  );
  const electronicsProducts = useMemo(
    () => products.filter((p) => p.category === 'electronics').slice(0, 8),
    []
  );
  const smartphoneProducts = useMemo(
    () => products.filter((p) => p.category === 'smartphone').slice(0, 8),
    []
  );
  const festivalProducts = useMemo(
    () => [...products].sort((a, b) => b.rating - a.rating).slice(0, 8),
    []
  );
  const saleProducts = useMemo(
    () => products.filter((p) => (p.category === 'kitchen' || p.category === 'sports')).slice(0, 8),
    []
  );

  const sections = [
    { id: 'deals', title: 'Deal of the Day', sub: 'Biggest discounts, refreshed daily', data: dealProducts, linkTo: '/categories' },
    { id: 'fashion', title: "Men's Fashion", sub: 'Wardrobe staples from top brands', data: clothingProducts, linkTo: '/category/clothes' },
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

        {/* Trust strip */}
        <div className="trust-strip">
          {trustItems.map(({ Icon, title, sub }) => (
            <div className="trust-item" key={title}>
              <div className="trust-icon"><Icon size={22} /></div>
              <div>
                <b>{title}</b>
                <span>{sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Product sections */}
        {sections.map((s, i) => (
          <section
            key={s.title}
            id={s.id}
            className="card-panel section"
            style={{ marginTop: 18, scrollMarginTop: 90, ...(i === 0 ? { marginTop: 24 } : {}) }}
          >
            <SectionHead title={s.title} sub={s.sub} linkTo={s.linkTo} />
            <div className="product-grid">
              {s.data.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        ))}

        {/* Suggestions */}
        <section className="card-panel section" style={{ marginTop: 18 }}>
          <SectionHead title="Suggestions For You" sub="Handpicked based on what shoppers love" />
          <div className="product-grid">
            {suggested.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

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
