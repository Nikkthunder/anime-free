import React, { useState, useEffect, useCallback } from 'react';
import { useData } from '../context/DataContext';
import { searchAnime } from '../api/animeApi';
import { Loader, Search } from 'lucide-react';
import AnimeCard from '../components/AnimeCard';
import AdSlot from '../components/AdSlot';
import './Browse.css';

const Browse = () => {
  const { animeList } = useData();

  // Local browse state
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('Newest');

  // API search state
  const [apiQuery, setApiQuery] = useState('');
  const [apiResults, setApiResults] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [isApiMode, setIsApiMode] = useState(false);

  const genres = ['All', 'Action', 'Adventure', 'Comedy', 'Fantasy', 'Horror', 'Isekai', 'Romance', 'Sci-Fi', 'Seinen', 'Shonen', 'Sports'];

  // Debounced API search
  useEffect(() => {
    if (!apiQuery.trim()) {
      setIsApiMode(false);
      setApiResults([]);
      return;
    }

    setIsApiMode(true);
    setApiLoading(true);

    const timeout = setTimeout(() => {
      searchAnime(apiQuery).then(({ data }) => {
        setApiResults(data);
        setApiLoading(false);
      }).catch(() => setApiLoading(false));
    }, 400); // 400ms debounce

    return () => clearTimeout(timeout);
  }, [apiQuery]);

  // Local filtered data
  let filteredAnime = animeList.filter(a => a.active);

  if (filter !== 'All') {
    filteredAnime = filteredAnime.filter(a => a.genres.includes(filter));
  }

  if (sort === 'Newest') {
    filteredAnime.sort((a, b) => b.year - a.year);
  } else if (sort === 'Top Rated') {
    filteredAnime.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'A-Z') {
    filteredAnime.sort((a, b) => a.title.localeCompare(b.title));
  }

  // Display list: API results when searching, local data otherwise
  const displayAnime = isApiMode ? apiResults : filteredAnime;

  return (
    <div className="browse-page container fade-in">
      <AdSlot slotName="topBanner" />
      
      <div className="browse-header">
        <h1 className="page-title">Browse Anime</h1>
        
        <div className="browse-controls">
          {/* API Search Input */}
          <div className="browse-search-wrapper">
            <Search size={18} className="browse-search-icon" />
            <input
              type="text"
              placeholder="Search anime online..."
              value={apiQuery}
              onChange={(e) => setApiQuery(e.target.value)}
              className="browse-search-input"
            />
          </div>

          {/* Local filters (hidden when searching via API) */}
          {!isApiMode && (
            <>
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
                {genres.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="filter-select">
                <option value="Newest">Newest</option>
                <option value="Top Rated">Top Rated</option>
                <option value="A-Z">A-Z</option>
              </select>
            </>
          )}
        </div>
      </div>

      {/* Loading */}
      {apiLoading && (
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '4rem 0', color: 'var(--text-muted)'}}>
          <Loader size={28} className="spinner" />
          <span>Searching...</span>
        </div>
      )}

      {/* Results */}
      {!apiLoading && (
        <div className="anime-grid">
          {displayAnime.map((anime, i) => (
            <AnimeCard key={anime.id || i} anime={anime} />
          ))}
        </div>
      )}
      
      {!apiLoading && displayAnime.length === 0 && (
        <div className="no-results">
          <h2>{isApiMode ? `No results for "${apiQuery}"` : 'No anime found for this filter.'}</h2>
        </div>
      )}
    </div>
  );
};

export default Browse;
