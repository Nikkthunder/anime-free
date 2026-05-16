import React from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import './AnimeCard.css';

/**
 * AnimeCard works with BOTH local data (initialData.js) and API data.
 * 
 * Local format:  { id, title, coverImage, availability, totalEpisodes, year, rating, genres }
 * API format:    { id, name, poster, type, episodes: { sub, dub }, rating, duration }
 */
const AnimeCard = ({ anime }) => {
  // Normalize fields to support both data shapes
  const title = anime.title || anime.name || 'Unknown';
  const image = anime.coverImage || anime.poster || '';
  const year = anime.year || '';
  const rating = anime.rating || '';
  const genres = anime.genres || [];

  // Episode count: local uses totalEpisodes, API uses episodes.sub or episodes.dub
  const episodeCount = anime.totalEpisodes
    || (anime.episodes?.sub || anime.episodes?.dub || '');

  // Availability badge: local uses string, API uses episodes object to derive
  let availability = anime.availability || '';
  if (!availability && anime.episodes) {
    if (anime.episodes.sub && anime.episodes.dub) availability = 'Both';
    else if (anime.episodes.dub) availability = 'Dub';
    else availability = 'Sub';
  }

  return (
    <div className="anime-card fade-in">
      <Link to={`/watch/${anime.id}`} className="anime-card-link">
        <div className="anime-card-image-wrapper">
          <img 
            src={image} 
            alt={title} 
            className="anime-card-image" 
            loading="lazy" 
          />
          <div className="anime-card-overlay">
            <Play size={48} className="play-icon" />
          </div>
          <div className="anime-card-badges">
            <span className={`badge ${availability === 'Dub' ? 'badge-dub' : availability === 'Sub' ? 'badge-sub' : 'badge-both'}`}>
              {availability || anime.type || 'TV'}
            </span>
            {episodeCount && <span className="badge badge-episodes">EP {episodeCount}</span>}
          </div>
        </div>
        <div className="anime-card-info">
          <h3 className="anime-card-title">{title}</h3>
          <div className="anime-card-meta">
            <span className="anime-card-year">{year || anime.type || ''}</span>
            {rating && <span className="anime-card-rating">⭐ {rating}{anime.year ? '/10' : ''}</span>}
          </div>
          {genres.length > 0 && (
            <div className="anime-card-genres">
              {genres.slice(0, 2).map((genre, index) => (
                <span key={index} className="genre-tag">{genre}</span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
};

export default AnimeCard;
