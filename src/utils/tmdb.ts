const API_KEY = '99a5d8450024be69a1238450f6c92cbf';
const BASE_URL = 'https://api.themoviedb.org/3';
export const IMG_BASE = 'https://image.tmdb.org/t/p';

export interface Movie {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids: number[];
  media_type?: string;
  popularity: number;
  original_language: string;
}

export interface MovieDetail extends Movie {
  genres: { id: number; name: string }[];
  runtime?: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  tagline?: string;
  status: string;
  production_companies: { id: number; name: string; logo_path: string | null }[];
  credits?: {
    cast: { id: number; name: string; character: string; profile_path: string | null; order: number }[];
    crew: { id: number; name: string; job: string; profile_path: string | null }[];
  };
  videos?: {
    results: { id: string; key: string; name: string; site: string; type: string }[];
  };
  similar?: { results: Movie[] };
  recommendations?: { results: Movie[] };
}

export interface Genre {
  id: number;
  name: string;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  still_path: string | null;
  air_date: string;
  vote_average: number;
  runtime: number | null;
}

export interface SeasonDetail {
  id: number;
  name: string;
  season_number: number;
  episodes: Episode[];
  poster_path: string | null;
  overview: string;
  air_date: string;
}

export interface TVSeasonInfo {
  season_number: number;
  name: string;
  episode_count: number;
  poster_path: string | null;
}

export interface TVDetail extends MovieDetail {
  seasons?: TVSeasonInfo[];
}

const genreMap: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
  10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western',
  10759: 'Action & Adventure', 10762: 'Kids', 10763: 'News', 10764: 'Reality',
  10765: 'Sci-Fi & Fantasy', 10766: 'Soap', 10767: 'Talk', 10768: 'War & Politics',
};

const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_PREFIX = 'tmdb-cache:';
const memoryCache = new Map<string, { expiresAt: number; payload: unknown }>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function buildCacheKey(endpoint: string, params: Record<string, string>): string {
  const query = new URLSearchParams();
  query.set('language', 'en-US');
  Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([k, v]) => query.set(k, v));
  return `${endpoint}?${query.toString()}`;
}

function readSessionCache<T>(cacheKey: string, now: number): T | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.sessionStorage.getItem(`${CACHE_PREFIX}${cacheKey}`);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as { expiresAt: number; payload: T };
    if (parsed.expiresAt <= now) {
      window.sessionStorage.removeItem(`${CACHE_PREFIX}${cacheKey}`);
      return null;
    }

    return parsed.payload;
  } catch {
    return null;
  }
}

function writeSessionCache<T>(cacheKey: string, payload: T, expiresAt: number): void {
  if (typeof window === 'undefined') return;

  try {
    window.sessionStorage.setItem(
      `${CACHE_PREFIX}${cacheKey}`,
      JSON.stringify({ expiresAt, payload })
    );
  } catch {
    // Ignore storage failures (quota/private mode) and continue without persistence.
  }
}

export function getGenreName(id: number): string {
  return genreMap[id] || 'Unknown';
}

async function fetchTMDB<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const cacheKey = buildCacheKey(endpoint, params);
  const now = Date.now();

  const memoryHit = memoryCache.get(cacheKey);
  if (memoryHit && memoryHit.expiresAt > now) {
    return memoryHit.payload as T;
  }

  const sessionHit = readSessionCache<T>(cacheKey, now);
  if (sessionHit) {
    memoryCache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, payload: sessionHit });
    return sessionHit;
  }

  const pending = inFlightRequests.get(cacheKey);
  if (pending) {
    return pending as Promise<T>;
  }

  const request = (async () => {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('language', 'en-US');
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB Error: ${res.status}`);
    const payload = await res.json() as T;
    const expiresAt = Date.now() + CACHE_TTL_MS;
    memoryCache.set(cacheKey, { expiresAt, payload });
    writeSessionCache(cacheKey, payload, expiresAt);
    return payload;
  })();

  inFlightRequests.set(cacheKey, request as Promise<unknown>);

  try {
    return await request;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

export const tmdb = {
  trending: (mediaType: string = 'all', timeWindow: string = 'week') =>
    fetchTMDB<{ results: Movie[] }>(`/trending/${mediaType}/${timeWindow}`),

  popularMovies: (page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>('/movie/popular', { page: String(page) }),

  topRatedMovies: (page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>('/movie/top_rated', { page: String(page) }),

  upcomingMovies: (page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>('/movie/upcoming', { page: String(page) }),

  nowPlayingMovies: (page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>('/movie/now_playing', { page: String(page) }),

  popularTV: (page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>('/tv/popular', { page: String(page) }),

  topRatedTV: (page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>('/tv/top_rated', { page: String(page) }),

  airingTodayTV: (page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>('/tv/airing_today', { page: String(page) }),

  movieDetails: (id: number) =>
    fetchTMDB<MovieDetail>(`/movie/${id}`, { append_to_response: 'credits,videos,similar,recommendations' }),

  tvDetails: (id: number) =>
    fetchTMDB<MovieDetail>(`/tv/${id}`, { append_to_response: 'credits,videos,similar,recommendations' }),

  search: (query: string, page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number; total_results: number }>('/search/multi', { query, page: String(page) }),

  discover: (mediaType: string, params: Record<string, string> = {}) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>(`/discover/${mediaType}`, params),

  movieGenres: () =>
    fetchTMDB<{ genres: Genre[] }>('/genre/movie/list'),

  tvGenres: () =>
    fetchTMDB<{ genres: Genre[] }>('/genre/tv/list'),

  tvSeasonDetails: (tvId: number, seasonNumber: number) =>
    fetchTMDB<SeasonDetail>(`/tv/${tvId}/season/${seasonNumber}`),

  countries: () =>
    fetchTMDB<{ results?: Country[]; iso_3166_1?: string }[]>('/configuration/countries').then(data =>
      Array.isArray(data) ? data as unknown as Country[] : []
    ),

  discoverByCountry: (mediaType: string, countryCode: string, page = 1) =>
    fetchTMDB<{ results: Movie[]; total_pages: number }>(`/discover/${mediaType}`, {
      with_origin_country: countryCode,
      page: String(page),
      sort_by: 'popularity.desc',
    }),
};

export interface Country {
  iso_3166_1: string;
  english_name: string;
  native_name: string;
}

export function imgUrl(path: string | null, size: string = 'w500'): string {
  if (!path) return 'https://via.placeholder.com/500x750/1a1a2e/e0e0e0?text=No+Image';
  return `${IMG_BASE}/${size}${path}`;
}

export function backdropUrl(path: string | null, size: string = 'original'): string {
  if (!path) return 'https://via.placeholder.com/1920x1080/1a1a2e/e0e0e0?text=No+Image';
  return `${IMG_BASE}/${size}${path}`;
}

export function getTitle(item: Movie): string {
  return item.title || item.name || 'Untitled';
}

export function getYear(item: Movie): string {
  const date = item.release_date || item.first_air_date;
  return date ? date.split('-')[0] : '';
}

export function getMediaType(item: Movie): 'movie' | 'tv' {
  if (item.media_type === 'tv' || item.first_air_date) return 'tv';
  return 'movie';
}
