/**
 * AnimeX API Integration
 * Backend: HiAnime API running at localhost:4000
 * 
 * All API functions return { data, error } pattern.
 * m3u8 URLs are NEVER cached — always fetched fresh.
 */

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000') + '/api/v2/hianime';
const CORS_PROXY = 'https://corsproxy.io/?';

// ─────────────────────────────────────────────
// 1. SEARCH ANIME
// ─────────────────────────────────────────────
/**
 * Search for anime by query string.
 * @param {string} query - Search term
 * @param {number} [page=1] - Page number
 * @returns {Promise<{ data: Array<{id, name, poster, type, episodes}>, error: string|null }>}
 */
export async function searchAnime(query, page = 1) {
  try {
    const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}&page=${page}`);
    if (!res.ok) throw new Error(`Search failed (${res.status})`);
    const json = await res.json();

    // The API wraps results under data.animes
    const animes = json?.data?.animes || [];

    return {
      data: animes.map(a => ({
        id: a.id,
        name: a.name,
        poster: a.poster,
        type: a.type || 'TV',
        duration: a.duration || '',
        rating: a.rating || '',
        episodes: a.episodes || {},  // { sub, dub }
      })),
      totalPages: json?.data?.totalPages || 1,
      error: null,
    };
  } catch (err) {
    console.error('[API] searchAnime error:', err);
    return { data: [], totalPages: 0, error: err.message };
  }
}

// ─────────────────────────────────────────────
// 2. GET ANIME INFO
// ─────────────────────────────────────────────
/**
 * Get detailed anime information.
 * @param {string} animeId - e.g. "attack-on-titan-112"
 * @returns {Promise<{ data: object|null, error: string|null }>}
 */
export async function getAnimeInfo(animeId) {
  try {
    const res = await fetch(`${API_BASE}/anime/${encodeURIComponent(animeId)}`);
    if (!res.ok) throw new Error(`Anime info failed (${res.status})`);
    const json = await res.json();

    const info = json?.data?.anime?.info || {};
    const moreInfo = json?.data?.anime?.moreInfo || {};

    return {
      data: {
        id: info.id || animeId,
        name: info.name || 'Unknown',
        poster: info.poster || '',
        description: info.description || '',
        stats: info.stats || {},
        promotionalVideos: json?.data?.anime?.promotionalVideos || [],
        // moreInfo fields
        genres: moreInfo.genres || [],
        studios: moreInfo.studios || [],
        status: moreInfo.status || '',
        aired: moreInfo.aired || '',
        premiered: moreInfo.premiered || '',
        duration: moreInfo.duration || '',
        rating: moreInfo.malscore || '',
        japanese: moreInfo.japanese || '',
        synonyms: moreInfo.synonyms || '',
      },
      // Related / recommended anime from the same response
      seasons: json?.data?.seasons || [],
      relatedAnime: json?.data?.relatedAnimes || [],
      recommendedAnime: json?.data?.recommendedAnimes || [],
      error: null,
    };
  } catch (err) {
    console.error('[API] getAnimeInfo error:', err);
    return { data: null, error: err.message };
  }
}

// ─────────────────────────────────────────────
// 3. GET EPISODE LIST
// ─────────────────────────────────────────────
/**
 * Get all episodes for an anime.
 * @param {string} animeId
 * @returns {Promise<{ data: Array<{number, title, episodeId, isFiller}>, totalEpisodes: number, error: string|null }>}
 */
export async function getEpisodeList(animeId) {
  try {
    const res = await fetch(`${API_BASE}/anime/${encodeURIComponent(animeId)}/episodes`);
    if (!res.ok) throw new Error(`Episode list failed (${res.status})`);
    const json = await res.json();

    const episodes = json?.data?.episodes || [];

    return {
      data: episodes.map(ep => ({
        number: ep.number,
        title: ep.title || `Episode ${ep.number}`,
        episodeId: ep.episodeId,       // e.g. "attack-on-titan-112?ep=1234"
        isFiller: ep.isFiller || false,
      })),
      totalEpisodes: json?.data?.totalEpisodes || episodes.length,
      error: null,
    };
  } catch (err) {
    console.error('[API] getEpisodeList error:', err);
    return { data: [], totalEpisodes: 0, error: err.message };
  }
}

// ─────────────────────────────────────────────
// 4. GET STREAM SOURCES (m3u8 + subtitles)
// ─────────────────────────────────────────────
/**
 * Get streaming sources for an episode. NEVER CACHE THIS.
 * @param {string} episodeId - e.g. "attack-on-titan-112?ep=1234"
 * @param {string} [server='hd-1'] - Server name
 * @param {string} [category='sub'] - 'sub' | 'dub' | 'raw'
 * @returns {Promise<{ m3u8Url: string|null, subtitleUrl: string|null, subtitles: Array, error: string|null }>}
 */
export async function getStreamSources(episodeId, server = 'hd-1', category = 'sub') {
  try {
    const url = `${API_BASE}/episode/sources?animeEpisodeId=${encodeURIComponent(episodeId)}&server=${server}&category=${category}`;
    const res = await fetch(url, {
      cache: 'no-store',  // NEVER cache m3u8 URLs
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) throw new Error(`Stream sources failed (${res.status})`);
    const json = await res.json();

    const sources = json?.data?.sources || [];
    const tracks = json?.data?.tracks || [];
    const subtitles = json?.data?.subtitles || tracks;

    // Primary m3u8 URL
    const m3u8Url = sources.length > 0 ? sources[0].url : null;

    // English subtitle (VTT)
    const engSub = subtitles.find(
      t => t.label?.toLowerCase().includes('english') && t.kind === 'captions'
    );
    const subtitleUrl = engSub?.file || null;

    return {
      m3u8Url,
      subtitleUrl,
      subtitles,   // all available subtitle tracks
      qualities: sources,
      error: null,
    };
  } catch (err) {
    console.error('[API] getStreamSources error:', err);
    return { m3u8Url: null, subtitleUrl: null, subtitles: [], error: err.message };
  }
}

// ─────────────────────────────────────────────
// 5. CORS PROXY HELPER
// ─────────────────────────────────────────────
/**
 * Wraps a URL with CORS proxy if direct fetch fails.
 * Use this for m3u8 URLs that might have CORS issues.
 * @param {string} url
 * @returns {string}
 */
export function withCorsProxy(url) {
  if (!url) return '';
  return `${CORS_PROXY}${encodeURIComponent(url)}`;
}

// ─────────────────────────────────────────────
// 6. HLS PLAYER HELPER
// ─────────────────────────────────────────────
/**
 * Loads an m3u8 stream into a <video> element using HLS.js.
 * Falls back to CORS proxy on network errors.
 * 
 * @param {string} m3u8Url - The HLS stream URL
 * @param {HTMLVideoElement} videoElement - The <video> DOM element
 * @param {object} Hls - The HLS.js constructor (import Hls from 'hls.js')
 * @param {object} [options] - Additional options
 * @param {string} [options.subtitleUrl] - VTT subtitle URL
 * @param {Function} [options.onError] - Error callback
 * @param {Function} [options.onReady] - Ready callback
 * @returns {object|null} - The HLS instance (call .destroy() on cleanup)
 */
export function loadHlsStream(m3u8Url, videoElement, Hls, options = {}) {
  const { subtitleUrl, onError, onReady } = options;

  if (!m3u8Url || !videoElement) {
    onError?.('No stream URL or video element provided');
    return null;
  }

  // Cleanup any existing HLS instance on the element
  if (videoElement._hlsInstance) {
    videoElement._hlsInstance.destroy();
    videoElement._hlsInstance = null;
  }

  // Native HLS support (Safari)
  if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
    videoElement.src = m3u8Url;
    videoElement.addEventListener('loadedmetadata', () => {
      onReady?.();
      videoElement.play().catch(() => {});
    });
    return null;
  }

  // HLS.js for other browsers
  if (!Hls.isSupported()) {
    onError?.('HLS playback is not supported in this browser');
    return null;
  }

  const hls = new Hls({
    maxBufferLength: 30,
    maxMaxBufferLength: 60,
    enableWorker: true,
  });

  let triedCorsProxy = false;

  hls.on(Hls.Events.ERROR, (event, data) => {
    if (data.fatal) {
      switch (data.type) {
        case Hls.ErrorTypes.NETWORK_ERROR:
          // Try CORS proxy on first network failure
          if (!triedCorsProxy) {
            triedCorsProxy = true;
            console.warn('[HLS] Network error, retrying with CORS proxy...');
            const proxiedUrl = withCorsProxy(m3u8Url);
            hls.loadSource(proxiedUrl);
          } else {
            onError?.('Network error: Unable to load stream. Please try another server.');
            hls.destroy();
          }
          break;
        case Hls.ErrorTypes.MEDIA_ERROR:
          console.warn('[HLS] Media error, attempting recovery...');
          hls.recoverMediaError();
          break;
        default:
          onError?.('Playback error. Please try another server or episode.');
          hls.destroy();
          break;
      }
    }
  });

  hls.on(Hls.Events.MANIFEST_PARSED, () => {
    onReady?.();
    videoElement.play().catch(() => {});
  });

  hls.loadSource(m3u8Url);
  hls.attachMedia(videoElement);

  // Store reference for cleanup
  videoElement._hlsInstance = hls;

  return hls;
}
