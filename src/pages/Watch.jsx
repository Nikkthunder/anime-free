import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Maximize, MessageSquare, MonitorPlay, Loader, AlertTriangle, Server, Share2 } from 'lucide-react';
import { getAnimeInfo, getEpisodeList, getStreamSources, loadHlsStream } from '../api/animeApi';
import Hls from 'hls.js';
import AdSlot from '../components/AdSlot';
import './Watch.css';

const Watch = () => {
  const { animeId, episodeNum } = useParams();
  const navigate = useNavigate();
  const { animeList, episodes: localEpisodes, comments, setComments, currentUser } = useData();

  // ── State ──
  const [animeInfo, setAnimeInfo] = useState(null);
  const [episodeList, setEpisodeList] = useState([]);
  const [currentEpisode, setCurrentEpisode] = useState(null);
  const [relatedAnime, setRelatedAnime] = useState([]);
  const [useApiMode, setUseApiMode] = useState(true); // true = API data, false = local fallback

  const [streamCategory, setStreamCategory] = useState('sub');
  const [theaterMode, setTheaterMode] = useState(false);
  const [newComment, setNewComment] = useState('');

  // Loading & error states
  const [infoLoading, setInfoLoading] = useState(true);
  const [episodesLoading, setEpisodesLoading] = useState(true);
  const [streamLoading, setStreamLoading] = useState(false);
  const [streamError, setStreamError] = useState(null);

  // Subtitle state
  const [subtitleUrl, setSubtitleUrl] = useState(null);
  const [allSubtitles, setAllSubtitles] = useState([]);
  const [selectedSubLabel, setSelectedSubLabel] = useState('English');

  // Refs
  const videoRef = useRef(null);
  const hlsRef = useRef(null);

  // ── Helper: Build local anime info from DataContext ──
  const getLocalAnimeInfo = useCallback(() => {
    const localAnime = animeList.find(a => a.id === animeId);
    if (!localAnime) return null;
    return {
      id: localAnime.id,
      name: localAnime.title,
      poster: localAnime.coverImage,
      description: localAnime.description,
      genres: localAnime.genres || [],
      studios: localAnime.studio ? [localAnime.studio] : [],
      status: localAnime.status || '',
      rating: localAnime.rating ? `${localAnime.rating}/10` : '',
      duration: '',
      year: localAnime.year,
      type: localAnime.type,
      totalEpisodes: localAnime.totalEpisodes,
    };
  }, [animeId, animeList]);

  // ── Helper: Build local episode list from DataContext ──
  const getLocalEpisodes = useCallback(() => {
    return localEpisodes
      .filter(e => e.animeId === animeId)
      .sort((a, b) => a.episodeNumber - b.episodeNumber)
      .map(ep => ({
        number: ep.episodeNumber,
        title: ep.title || `Episode ${ep.episodeNumber}`,
        episodeId: ep.id,            // local episode ID
        isFiller: ep.isFiller || false,
        // Store local URLs for the local player
        _localSubUrl: ep.subUrl || '',
        _localDubUrl: ep.dubUrl || '',
        _localBackupUrl: ep.backupUrl || '',
        _isLocal: true,
      }));
  }, [animeId, localEpisodes]);

  // ── 1. Fetch Anime Info (API first → local fallback) ──
  useEffect(() => {
    if (!animeId) return;
    setInfoLoading(true);
    setAnimeInfo(null);

    getAnimeInfo(animeId).then(({ data, recommendedAnime, error }) => {
      if (error || !data) {
        // API failed → fall back to local data
        console.warn('API unavailable, using local data for:', animeId);
        const localInfo = getLocalAnimeInfo();
        if (localInfo) {
          setAnimeInfo(localInfo);
          setUseApiMode(false);
          // Related from local data
          const related = animeList
            .filter(a => a.active && a.id !== animeId && a.genres.some(g => localInfo.genres.includes(g)))
            .slice(0, 6)
            .map(a => ({ id: a.id, name: a.title, poster: a.coverImage }));
          setRelatedAnime(related);
        }
      } else {
        setAnimeInfo(data);
        setUseApiMode(true);
        setRelatedAnime((recommendedAnime || []).slice(0, 6));
      }
      setInfoLoading(false);
    });
  }, [animeId, getLocalAnimeInfo, animeList]);

  // ── 2. Fetch Episode List (API first → local fallback) ──
  useEffect(() => {
    if (!animeId) return;
    setEpisodesLoading(true);
    setEpisodeList([]);

    getEpisodeList(animeId).then(({ data, error }) => {
      if (error || data.length === 0) {
        // API failed or empty → use local episodes
        const localEps = getLocalEpisodes();
        setEpisodeList(localEps);
      } else {
        setEpisodeList(data);
      }
      setEpisodesLoading(false);
    });
  }, [animeId, getLocalEpisodes]);

  // ── 3. Determine Current Episode ──
  useEffect(() => {
    if (episodeList.length === 0) return;
    const targetNum = episodeNum ? parseInt(episodeNum) : (episodeList[0]?.number || 1);
    const ep = episodeList.find(e => e.number === targetNum) || episodeList[0];
    setCurrentEpisode(ep);
  }, [episodeList, episodeNum]);

  // ── 4. Fetch Stream & Load Player ──
  const loadStream = useCallback(async (episode, category) => {
    if (!episode) return;

    // Destroy previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    // Save progress to localStorage
    const saveProgress = () => {
      if (!animeInfo || !episode) return;
      const progress = JSON.parse(localStorage.getItem('continueWatching') || '[]');
      const newEntry = {
        id: animeInfo.id,
        name: animeInfo.name || animeInfo.title,
        poster: animeInfo.poster || animeInfo.coverImage,
        epNumber: episode.number,
        epTitle: episode.title,
        timestamp: videoRef.current?.currentTime || 0,
        lastUpdated: Date.now()
      };
      // Remove existing entry for this anime
      const filtered = progress.filter(p => p.id !== animeInfo.id);
      // Keep only last 10 entries
      const updated = [newEntry, ...filtered].slice(0, 10);
      localStorage.setItem('continueWatching', JSON.stringify(updated));
    };

    // Keyboard shortcuts
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      const v = videoRef.current;
      if (!v) return;

      switch(e.key.toLowerCase()) {
        case ' ':
        case 'k': e.preventDefault(); v.paused ? v.play() : v.pause(); break;
        case 'f': e.preventDefault(); v.requestFullscreen?.() || v.webkitRequestFullscreen?.() || v.msRequestFullscreen?.(); break;
        case 'm': e.preventDefault(); v.muted = !v.muted; break;
        case 'j': e.preventDefault(); v.currentTime -= 10; break;
        case 'l': e.preventDefault(); v.currentTime += 10; break;
        case 'arrowleft': e.preventDefault(); v.currentTime -= 5; break;
        case 'arrowright': e.preventDefault(); v.currentTime += 5; break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // ── LOCAL EPISODE: use stored URLs ──
    if (episode._isLocal) {
      const rawUrl = category === 'sub' ? episode._localSubUrl
        : (category === 'dub' ? episode._localDubUrl : episode._localBackupUrl);

      if (!rawUrl) {
        setStreamError('No video URL for this source. Add URLs via Admin panel or start the backend API.');
        setStreamLoading(false);
        return;
      }

      setStreamLoading(true);
      setStreamError(null);
      setSubtitleUrl(null);
      setAllSubtitles([]);

      if (videoRef.current) {
        // Direct MP4
        if (rawUrl.includes('.mp4')) {
          videoRef.current.src = rawUrl;
          videoRef.current.load();
          setStreamLoading(false);
          return;
        }

        // m3u8 via HLS.js
        if (rawUrl.includes('.m3u8')) {
          const hls = loadHlsStream(rawUrl, videoRef.current, Hls, {
            onReady: () => setStreamLoading(false),
            onError: (msg) => { setStreamError(msg); setStreamLoading(false); },
          });
          hlsRef.current = hls;
          return;
        }

        // Other embeddable URLs — can't play in <video>, show message
        setStreamError('This URL type requires an iframe player. Start the backend API for HLS streaming.');
        setStreamLoading(false);
      }
      return;
    }

    // ── API EPISODE: fetch stream sources ──
    if (!episode.episodeId) return;

    setStreamLoading(true);
    setStreamError(null);
    setSubtitleUrl(null);

    const { m3u8Url, subtitleUrl: subUrl, subtitles, error } = await getStreamSources(
      episode.episodeId, 'hd-1', category
    );

    if (error || !m3u8Url) {
      setStreamError(error || 'No stream URL found. Try another server or category.');
      setStreamLoading(false);
      return;
    }

    setAllSubtitles(subtitles || []);

    const selectedSub = (subtitles || []).find(
      t => t.label?.toLowerCase().includes(selectedSubLabel.toLowerCase()) && t.kind === 'captions'
    );
    setSubtitleUrl(selectedSub?.file || subUrl);

    if (videoRef.current) {
      const hls = loadHlsStream(m3u8Url, videoRef.current, Hls, {
        subtitleUrl: subUrl,
        onReady: () => {
          setStreamLoading(false);
          // Restore playback position
          const progress = JSON.parse(localStorage.getItem('continueWatching') || '[]');
          const entry = progress.find(p => p.id === animeId);
          if (entry && entry.epNumber === episode.number && entry.timestamp > 5) {
            videoRef.current.currentTime = entry.timestamp;
          }
        },
        onError: (errMsg) => { setStreamError(errMsg); setStreamLoading(false); },
      });
      hlsRef.current = hls;
    }
  }, [animeId, selectedSubLabel]);

  // Trigger stream loading when episode or category changes
  useEffect(() => {
    if (currentEpisode) {
      loadStream(currentEpisode, streamCategory);
    }
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [currentEpisode, streamCategory, loadStream]);

  // Save progress on interval and on unmount
  useEffect(() => {
    const interval = setInterval(() => {
      const v = videoRef.current;
      if (v && !v.paused && !v.ended && v.currentTime > 0) {
        // Only save if we have anime info and current episode
        if (animeInfo && currentEpisode) {
          const progress = JSON.parse(localStorage.getItem('continueWatching') || '[]');
          const newEntry = {
            id: animeInfo.id,
            name: animeInfo.name || animeInfo.title,
            poster: animeInfo.poster || animeInfo.coverImage,
            epNumber: currentEpisode.number,
            epTitle: currentEpisode.title,
            timestamp: v.currentTime,
            lastUpdated: Date.now()
          };
          const filtered = progress.filter(p => p.id !== animeInfo.id);
          const updated = [newEntry, ...filtered].slice(0, 10);
          localStorage.setItem('continueWatching', JSON.stringify(updated));
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [animeInfo, currentEpisode]);

  // Handle Video End -> Auto Next
  const onVideoEnded = () => {
    const nextEp = episodeList.find(e => e.number === (currentEpisode?.number || 0) + 1);
    if (nextEp) {
      navigate(`/watch/${animeId}/${nextEp.number}`);
    }
  };

  // ── Handle Episode Click ──
  const handleEpisodeClick = (ep) => {
    navigate(`/watch/${animeId}/${ep.number}`);
  };

  // ── Handle Comment Submit ──
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) { alert("Please login to comment"); return; }
    if (newComment.trim()) {
      const commentObj = {
        id: Date.now().toString(),
        animeId,
        username: currentUser.username,
        text: newComment,
        date: new Date().toISOString(),
        status: 'Visible'
      };
      setComments([...comments, commentObj]);
      setNewComment('');
    }
  };

  const handleSubtitleChange = (label) => {
    setSelectedSubLabel(label);
    const sub = allSubtitles.find(
      t => t.label?.toLowerCase().includes(label.toLowerCase()) && t.kind === 'captions'
    );
    setSubtitleUrl(sub?.file || null);
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      alert("Link copied to clipboard!");
    });
  };

  // ── Render ──
  const currentEpNum = currentEpisode?.number || (episodeNum ? parseInt(episodeNum) : 1);
  const currentComments = comments.filter(c => c.animeId === animeId && c.status === 'Visible');

  // Loading screen
  if (infoLoading) {
    return (
      <div className="watch-page fade-in">
        <div className="watch-loading-screen">
          <Loader size={48} className="spinner" />
          <p>Loading anime...</p>
        </div>
      </div>
    );
  }

  // Not found
  if (!animeInfo) {
    return (
      <div className="watch-page fade-in">
        <div className="watch-loading-screen">
          <AlertTriangle size={48} />
          <p>Anime not found or failed to load.</p>
          <Link to="/" className="btn-primary" style={{ marginTop: '1rem' }}>Go Home</Link>
        </div>
      </div>
    );
  }

  // Normalize display fields (handles both API and local info shapes)
  const displayName = animeInfo.name || animeInfo.title || 'Unknown';
  const displayDesc = animeInfo.description || '';
  const displayGenres = animeInfo.genres || [];
  const displayStudios = animeInfo.studios || (animeInfo.studio ? [animeInfo.studio] : []);
  const displayRating = animeInfo.rating || '';
  const displayStatus = animeInfo.status || '';
  const displayDuration = animeInfo.duration || '';

  return (
    <div className={`watch-page fade-in ${theaterMode ? 'theater-mode' : ''}`}>
      <AdSlot slotName="topBanner" />

      <div className="watch-container container">
        <div className="player-section">
          {/* ── Video Player ── */}
          <div className="video-wrapper">
            <video
              ref={videoRef}
              id="player"
              className="video-player"
              controls
              playsInline
              crossOrigin="anonymous"
              onEnded={onVideoEnded}
            >
              {subtitleUrl && (
                <track
                  key={subtitleUrl}
                  src={subtitleUrl}
                  kind="captions"
                  srcLang="en"
                  label={selectedSubLabel}
                  default
                />
              )}
            </video>

            {/* Loading Overlay */}
            {streamLoading && (
              <div className="stream-overlay">
                <Loader size={48} className="spinner" />
                <p>Loading stream...</p>
              </div>
            )}

            {/* Error Overlay */}
            {streamError && !streamLoading && (
              <div className="stream-overlay stream-error">
                <AlertTriangle size={48} />
                <p>{streamError}</p>
                <button
                  className="btn-primary"
                  onClick={() => loadStream(currentEpisode, streamCategory)}
                  style={{ marginTop: '1rem' }}
                >
                  Retry
                </button>
              </div>
            )}

            {/* No Episode Overlay */}
            {!currentEpisode && !streamLoading && !streamError && (
              <div className="stream-overlay">
                <MonitorPlay size={64} />
                <p>Select an episode to start watching</p>
              </div>
            )}
          </div>

          {/* ── Controls Bar ── */}
          <div className="player-controls-wrapper">
            <div className="source-toggles">
              <button
                className={`source-btn ${streamCategory === 'sub' ? 'active' : ''}`}
                onClick={() => setStreamCategory('sub')}
              >
                <Server size={14} /> SUB
              </button>
              <button
                className={`source-btn ${streamCategory === 'dub' ? 'active' : ''}`}
                onClick={() => setStreamCategory('dub')}
              >
                <Server size={14} /> DUB
              </button>
            </div>

            <div className="action-toggles">
              {allSubtitles.length > 0 && (
                <select
                  className="subtitle-select"
                  value={selectedSubLabel}
                  onChange={(e) => handleSubtitleChange(e.target.value)}
                >
                  {allSubtitles
                    .filter(t => t.kind === 'captions')
                    .map((t, i) => (
                      <option key={i} value={t.label}>{t.label}</option>
                    ))}
                </select>
              )}
              <button className="icon-btn" onClick={() => setTheaterMode(!theaterMode)}>
                <Maximize size={20} /> {theaterMode ? 'Exit Theater' : 'Theater Mode'}
              </button>
              <button className="icon-btn" onClick={handleShare}>
                <Share2 size={20} /> Share
              </button>
            </div>
          </div>

          {/* API mode indicator */}
          {!useApiMode && (
            <div className="local-mode-banner">
              📌 Using local data — start the backend API at localhost:4000 for live streaming
            </div>
          )}

          <AdSlot slotName="native" />

          {/* ── Anime Info ── */}
          <div className="anime-details-watch">
            <h1 className="watch-title">{displayName}</h1>
            {currentEpisode && (
              <h2 className="episode-title">
                Episode {currentEpisode.number}: {currentEpisode.title}
              </h2>
            )}

            <div className="watch-meta">
              {displayRating && <span>⭐ {displayRating}</span>}
              {displayStatus && <span>{displayStatus}</span>}
              {displayStudios.length > 0 && <span>{displayStudios.join(', ')}</span>}
              {displayDuration && <span>{displayDuration}</span>}
              {animeInfo.year && <span>{animeInfo.year}</span>}
              {animeInfo.type && <span>{animeInfo.type}</span>}
            </div>

            {displayGenres.length > 0 && (
              <div className="watch-genres">
                {displayGenres.map((g, i) => (
                  <Link key={i} to={`/genre/${g.toLowerCase()}`} className="genre-tag">{g}</Link>
                ))}
              </div>
            )}

            <p className="watch-desc">{displayDesc}</p>
          </div>

          {/* ── Comments ── */}
          <div className="comments-section">
            <h3><MessageSquare size={20} className="inline-icon" /> Comments ({currentComments.length})</h3>
            <form className="comment-form" onSubmit={handleCommentSubmit}>
              <textarea
                placeholder={currentUser ? "Add a public comment..." : "Login to comment"}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                disabled={!currentUser}
                rows="3"
              ></textarea>
              <button type="submit" className="btn-primary" disabled={!currentUser || !newComment.trim()}>
                Post Comment
              </button>
            </form>
            <div className="comments-list">
              {currentComments.map(c => (
                <div key={c.id} className="comment-item">
                  <div className="comment-avatar">{c.username.charAt(0).toUpperCase()}</div>
                  <div className="comment-content">
                    <div className="comment-header">
                      <span className="comment-author">{c.username}</span>
                      <span className="comment-date">{new Date(c.date).toLocaleDateString()}</span>
                    </div>
                    <p className="comment-text">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Sidebar ── */}
        <div className="sidebar-section">
          <AdSlot slotName="sidebar" />

          <div className="episode-list-container">
            <h3>Episodes ({episodeList.length})</h3>
            {episodesLoading ? (
              <div className="episode-loading">
                <Loader size={24} className="spinner" />
                <span>Loading episodes...</span>
              </div>
            ) : (
              <div className="episode-list">
                {episodeList.map(ep => (
                  <button
                    key={ep.episodeId || ep.number}
                    className={`episode-item ${ep.number === currentEpNum ? 'active' : ''}`}
                    onClick={() => handleEpisodeClick(ep)}
                  >
                    <div className="ep-num">{ep.number}</div>
                    <div className="ep-info">
                      <div className="ep-title">{ep.title}</div>
                      {ep.isFiller && <span className="filler-badge">Filler</span>}
                    </div>
                  </button>
                ))}
                {episodeList.length === 0 && (
                  <p className="text-muted">No episodes available.</p>
                )}
              </div>
            )}
          </div>

          {relatedAnime.length > 0 && (
            <div className="related-anime-container">
              <h3>Recommended</h3>
              <div className="related-grid">
                {relatedAnime.map((a, i) => (
                  <Link to={`/watch/${a.id}`} key={a.id || i} className="related-item">
                    <img src={a.poster || a.coverImage} alt={a.name || a.title} loading="lazy" />
                    <span>{a.name || a.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <AdSlot slotName="footer" />
    </div>
  );
};

export default Watch;
