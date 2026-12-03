import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProductMedia from './ProductMedia';
import { useWishlist } from './WishlistContext';
import { useToast } from './ToastContext';
import { useCart } from './CartContext';
import { StarIcon, HeartIcon, CartIcon } from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { inWishlist, toggleWishlist } = useWishlist();
  const { toast } = useToast();
  const { addToCart } = useCart();

  const wished = inWishlist(product.id);

  const handleHeart = (e) => {
    e.stopPropagation();
    toggleWishlist(product);
    toast(wished ? `Removed from wishlist` : `Saved to wishlist 💛`, { icon: 'heart' });
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    addToCart(product);
    toast(`${product.title} added to cart`, { icon: 'cart' });
  };

  return (
    <article
      className="p-card"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="p-card__media-wrap">
        <ProductMedia product={product} variant="card" />
        <span className="p-card__badge">{product.discount}% OFF</span>

        {/* Wishlist heart */}
        <button
          type="button"
          className={`p-card__heart${wished ? ' active' : ''}`}
          onClick={handleHeart}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <HeartIcon filled={wished} size={14} />
        </button>

        {/* Quick add-to-cart on hover */}
        <button
          type="button"
          className="p-card__quick-add"
          onClick={handleAdd}
          aria-label={`Add ${product.title} to cart`}
        >
          <CartIcon size={14} /> Add
        </button>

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
