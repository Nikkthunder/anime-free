import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Search, Menu, X, User, Loader } from 'lucide-react';
import { searchAnime } from '../api/animeApi';
import './Navbar.css';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const { currentUser, settings } = useData();
  const navigate = useNavigate();

  // Handle scroll effect
  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Live Search Logic (Debounced)
  React.useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const handler = setTimeout(() => {
      setSearchLoading(true);
      setShowDropdown(true);
      searchAnime(searchQuery, 1).then(({ data }) => {
        setSearchResults(data.slice(0, 5));
        setSearchLoading(false);
      }).catch(() => setSearchLoading(false));
    }, 300);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Close dropdown on click outside
  React.useEffect(() => {
    const handleClick = () => setShowDropdown(false);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container container">
        <Link to="/" className="navbar-logo">
          <span className="logo-text">{settings.siteName}</span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-links desktop-only">
          <Link to="/">Home</Link>
          <Link to="/browse">Browse</Link>
          <Link to="/genre/action">Genres</Link>
        </div>

        {/* Right Side */}
        <div className="navbar-right">
          <form 
            onSubmit={handleSearch} 
            className="search-form desktop-only"
            onClick={(e) => e.stopPropagation()} // Prevent close on click inside
          >
            <input 
              type="text" 
              placeholder="Search anime..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim().length >= 2 && setShowDropdown(true)}
            />
            <button type="submit"><Search size={18} /></button>

            {/* Live Search Dropdown */}
            {showDropdown && (
              <div className="search-dropdown">
                {searchLoading ? (
                  <div className="search-loading">
                    <Loader size={24} className="spinner" />
                    <span>Searching...</span>
                  </div>
                ) : searchResults.length > 0 ? (
                  <>
                    <div className="search-results-list">
                      {searchResults.map((anime) => (
                        <Link 
                          key={anime.id} 
                          to={`/watch/${anime.id}`} 
                          className="search-result-item"
                          onClick={() => { setShowDropdown(false); setSearchQuery(''); }}
                        >
                          <img src={anime.poster} alt={anime.name} />
                          <div className="search-result-info">
                            <span className="search-result-name">{anime.name}</span>
                            <span className="search-result-meta">{anime.type} • {anime.rating || 'N/A'}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <Link 
                      to={`/search?q=${encodeURIComponent(searchQuery)}`} 
                      className="view-all-results"
                      onClick={() => { setShowDropdown(false); setSearchQuery(''); }}
                    >
                      View All Results
                    </Link>
                  </>
                ) : (
                  <div className="search-no-results">
                    <span>No results found for "{searchQuery}"</span>
                  </div>
                )}
              </div>
            )}
          </form>

          <Link to="/premium" className="premium-btn desktop-only">
            ⭐ Premium
          </Link>

          {currentUser ? (
            <div className="user-profile">
              <User size={24} />
              <span>{currentUser.username}</span>
            </div>
          ) : (
            <Link to="/login" className="login-btn desktop-only">Login</Link>
          )}

          <button 
            className="mobile-menu-btn mobile-only"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu">
          <form onSubmit={handleSearch} className="mobile-search">
            <input 
              type="text" 
              placeholder="Search anime..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit"><Search size={18} /></button>
          </form>
          <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
          <Link to="/browse" onClick={() => setMobileMenuOpen(false)}>Browse</Link>
          <Link to="/genre/action" onClick={() => setMobileMenuOpen(false)}>Genres</Link>
          <Link to="/premium" onClick={() => setMobileMenuOpen(false)}>⭐ Premium</Link>
          {!currentUser && <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Login</Link>}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
