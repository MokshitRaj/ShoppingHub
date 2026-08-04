import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { products } from './products';
import ProductCard from './productcard';

function SearchPage() {
  const { query } = useParams();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [suggested, setSuggested] = useState(
    [...products].sort(() => Math.random() - 0.5).slice(0, 6)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setSuggested([...products].sort(() => Math.random() - 0.5).slice(0, 6));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  let results = products.filter(p =>
    p.title.toLowerCase().includes(query.toLowerCase()) ||
    p.brand.toLowerCase().includes(query.toLowerCase())
  );

  if (selectedCategory !== 'all') {
    results = results.filter(p => p.category === selectedCategory);
  }

  if (selectedPrice === 'under500') {
    results = results.filter(p => p.price < 500);
  } else if (selectedPrice === '500 to 2000') {
    results = results.filter(p => p.price >= 500 && p.price <= 2000);
  } else if (selectedPrice === '2000 to 10000') {
    results = results.filter(p => p.price >= 2000 && p.price <= 10000);
  } else if (selectedPrice === 'above10000') {
    results = results.filter(p => p.price > 10000);
  }

  const categories = ['all', 'clothes', 'electronics', 'smartphone', 'kitchen', 'sports', 'other'];

  return (
    <main style={{ flex: 1, backgroundColor: '#f0f4f8', padding: '20px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

        {/* Header */}
        <h5 style={{ marginBottom: '16px' }}>
          Search results for: <span style={{ color: '#3c81c5' }}>"{query}"</span>
          <span style={{ color: '#999', fontSize: '13px', marginLeft: '10px' }}>({results.length} products found)</span>
        </h5>

        <div style={{ display: 'flex', gap: '20px' }}>

          {/* Left — Filters */}
          <div style={{ width: '200px', flexShrink: 0 }}>
            <div style={{ backgroundColor: '#fff', borderRadius: '10px', padding: '16px', marginBottom: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
              <h6 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Category</h6>
              {categories.map(cat => (
                <div
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{  
                    padding: '8px 10px',
                    marginBottom: '4px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    textTransform: 'capitalize',
                    backgroundColor: selectedCategory === cat ? '#3c81c5' : '#f5f5f5',
                    color: selectedCategory === cat ? '#fff' : '#333',
                  }}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: '#fff', borderRadius: '10px', padding: '16px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
              <h6 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Price Range</h6>
              {[
                { label: 'All Prices', value: 'all' },
                { label: 'Under ₹500', value: 'under500' },
                { label: '₹500 - ₹2,000', value: '500to2000' },
                { label: '₹2,000 - ₹10,000', value: '2000to10000' },
                { label: 'Above ₹10,000', value: 'above10000' },
              ].map(option => (
                <div
                  key={option.value}
                  onClick={() => setSelectedPrice(option.value)}
                  style={{
                    padding: '8px 10px',
                    marginBottom: '4px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    backgroundColor: selectedPrice === option.value ? '#3c81c5' : '#f5f5f5',
                    color: selectedPrice === option.value ? '#fff' : '#333',
                  }}
                >
                  {option.label}
                </div>
              ))}
            </div>
          </div>

          {/* Right — Results */}
          <div style={{ flex: 1 }}>
            {results.length === 0 ? (
              <div style={{ backgroundColor: '#fff', borderRadius: '10px', padding: '40px', textAlign: 'center' }}>
                <p style={{ color: '#999', fontSize: '16px' }}>No products found for "{query}"</p>
                <p style={{ color: '#bbb', fontSize: '13px' }}>Try different filters or search term</p>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                {results.map(p => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}

            {/* Random Suggestions */}
            <div style={{ backgroundColor: '#fff', borderRadius: '10px', padding: '16px', marginTop: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
              <h6 style={{ fontWeight: 'bold', marginBottom: '12px' }}>You May Also Like</h6>
              <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                {suggested.map(p => (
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