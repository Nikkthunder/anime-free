import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Info, Loader } from 'lucide-react';
import { useData } from '../context/DataContext';
import { searchAnime } from '../api/animeApi';
import AnimeCard from '../components/AnimeCard';
import AdSlot from '../components/AdSlot';
import './Home.css';

const Home = () => {
  const { animeList } = useData();

  // API-fetched trending anime
  const [trendingAnime, setTrendingAnime] = useState([]);
  const [newReleasesAnime, setNewReleasesAnime] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [newReleasesLoading, setNewReleasesLoading] = useState(true);

  // Local data fallbacks
  const featuredAnime = animeList.find(a => a.featured && a.active) || animeList[0];
  const localPopular = animeList.filter(a => a.active).sort((a, b) => b.rating - a.rating).slice(0, 12);

  // Continue Watching
  const [continueWatching, setContinueWatching] = useState([]);

  // Fetch trending from API on mount
  useEffect(() => {
    // Load continue watching
    const saved = JSON.parse(localStorage.getItem('continueWatching') || '[]');
    setContinueWatching(saved);

    searchAnime('popular anime', 1).then(({ data }) => {
      setTrendingAnime(data.slice(0, 10));
      setTrendingLoading(false);
    }).catch(() => setTrendingLoading(false));

    searchAnime('2025 anime', 1).then(({ data }) => {
      setNewReleasesAnime(data.slice(0, 10));
      setNewReleasesLoading(false);
    }).catch(() => setNewReleasesLoading(false));
  }, []);

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear your watching history?")) {
      localStorage.removeItem('continueWatching');
      setContinueWatching([]);
    }
  };

  return (
    <div className="home-page fade-in">
      <AdSlot slotName="topBanner" />

      {/* Hero Section */}
      {featuredAnime && (
        <div className="hero-banner" style={{ backgroundImage: `url(${featuredAnime.bannerImage})` }}>
          <div className="hero-overlay"></div>
          <div className="hero-content container">
            <div className="hero-badges">
              <span className="badge badge-premium">Trending #1</span>
              <span className={`badge ${featuredAnime.availability === 'Dub' ? 'badge-dub' : 'badge-sub'}`}>
                {featuredAnime.availability}
              </span>
            </div>
            <h1 className="hero-title">{featuredAnime.title}</h1>
            <div className="hero-meta">
              <span>{featuredAnime.year}</span>
              <span>•</span>
              <span>{featuredAnime.type}</span>
              <span>•</span>
              <span>{featuredAnime.totalEpisodes} Episodes</span>
              <span>•</span>
              <span>⭐ {featuredAnime.rating}/10</span>
            </div>
            <p className="hero-desc">{featuredAnime.description}</p>
            <div className="hero-actions">
              <Link to={`/watch/${featuredAnime.id}`} className="btn-primary">
                <Play size={20} fill="currentColor" /> Watch Now
              </Link>
              <Link to={`/watch/${featuredAnime.id}`} className="btn-secondary">
                <Info size={20} /> Details
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="container sections-wrapper">
        {/* Continue Watching Section */}
        {continueWatching.length > 0 && (
          <section className="anime-section">
            <div className="section-header">
              <h2 className="section-title">Continue Watching</h2>
              <button className="btn-text" onClick={clearHistory}>Clear History</button>
            </div>
            <div className="horizontal-scroll">
              {continueWatching.map((item) => (
                <div key={item.id} className="scroll-item">
                  <Link to={`/watch/${item.id}/${item.epNumber}`} className="continue-card">
                    <div className="continue-img-wrapper">
                      <img src={item.poster} alt={item.name} />
                      <div className="resume-btn">
                        <Play size={20} fill="currentColor" />
                      </div>
                      <div className="progress-bar-container">
                        <div 
                          className="progress-bar-fill" 
                          style={{ width: '60%' }} // Note: We don't have duration yet, using placeholder or could calculate if we saved it
                        ></div>
                      </div>
                    </div>
                    <div className="continue-info">
                      <div className="continue-name">{item.name}</div>
                      <div className="continue-ep">Episode {item.epNumber} • {item.epTitle}</div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Trending Now — API powered */}
        <section className="anime-section">
          <div className="section-header">
            <h2 className="section-title">Trending Now</h2>
            <Link to="/browse" className="view-all">View All</Link>
          </div>
          {trendingLoading ? (
            <div className="section-loading">
              <Loader size={28} className="spinner" />
              <span>Loading trending anime...</span>
            </div>
          ) : (
            <div className="horizontal-scroll">
              {(trendingAnime.length > 0 ? trendingAnime : animeList.filter(a => a.active).slice(0, 8)).map((anime, i) => (
                <div key={anime.id || i} className="scroll-item">
                  <AnimeCard anime={anime} />
                </div>
              ))}
            </div>
          )}
        </section>

        <AdSlot slotName="native" />

        {/* New Releases — API powered */}
        <section className="anime-section">
          <div className="section-header">
            <h2 className="section-title">New Releases</h2>
          </div>
          {newReleasesLoading ? (
            <div className="section-loading">
              <Loader size={28} className="spinner" />
              <span>Loading new releases...</span>
            </div>
          ) : (
            <div className="anime-grid">
              {(newReleasesAnime.length > 0 ? newReleasesAnime : animeList.filter(a => a.active).sort((a, b) => b.year - a.year).slice(0, 10)).map((anime, i) => (
                <AnimeCard key={anime.id || i} anime={anime} />
              ))}
            </div>
          )}
        </section>

        {/* Popular This Season — Local data */}
        <section className="anime-section">
          <div className="section-header">
            <h2 className="section-title">Popular This Season</h2>
          </div>
          <div className="anime-grid">
            {localPopular.map(anime => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>
        </section>
      </div>

      <AdSlot slotName="footer" />
    </div>
  );
};

export default Home;
