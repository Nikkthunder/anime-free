import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

const AdManager = () => {
  const { ads, setAds } = useData();
  const [formData, setFormData] = useState(ads);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setAds(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleToggle = (slot) => {
    setFormData({
      ...formData,
      [slot]: { ...formData[slot], active: !formData[slot].active }
    });
  };

  const handleChange = (slot, value) => {
    setFormData({
      ...formData,
      [slot]: { ...formData[slot], code: value }
    });
  };

  return (
    <div style={{maxWidth: '800px'}}>
      <h2>Ad Manager</h2>
      <p style={{color: 'var(--text-muted)', marginBottom: '2rem'}}>Paste your ad scripts (e.g. AdSense, Monetag) into the slots below to display them on the site.</p>

      {saved && <div className="error-message" style={{backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#10b981', borderColor: '#10b981'}}>Settings saved successfully!</div>}

      <form onSubmit={handleSubmit}>
        <div className="admin-card">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
            <h3>Top Banner (728x90)</h3>
            <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'}}>
              <input type="checkbox" checked={formData.topBanner.active} onChange={() => handleToggle('topBanner')} />
              Enable Ad
            </label>
          </div>
          <div className="form-group">
            <textarea 
              rows="4" 
              placeholder="<!-- Paste Ad Code Here -->"
              value={formData.topBanner.code}
              onChange={(e) => handleChange('topBanner', e.target.value)}
            ></textarea>
          </div>
        </div>

        <div className="admin-card">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
            <h3>Sidebar Ad (300x250)</h3>
            <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'}}>
              <input type="checkbox" checked={formData.sidebar.active} onChange={() => handleToggle('sidebar')} />
              Enable Ad
            </label>
          </div>
          <div className="form-group">
            <textarea 
              rows="4" 
              placeholder="<!-- Paste Ad Code Here -->"
              value={formData.sidebar.code}
              onChange={(e) => handleChange('sidebar', e.target.value)}
            ></textarea>
          </div>
        </div>

        <div className="admin-card">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
            <h3>Native Ad (Between content)</h3>
            <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'}}>
              <input type="checkbox" checked={formData.native.active} onChange={() => handleToggle('native')} />
              Enable Ad
            </label>
          </div>
          <div className="form-group">
            <textarea 
              rows="4" 
              placeholder="<!-- Paste Ad Code Here -->"
              value={formData.native.code}
              onChange={(e) => handleChange('native', e.target.value)}
            ></textarea>
          </div>
        </div>

        <div className="admin-card">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
            <h3>Footer Ad</h3>
            <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'}}>
              <input type="checkbox" checked={formData.footer.active} onChange={() => handleToggle('footer')} />
              Enable Ad
            </label>
          </div>
          <div className="form-group">
            <textarea 
              rows="4" 
              placeholder="<!-- Paste Ad Code Here -->"
              value={formData.footer.code}
              onChange={(e) => handleChange('footer', e.target.value)}
            ></textarea>
          </div>
        </div>

        <button type="submit" className="btn-primary">Save Ad Settings</button>
      </form>
    </div>
  );
};

export default AdManager;
