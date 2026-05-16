import React, { useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { LayoutDashboard, Film, ListVideo, Users, MessageSquare, BarChart, FileCode2, Settings as SettingsIcon, LogOut } from 'lucide-react';
import './admin.css';

const AdminLayout = () => {
  const { adminUser, setAdminUser, settings } = useData();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!adminUser.isLoggedIn) {
      navigate('/admin/login');
    }
  }, [adminUser, navigate]);

  const handleLogout = () => {
    setAdminUser({ ...adminUser, isLoggedIn: false });
    navigate('/admin/login');
  };

  if (!adminUser.isLoggedIn) return null;

  const navItems = [
    { path: '/admin', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { path: '/admin/anime', icon: <Film size={20} />, label: 'Anime Manager' },
    { path: '/admin/episodes', icon: <ListVideo size={20} />, label: 'Episode Manager' },
    { path: '/admin/users', icon: <Users size={20} />, label: 'User Manager' },
    { path: '/admin/comments', icon: <MessageSquare size={20} />, label: 'Comments' },
    { path: '/admin/reports', icon: <BarChart size={20} />, label: 'Reports' },
    { path: '/admin/ads', icon: <FileCode2 size={20} />, label: 'Ad Manager' },
    { path: '/admin/settings', icon: <SettingsIcon size={20} />, label: 'Settings' }
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h2 className="admin-logo">{settings.siteName} <span>Admin</span></h2>
        </div>
        <nav className="admin-nav">
          {navItems.map(item => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`admin-nav-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon} {item.label}
            </Link>
          ))}
          <button className="admin-nav-link logout-btn" onClick={handleLogout}>
            <LogOut size={20} /> Logout
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div className="admin-topbar-title">
            {navItems.find(i => i.path === location.pathname)?.label || 'Admin Panel'}
          </div>
          <div className="admin-user-info">
            Logged in as <strong>{adminUser.username}</strong>
          </div>
        </div>
        <div className="admin-content fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
