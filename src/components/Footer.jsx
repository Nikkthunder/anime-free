import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './Footer.css';

const Footer = () => {
  const { settings } = useData();

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-brand">
          <h2 className="footer-logo">{settings.siteName}</h2>
          <p className="footer-desc">{settings.siteDescription}</p>
        </div>
        
        <div className="footer-links">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/browse">Browse</Link></li>
            <li><Link to="/genre/action">Genres</Link></li>
            <li><Link to="/premium">Premium</Link></li>
          </ul>
        </div>

        <div className="footer-links">
          <h3>Information</h3>
          <ul>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="#">Privacy Policy</Link></li>
            <li><Link to="#">DMCA</Link></li>
          </ul>
        </div>

        <div className="footer-social">
          <h3>Follow Us</h3>
          <div className="social-icons">
            {settings.telegramLink && <a href={settings.telegramLink} target="_blank" rel="noopener noreferrer">Telegram</a>}
            {settings.instagramLink && <a href={settings.instagramLink} target="_blank" rel="noopener noreferrer">Instagram</a>}
            {settings.twitterLink && <a href={settings.twitterLink} target="_blank" rel="noopener noreferrer">Twitter/X</a>}
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2025 {settings.siteName}. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
