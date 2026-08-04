import React from 'react';

const linkStyle = { 
  textDecoration: 'none',
  color: '#555',
  fontSize: '14px'
};
function Footer() {
  return ( 
    <footer style={{ backgroundColor: ' #fcfbfb', padding: '30px 40px', borderTop: '1px solid #000' }}>
      <div style={{ display: 'flex', gap: '60px', flexWrap: 'wrap' , justifyContent: 'center' }}>
        <div>
          <h4 style={{ fontWeight: 'bold', marginBottom: '12px' }}>ShoppingHUB Central</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '2' }}>
            <li><a href="#" style={linkStyle}>Easy Returns & Replacement</a></li>
            <li><a href="#" style={linkStyle}>Sign In/Register</a></li>
            <li><a href="#" style={linkStyle}>Our Policies</a></li>
            <li><a href="#" style={linkStyle}>Our Payment Options</a></li>
          </ul>
        </div>
        <div>
          <h4 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Merchant Central</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '2' }}>
            <li><a href="#" style={linkStyle}>Merchant Panel</a></li>
            <li><a href="#" style={linkStyle}>How To Sell</a></li>
            <li><a href="#" style={linkStyle}>Commission Structure</a></li>
            <li><a href="#" style={linkStyle}>Fullfillment Policy</a></li>
          </ul>
        </div>
        <div>
          <h4 style={{ fontWeight: 'bold', marginBottom: '12px', color: '#e01d16' }}>About Us</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '2' }}>
            <li><a href="#" style={linkStyle}>History</a></li>
            <li><a href="#" style={linkStyle}>In the News</a></li>
            <li><a href="#" style={linkStyle}>Awards</a></li>
            <li><a href="#" style={linkStyle}>Careers</a></li>
          </ul>
        </div>
        <div>
          <h4 style={{ fontWeight: 'bold', marginBottom: '12px', color: '#e01d16' }}>Contact Us</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '2' }}>
            <li><a href="#" style={linkStyle}>Merchant Support</a></li>
            <li><a href="#" style={linkStyle}>Bulk Orders</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
export default Footer;
