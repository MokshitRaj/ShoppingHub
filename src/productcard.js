import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProductMedia from './ProductMedia';
import { StarIcon } from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function ProductCard({ product }) {
  const navigate = useNavigate();

  return (
    <article
      className="p-card"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="p-card__media-wrap">
        <ProductMedia product={product} variant="card" />
        <span className="p-card__badge">{product.discount}% OFF</span>
        {product.rating != null && (
          <span className="rating-pill">
            {product.rating} <StarIcon size={10} />
          </span>
        )}
      </div>
      <div className="p-card__body">
        <span className="p-card__brand">{product.brand}</span>
        <h3 className="p-card__title" title={product.title}>{product.title}</h3>
        <div className="p-card__price-row">
          <span className="p-card__price">{formatPrice(product.price)}</span>
          <span className="p-card__mrp">{formatPrice(product.originalPrice)}</span>
        </div>
        <p className="p-card__meta">Free delivery</p>
      </div>
    </article>
  );
}

export default ProductCard;
