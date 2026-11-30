import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products } from './products';
import ProductCard from './productcard';

const categories = ['all', 'clothes', 'electronics', 'smartphone', 'kitchen', 'sports', 'other'];

const priceOptions = [
  { label: 'All Prices', value: 'all' },
  { label: 'Under ₹500', value: 'under500' },
  { label: '₹500 – ₹2,000', value: '500to2000' },
  { label: '₹2,000 – ₹10,000', value: '2000to10000' },
  { label: 'Above ₹10,000', value: 'above10000' },
];

function SearchPage() {
  const { query } = useParams();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPrice, setSelectedPrice] = useState('all');

  const suggested = useMemo(
    () => [...products].sort(() => Math.random() - 0.5).slice(0, 6),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  let results = products.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.brand.toLowerCase().includes(query.toLowerCase())
  );

  if (selectedCategory !== 'all') {
    results = results.filter((p) => p.category === selectedCategory);
  }

  if (selectedPrice === 'under500') {
    results = results.filter((p) => p.price < 500);
  } else if (selectedPrice === '500to2000') {
    results = results.filter((p) => p.price >= 500 && p.price <= 2000);
  } else if (selectedPrice === '2000to10000') {
    results = results.filter((p) => p.price >= 2000 && p.price <= 10000);
  } else if (selectedPrice === 'above10000') {
    results = results.filter((p) => p.price > 10000);
  }

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 1240 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">Search</span>
        </nav>

        <h1 className="page-title">
          Results for <span style={{ color: 'var(--primary)' }}>“{decodeURIComponent(query)}”</span>
        </h1>
        <p className="page-subtitle">
          {results.length} product{results.length === 1 ? '' : 's'} found
        </p>

        <div className="search-layout" style={{ marginTop: 18 }}>
          {/* Filters */}
          <div className="filters">
            <div className="card-panel filter-group">
              <h4>Category</h4>
              {categories.map((cat) => (
                <div
                  key={cat}
                  className={`filter-item${selectedCategory === cat ? ' selected' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <span className="filter-dot" />
                  {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </div>
              ))}
            </div>

            <div className="card-panel filter-group">
              <h4>Price Range</h4>
              {priceOptions.map((option) => (
                <div
                  key={option.value}
                  className={`filter-item${selectedPrice === option.value ? ' selected' : ''}`}
                  onClick={() => setSelectedPrice(option.value)}
                >
                  <span className="filter-dot" />
                  {option.label}
                </div>
              ))}
            </div>
          </div>

          {/* Results */}
          <div>
            {results.length === 0 ? (
              <div className="card-panel empty-state">
                <h3>No products found for “{decodeURIComponent(query)}”</h3>
                <p>Try a different search term or adjust the filters.</p>
                <Link to="/" className="btn-brand">Continue Shopping</Link>
              </div>
            ) : (
              <div className="product-grid">
                {results.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}

            {/* Suggestions */}
            <div className="card-panel section" style={{ marginTop: 20 }}>
              <div className="section-head" style={{ marginBottom: 14 }}>
                <h2 className="section-title">You May Also Like</h2>
              </div>
              <div className="product-grid">
                {suggested.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default SearchPage;
