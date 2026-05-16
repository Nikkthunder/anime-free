import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

const UserManager = () => {
  const { users, setUsers } = useData();
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  let filteredUsers = users;

  if (filter !== 'All') {
    if (filter === 'Premium') filteredUsers = filteredUsers.filter(u => u.plan === 'Premium');
    if (filter === 'Free') filteredUsers = filteredUsers.filter(u => u.plan === 'Free');
    if (filter === 'Banned') filteredUsers = filteredUsers.filter(u => u.status === 'Banned');
  }

  if (searchTerm) {
    filteredUsers = filteredUsers.filter(u => 
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  const handleUpgrade = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, plan: 'Premium' } : u));
  };

  const handleDowngrade = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, plan: 'Free' } : u));
  };

  const handleToggleBan = (id, currentStatus) => {
    const newStatus = currentStatus === 'Banned' ? 'Active' : 'Banned';
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this user permanently?")) {
      setUsers(prev => prev.filter(u => u.id !== id));
    }
  };

  return (
    <div>
      <div className="admin-controls">
        <h2>User Manager</h2>
        <button className="btn-primary btn-small" onClick={() => alert("Exported to CSV")}>Export CSV</button>
      </div>

      <div className="admin-card" style={{display: 'flex', gap: '1rem', flexWrap: 'wrap'}}>
        <div className="form-group" style={{margin: 0, flex: 1}}>
          <input 
            type="text" 
            placeholder="Search by username or email..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="form-group" style={{margin: 0, width: '200px'}}>
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="All">All Users</option>
            <option value="Free">Free</option>
            <option value="Premium">Premium</option>
            <option value="Banned">Banned</option>
          </select>
        </div>
      </div>

      <div className="admin-card">
        <div style={{overflowX: 'auto'}}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Join Date</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                      <div style={{width: '30px', height: '30px', borderRadius: '50%', backgroundColor: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong>{user.username}</strong>
                        <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{new Date(user.joinDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${user.plan === 'Premium' ? 'badge-premium' : 'badge-sub'}`}>
                      {user.plan}
                    </span>
                  </td>
                  <td>
                    <span className={`badge`} style={{backgroundColor: user.status === 'Active' ? '#10b981' : '#ef4444'}}>
                      {user.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      {user.plan === 'Free' ? (
                        <button className="btn-edit" onClick={() => handleUpgrade(user.id)}>Upgrade</button>
                      ) : (
                        <button className="btn-danger" style={{color: '#f59e0b', borderColor: '#f59e0b'}} onClick={() => handleDowngrade(user.id)}>Downgrade</button>
                      )}
                      <button 
                        className="btn-danger" 
                        style={user.status === 'Banned' ? {color: '#10b981', borderColor: '#10b981'} : {}}
                        onClick={() => handleToggleBan(user.id, user.status)}
                      >
                        {user.status === 'Banned' ? 'Unban' : 'Ban'}
                      </button>
                      <button className="btn-danger" onClick={() => handleDelete(user.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManager;
