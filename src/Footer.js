import React from 'react';
import { Link } from 'react-router-dom';
import { FacebookIcon, InstagramIcon, TwitterIcon, YoutubeIcon, BagLogoIcon } from './Icons';

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'Smartphones', to: '/category/smartphone' },
      { label: 'Fashion', to: '/category/clothes' },
      { label: 'Electronics', to: '/category/electronics' },
      { label: 'Home & Kitchen', to: '/category/kitchen' },
      { label: 'Sports', to: '/category/sports' },
      { label: 'Budget Bazaar', to: '/budget' },
      { label: 'All Categories', to: '/categories' },
    ],
  },
  {
    title: 'Orders & Returns',
    links: [
      { label: 'Order Status', to: '/order-status' },
      { label: 'Return a Product', to: '/returns/123' },
      { label: 'Shopping Cart', to: '/cart' },
      { label: 'Sign In / Register', to: '/signin' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '#' },
      { label: 'Careers', to: '#' },
      { label: 'Press', to: '#' },
      { label: 'Policies', to: '#' },
    ],
  },
  {
    title: 'For Merchants',
    links: [
      { label: 'Sell on ShoppingHub', to: '#' },
      { label: 'Merchant Panel', to: '#' },
      { label: 'Commission Structure', to: '#' },
      { label: 'Fulfillment Policy', to: '#' },
    ],
  },
];

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <div className="footer-logo">
            <span className="logo-mark"><BagLogoIcon size={22} /></span>
            Shopping<span style={{ color: 'var(--accent)' }}>Hub</span>
          </div>
          <p className="footer-blurb">
            Your one-stop marketplace for electronics, fashion, home essentials
            and more — with fast delivery, secure payments and easy returns.
          </p>
          <div className="social-row">
            <button type="button" aria-label="Facebook"><FacebookIcon size={17} /></button>
            <button type="button" aria-label="Instagram"><InstagramIcon size={17} /></button>
            <button type="button" aria-label="X (Twitter)"><TwitterIcon size={15} /></button>
            <button type="button" aria-label="YouTube"><YoutubeIcon size={17} /></button>
          </div>
          <div style={{ marginTop: 24 }}>
            <h5>Stay in the loop</h5>
            <p style={{ fontSize: 12.5, color: '#93a2b5', lineHeight: 1.6 }}>
              Deals, new drops and early access — straight to your inbox.
            </p>
            <form
              className="news-box"
              onSubmit={(e) => e.preventDefault()}
            >
              <input type="email" placeholder="Enter your email" aria-label="Email address" />
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h5>{col.title}</h5>
            <div className="footer-links">
              {col.links.map((link) =>
                link.to === '#' ? (
                  <button key={link.label} type="button" className="footer-link-btn">
                    {link.label}
                  </button>
                ) : (
                  <Link key={link.label} to={link.to}>{link.label}</Link>
                )
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <span>© 2026 ShoppingHub. All rights reserved.</span>
          <div className="pay-row">
            <span className="pay-pill">VISA</span>
            <span className="pay-pill">MASTERCARD</span>
            <span className="pay-pill">RUPAY</span>
            <span className="pay-pill">UPI</span>
            <span className="pay-pill">NET BANKING</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
