import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

const Settings = () => {
  const { settings, setSettings, adminUser, setAdminUser } = useData();
  const [formData, setFormData] = useState(settings);
  const [adminData, setAdminData] = useState({ username: adminUser.username, password: adminUser.password });
  const [savedSettings, setSavedSettings] = useState(false);
  const [savedAdmin, setSavedAdmin] = useState(false);

  const handleSettingsSubmit = (e) => {
    e.preventDefault();
    setSettings(formData);
    setSavedSettings(true);
    setTimeout(() => setSavedSettings(false), 3000);
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    setAdminUser({ ...adminUser, username: adminData.username, password: adminData.password });
    setSavedAdmin(true);
    setTimeout(() => setSavedAdmin(false), 3000);
  };

  return (
    <div style={{maxWidth: '800px'}}>
      <h2>Site Settings</h2>

      <div className="admin-card" style={{marginTop: '2rem'}}>
        <h3>General Settings</h3>
        {savedSettings && <div className="error-message" style={{backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#10b981', borderColor: '#10b981'}}>Settings saved successfully!</div>}
        
        <form onSubmit={handleSettingsSubmit} className="admin-form-grid" style={{marginTop: '1.5rem'}}>
          <div className="form-group" style={{gridColumn: '1 / -1'}}>
            <label>Site Name</label>
            <input type="text" value={formData.siteName} onChange={e => setFormData({...formData, siteName: e.target.value})} required />
          </div>
          <div className="form-group" style={{gridColumn: '1 / -1'}}>
            <label>Site Logo URL</label>
            <input type="text" value={formData.siteLogo} onChange={e => setFormData({...formData, siteLogo: e.target.value})} />
          </div>
          <div className="form-group" style={{gridColumn: '1 / -1'}}>
            <label>Site Description (SEO)</label>
            <textarea rows="3" value={formData.siteDescription} onChange={e => setFormData({...formData, siteDescription: e.target.value})} required></textarea>
          </div>
          <div className="form-group">
            <label>Contact Email</label>
            <input type="email" value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Telegram Link</label>
            <input type="url" value={formData.telegramLink} onChange={e => setFormData({...formData, telegramLink: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Instagram Link</label>
            <input type="url" value={formData.instagramLink} onChange={e => setFormData({...formData, instagramLink: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Twitter/X Link</label>
            <input type="url" value={formData.twitterLink} onChange={e => setFormData({...formData, twitterLink: e.target.value})} />
          </div>
          <div className="form-group" style={{gridColumn: '1 / -1', display: 'flex', alignItems: 'center'}}>
            <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: '#f59e0b', fontWeight: 'bold'}}>
              <input type="checkbox" checked={formData.maintenanceMode} onChange={e => setFormData({...formData, maintenanceMode: e.target.checked})} style={{width: 'auto'}} />
              Enable Maintenance Mode
            </label>
          </div>
          <div style={{gridColumn: '1 / -1'}}>
            <button type="submit" className="btn-primary">Save Settings</button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h3>Admin Credentials</h3>
        <p style={{color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem'}}>Change your admin login details here.</p>
        
        {savedAdmin && <div className="error-message" style={{backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#10b981', borderColor: '#10b981'}}>Admin credentials updated!</div>}

        <form onSubmit={handleAdminSubmit} className="admin-form-grid">
          <div className="form-group">
            <label>Admin Username</label>
            <input type="text" value={adminData.username} onChange={e => setAdminData({...adminData, username: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Admin Password</label>
            <input type="text" value={adminData.password} onChange={e => setAdminData({...adminData, password: e.target.value})} required />
          </div>
          <div style={{gridColumn: '1 / -1'}}>
            <button type="submit" className="btn-danger" style={{borderColor: '#ef4444', color: '#ef4444'}}>Update Credentials</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
