import React, { useState } from 'react';
import {
  ShirtIcon,
  HeadphonesIcon,
  PhoneIcon,
  PotIcon,
  BallIcon,
  BoxIcon,
} from './Icons';
import { getProductEmoji } from './productImages';

/**
 * Visual theme per product category — used for image tiles
 * (product art on a tinted background) and category tiles.
 */
export const categoryThemes = {
  clothes: { Icon: ShirtIcon, bg: 'linear-gradient(135deg,#f5f7ff 0%,#e4e9fb 100%)', color: '#4f46e5', label: 'Fashion' },
  smartphone: { Icon: PhoneIcon, bg: 'linear-gradient(135deg,#faf7ff 0%,#efe9fc 100%)', color: '#7c3aed', label: 'Smartphones' },
  electronics: { Icon: HeadphonesIcon, bg: 'linear-gradient(135deg,#f3f8ff 0%,#e3eefb 100%)', color: '#2563eb', label: 'Electronics' },
  kitchen: { Icon: PotIcon, bg: 'linear-gradient(135deg,#fff8f1 0%,#ffeeda 100%)', color: '#ea580c', label: 'Home & Kitchen' },
  sports: { Icon: BallIcon, bg: 'linear-gradient(135deg,#f2fbf4 0%,#e0f5e6 100%)', color: '#16a34a', label: 'Sports' },
  other: { Icon: BoxIcon, bg: 'linear-gradient(135deg,#f8fafc 0%,#eef2f7 100%)', color: '#5b6b7f', label: 'More' },
};

/* Real product photos: drop files into public/products/ named by product id.
   The tile tries each candidate; if none exist it falls back to product art. */
const IMAGE_EXTENSIONS = ['.jpg', '.png'];

/**
 * Product image tile — real photo when available (public/products/<id>.jpg),
 * otherwise per-product art on a soft category-tinted gradient.
 * Variants: card | detail | thumb
 */
function ProductMedia({ product, variant = 'card' }) {
  const theme = categoryThemes[product?.category] || categoryThemes.other;
  const Icon = theme.Icon;
  const emoji = getProductEmoji(product);
  const [extIndex, setExtIndex] = useState(0);

  const imgSrc =
    product && extIndex < IMAGE_EXTENSIONS.length
      ? `${process.env.PUBLIC_URL || ''}/products/${product.id}${IMAGE_EXTENSIONS[extIndex]}`
      : null;

  return (
    <div
      className={`p-media p-media--${variant}`}
      style={{ background: theme.bg, color: theme.color }}
      role="img"
      aria-label={product ? `${product.title} image` : 'Product image'}
    >
      {imgSrc ? (
        <img
          className="p-media__img"
          src={imgSrc}
          alt={product ? product.title : 'Product'}
          loading={variant === 'card' ? 'lazy' : 'eager'}
          onError={() => setExtIndex((i) => i + 1)}
        />
      ) : emoji ? (
        <span className="p-media__emoji" aria-hidden="true">{emoji}</span>
      ) : (
        <Icon />
      )}
    </div>
  );
}

export default ProductMedia;
