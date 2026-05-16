import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import './Premium.css';

const Premium = () => {
  return (
    <div className="premium-page container fade-in">
      <div className="premium-header">
        <h1>Upgrade Your Experience</h1>
        <p>Unlock the ultimate anime watching experience with AnimeX Premium.</p>
      </div>

      <div className="pricing-cards">
        {/* Free Tier */}
        <div className="pricing-card">
          <h2>Free</h2>
          <div className="price">₹0<span>/month</span></div>
          <p className="plan-desc">For casual watchers.</p>
          <ul className="plan-features">
            <li><Check className="check-icon" /> Ad-supported streaming</li>
            <li><Check className="check-icon" /> 480p Video Quality</li>
            <li><Check className="check-icon" /> Limited Episode Access</li>
            <li className="disabled-feature">No Downloads</li>
            <li className="disabled-feature">No Priority Support</li>
          </ul>
          <Link to="/login" className="btn-secondary plan-btn">Current Plan</Link>
        </div>

        {/* Monthly Tier */}
        <div className="pricing-card popular">
          <div className="popular-badge">Most Popular</div>
          <h2>Monthly</h2>
          <div className="price">₹99<span>/month</span></div>
          <p className="plan-desc">Perfect for regular watchers.</p>
          <ul className="plan-features">
            <li><Check className="check-icon" /> <strong>Zero Ads</strong></li>
            <li><Check className="check-icon" /> <strong>1080p</strong> Video Quality</li>
            <li><Check className="check-icon" /> All Episodes Unlocked</li>
            <li><Check className="check-icon" /> Offline Downloads</li>
            <li className="disabled-feature">No Priority Support</li>
          </ul>
          <button className="btn-primary plan-btn" onClick={() => alert("Payment gateway integration pending.")}>Subscribe Now</button>
        </div>

        {/* Yearly Tier */}
        <div className="pricing-card premium-tier">
          <h2>Yearly</h2>
          <div className="price">₹799<span>/year</span></div>
          <p className="plan-desc">Best value for hardcore fans.</p>
          <ul className="plan-features">
            <li><Check className="check-icon" /> <strong>Zero Ads</strong></li>
            <li><Check className="check-icon" /> <strong>4K / 1080p</strong> Video Quality</li>
            <li><Check className="check-icon" /> All Episodes Unlocked</li>
            <li><Check className="check-icon" /> Offline Downloads</li>
            <li><Check className="check-icon" /> Early Access Episodes</li>
            <li><Check className="check-icon" /> Priority Support</li>
          </ul>
          <button className="btn-gold plan-btn" onClick={() => alert("Payment gateway integration pending.")}>Get Yearly Plan</button>
        </div>
      </div>
    </div>
  );
};

export default Premium;
