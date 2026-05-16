import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';

// User Pages
import Home from './pages/Home';
import Browse from './pages/Browse';
import Watch from './pages/Watch';
import { Genre, Search, About, Contact } from './pages/StaticPages';
import Login from './pages/Login';
import Premium from './pages/Premium';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminLogin from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import AnimeManager from './pages/admin/AnimeManager';
import EpisodeManager from './pages/admin/EpisodeManager';
import UserManager from './pages/admin/UserManager';
import { Comments, Reports } from './pages/admin/MiscAdmin';
import AdManager from './pages/admin/AdManager';
import Settings from './pages/admin/Settings';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ArrowUp } from 'lucide-react';

const App = () => {
  const [showBackToTop, setShowBackToTop] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <DataProvider>
      <Router>
        <Routes>
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="anime" element={<AnimeManager />} />
            <Route path="episodes" element={<EpisodeManager />} />
            <Route path="users" element={<UserManager />} />
            <Route path="comments" element={<Comments />} />
            <Route path="reports" element={<Reports />} />
            <Route path="ads" element={<AdManager />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* User Routes */}
          <Route path="/*" element={
            <div className="app-container">
              <Navbar />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/browse" element={<Browse />} />
                  <Route path="/watch/:animeId/:episodeNum" element={<Watch />} />
                  <Route path="/watch/:animeId" element={<Watch />} />
                  <Route path="/genre/:genreName" element={<Genre />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/premium" element={<Premium />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                </Routes>
              </main>
              <Footer />
              
              {/* Global Components */}
              <div 
                className={`back-to-top ${showBackToTop ? 'visible' : ''}`}
                onClick={scrollToTop}
              >
                <ArrowUp size={24} />
              </div>
            </div>
          } />
        </Routes>
      </Router>
    </DataProvider>
  );
};

export default App;
