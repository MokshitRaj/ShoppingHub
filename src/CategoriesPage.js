import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ProductCard from './productcard';
import { categoryThemes } from './ProductMedia';
import { useCatalog } from './CatalogContext';
import { ArrowRightIcon } from './Icons';

const categories = ['smartphone', 'electronics', 'clothes', 'kitchen', 'sports', 'other'];

function CategoriesPage() {
  const { name } = useParams();
  const navigate = useNavigate();
  const { products } = useCatalog();

  /* ---- All categories overview ---- */
  if (!name) {
    return (
      <main className="page">
        <div className="container-page" style={{ maxWidth: 1100 }}>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">All Categories</span>
          </nav>

          <h1 className="page-title">Shop by Category</h1>
          <p className="page-subtitle">Everything you need, neatly organised</p>

          <div className="cat-cards" style={{ marginTop: 22 }}>
            {categories.map((cat) => {
              const theme = categoryThemes[cat] || categoryThemes.other;
              const Icon = theme.Icon;
              const count = products.filter((p) => p.category === cat).length;
              return (
                <div
                  key={cat}
                  className="card-panel cat-card"
                  onClick={() => navigate(`/category/${cat}`)}
                >
                  <div className="cat-card-icon" style={{ background: theme.bg, color: theme.color }}>
                    <Icon />
                  </div>
                  <b>{theme.label}</b>
                  <span>{count} product{count === 1 ? '' : 's'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    );
  }

  /* ---- Single category ---- */
  const filtered = products.filter((p) => p.category === name);
  const theme = categoryThemes[name];

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 1240 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <Link to="/categories">Categories</Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">{theme ? theme.label : name}</span>
        </nav>

        <h1 className="page-title">{theme ? theme.label : name}</h1>
        <p className="page-subtitle">
          {filtered.length} product{filtered.length === 1 ? '' : 's'} in this category
        </p>

        {filtered.length === 0 ? (
          <div className="card-panel empty-state" style={{ marginTop: 20 }}>
            <h3>No products found in this category yet</h3>
            <p>New arrivals are added regularly — check back soon.</p>
            <Link to="/categories" className="btn-brand">
              Explore All Categories <ArrowRightIcon size={15} />
            </Link>
          </div>
        ) : (
          <div className="product-grid" style={{ marginTop: 20 }}>
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default CategoriesPage;
