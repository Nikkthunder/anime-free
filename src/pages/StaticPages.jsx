import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { searchAnime } from '../api/animeApi';
import { Loader, SearchX } from 'lucide-react';
import AnimeCard from '../components/AnimeCard';

export const Genre = () => {
  const { genreName } = useParams();
  const { animeList } = useData();
  const titleGenre = genreName.charAt(0).toUpperCase() + genreName.slice(1);
  const filtered = animeList.filter(a => a.active && a.genres.includes(titleGenre));

  return (
    <div className="container" style={{paddingTop: '100px', paddingBottom: '50px'}}>
      <h1 className="page-title" style={{marginBottom: '2rem'}}>Genre: {titleGenre}</h1>
      <div className="anime-grid">
        {filtered.map(anime => <AnimeCard key={anime.id} anime={anime} />)}
      </div>
      {filtered.length === 0 && <p className="text-muted text-center mt-4">No anime found in this genre.</p>}
    </div>
  );
};

export const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    searchAnime(query, page).then(({ data, totalPages: tp, error: err }) => {
      if (err) {
        setError(err);
        setResults([]);
      } else {
        setResults(data);
        setTotalPages(tp || 1);
      }
      setLoading(false);
    });
  }, [query, page]);

  // Reset page when query changes
  useEffect(() => {
    setPage(1);
  }, [query]);

  return (
    <div className="container" style={{paddingTop: '100px', paddingBottom: '50px'}}>
      <h1 className="page-title" style={{marginBottom: '2rem'}}>Search Results: "{query}"</h1>

      {/* Loading State */}
      {loading && (
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '4rem 0', color: 'var(--text-muted)'}}>
          <Loader size={32} className="spinner" />
          <span style={{fontSize: '1.1rem'}}>Searching...</span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div style={{textAlign: 'center', padding: '4rem 0', color: '#f87171'}}>
          <p style={{fontSize: '1.1rem'}}>Failed to search: {error}</p>
          <p style={{color: 'var(--text-muted)', marginTop: '0.5rem'}}>Make sure the backend API is running at localhost:4000</p>
        </div>
      )}

      {/* Results Grid */}
      {!loading && !error && (
        <>
          <div className="anime-grid">
            {results.map(anime => <AnimeCard key={anime.id} anime={anime} />)}
          </div>

          {results.length === 0 && query && (
            <div style={{textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)'}}>
              <SearchX size={48} style={{marginBottom: '1rem', opacity: 0.5}} />
              <p style={{fontSize: '1.1rem'}}>No results found for "{query}".</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && results.length > 0 && (
            <div style={{display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem', flexWrap: 'wrap'}}>
              <button
                className="source-btn"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                style={{opacity: page <= 1 ? 0.5 : 1}}
              >
                ← Prev
              </button>
              <span style={{padding: '0.5rem 1rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center'}}>
                Page {page} of {totalPages}
              </span>
              <button
                className="source-btn"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                style={{opacity: page >= totalPages ? 0.5 : 1}}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export const About = () => {
  const { settings } = useData();
  return (
    <div className="container" style={{paddingTop: '100px', paddingBottom: '50px', maxWidth: '800px'}}>
      <h1 className="page-title">About {settings.siteName}</h1>
      <div style={{marginTop: '2rem', lineHeight: '1.8', color: '#ccc'}}>
        <p>Welcome to {settings.siteName}, your ultimate destination for streaming high-quality anime for free. We believe that anime should be accessible to everyone, everywhere.</p>
        <p className="mt-4">Our platform offers a vast library of both subbed and dubbed anime, ranging from classic masterpieces to the latest seasonal hits. We pride ourselves on providing a clean, user-friendly interface with minimal ads, ensuring your viewing experience is as enjoyable as possible.</p>
      </div>
    </div>
  );
};

export const Contact = () => {
  const { settings } = useData();
  return (
    <div className="container" style={{paddingTop: '100px', paddingBottom: '50px', maxWidth: '600px'}}>
      <h1 className="page-title">Contact Us</h1>
      <div className="login-box" style={{marginTop: '2rem', maxWidth: '100%'}}>
        <p style={{marginBottom: '1rem'}}>For inquiries, DMCA takedowns, or partnership opportunities, please reach out to us at:</p>
        <p style={{fontSize: '1.2rem', color: 'var(--accent-red)', fontWeight: 'bold'}}>{settings.contactEmail}</p>
      </div>
    </div>
  );
};
