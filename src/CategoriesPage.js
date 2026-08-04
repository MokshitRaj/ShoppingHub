import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { products } from './products';
import ProductCard from './productcard';

function CategoriesPage() {
  const { name } = useParams();
  const navigate = useNavigate();
  const categories = ['smartphone', 'clothes', 'kitchen', 'sports', 'global', 'essential', 'other'];

// if no category selected, show all category buttons
  if (!name) {
    return (
      <div style={{ padding: '40px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
        <h2 style={{ marginBottom: '25px' }}>All Categories</h2>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => navigate(`/category/${cat}`)}
              style={{ padding: '12px 18px', border: 'none', borderRadius: '8px', cursor: 'pointer', backgroundColor: '#3c81c5', color: '#fff', textTransform: 'capitalize' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    );
  }
  const filtered = products.filter(p => p.category === name);
  return (
    <div style={{ padding: '30px 20px', backgroundColor: '#e1e3e6', minHeight: '100vh' }}>
      <h4 style={{ textTransform: 'capitalize', marginBottom: '20px' }}>
        {name} Products
      </h4>
      {filtered.length === 0 ? (
        <p style={{color: '#999'}}>No products found in this category.</p>
      ) : (
        <div style={{display: 'flex', gap: '20px', flexWrap: 'wrap'}}>
          {filtered.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
export default CategoriesPage;