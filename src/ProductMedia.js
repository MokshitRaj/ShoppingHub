import React from 'react';
import {
  ShirtIcon,
  HeadphonesIcon,
  PhoneIcon,
  PotIcon,
  BallIcon,
  BoxIcon,
} from './Icons';

/**
 * Visual theme per product category — used for image placeholders
 * (no product photography available) and category tiles.
 */
export const categoryThemes = {
  clothes: { Icon: ShirtIcon, bg: 'linear-gradient(135deg,#f5f7ff 0%,#e4e9fb 100%)', color: '#4f46e5', label: 'Fashion' },
  smartphone: { Icon: PhoneIcon, bg: 'linear-gradient(135deg,#faf7ff 0%,#efe9fc 100%)', color: '#7c3aed', label: 'Smartphones' },
  electronics: { Icon: HeadphonesIcon, bg: 'linear-gradient(135deg,#f3f8ff 0%,#e3eefb 100%)', color: '#2563eb', label: 'Electronics' },
  kitchen: { Icon: PotIcon, bg: 'linear-gradient(135deg,#fff8f1 0%,#ffeeda 100%)', color: '#ea580c', label: 'Home & Kitchen' },
  sports: { Icon: BallIcon, bg: 'linear-gradient(135deg,#f2fbf4 0%,#e0f5e6 100%)', color: '#16a34a', label: 'Sports' },
  other: { Icon: BoxIcon, bg: 'linear-gradient(135deg,#f8fafc 0%,#eef2f7 100%)', color: '#5b6b7f', label: 'More' },
};

/**
 * Tasteful placeholder for product imagery: a soft gradient tile with a
 * category line icon. Variants: card | detail | thumb
 */
function ProductMedia({ product, variant = 'card' }) {
  const theme = categoryThemes[product?.category] || categoryThemes.other;
  const Icon = theme.Icon;
  return (
    <div
      className={`p-media p-media--${variant}`}
      style={{ background: theme.bg, color: theme.color }}
      role="img"
      aria-label={product ? `${product.title} illustration` : 'Product illustration'}
    >
      <Icon />
    </div>
  );
}

export default ProductMedia;
