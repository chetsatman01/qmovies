import { useState, useEffect, useRef, useCallback } from 'react';
import { tmdb, Movie, Genre } from '../utils/tmdb';
import ContentCard from './ContentCard';
import { Loader2, Sparkles, Film, Tv } from 'lucide-react';

interface Props {
  onSelect: (movie: Movie) => void;
}

const genreIcons: Record<string, string> = {
  Action: '💥', Adventure: '🗺️', Animation: '🎨', Comedy: '😂', Crime: '🔪',
  Documentary: '📹', Drama: '🎭', Family: '👨‍👩‍👧‍👦', Fantasy: '🧙', History: '📜',
  Horror: '👻', Music: '🎵', Mystery: '🔍', Romance: '💕', 'Science Fiction': '🚀',
  'TV Movie': '📺', Thriller: '😱', War: '⚔️', Western: '🤠',
  'Action & Adventure': '💥', Kids: '🧒', News: '📰', Reality: '🌍',
  'Sci-Fi & Fantasy': '🚀', Soap: '🧼', Talk: '🎙️', 'War & Politics': '⚔️',
};

export default function GenrePage({ onSelect }: Props) {
  const [movieGenres, setMovieGenres] = useState<Genre[]>([]);
  const [tvGenres, setTvGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);
  const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie');
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    Promise.all([tmdb.movieGenres(), tmdb.tvGenres()]).then(([mg, tg]) => {
      setMovieGenres(mg.genres);
      setTvGenres(tg.genres);
      setLoading(false);
    });
  }, []);

  const genres = mediaType === 'movie' ? movieGenres : tvGenres;

  const fetchGenreResults = (genre: Genre, type: 'movie' | 'tv', p: number) => {
    setResultsLoading(true);
    tmdb.discover(type, { with_genres: String(genre.id), page: String(p), sort_by: 'popularity.desc' })
      .then(res => {
        setResults(prev => p === 1 ? res.results : [...prev, ...res.results]);
        setTotalPages(Math.min(res.total_pages, 20));
        setResultsLoading(false);
      });
  };

  const handleGenreClick = (genre: Genre) => {
    setSelectedGenre(genre);
    setPage(1);
    setResults([]);
    fetchGenreResults(genre, mediaType, 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMediaTypeSwitch = (type: 'movie' | 'tv') => {
    setMediaType(type);
    setSelectedGenre(null);
    setResults([]);
    setPage(1);
  };

  const loadMore = useCallback(() => {
    if (selectedGenre && page < totalPages && !resultsLoading) {
      const next = page + 1;
      setPage(next);
      fetchGenreResults(selectedGenre, mediaType, next);
    }
  }, [selectedGenre, page, totalPages, resultsLoading, mediaType]);

  // Infinite scroll observer
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: '400px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  if (loading) {
    return (
      <div className="pt-28 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="pt-16 sm:pt-20 md:pt-28">
      {/* Header */}
      <div className="px-3 sm:px-4 md:px-16 mb-6 sm:mb-8">
        <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="p-2 sm:p-3 bg-gradient-to-br from-brand-500/20 to-purple-500/20 rounded-xl sm:rounded-2xl">
            <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-brand-400" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-3xl md:text-4xl font-black text-white">Browse by Genre</h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-0.5 sm:mt-1">Find your favorite type of entertainment</p>
          </div>
        </div>

        {/* Media type toggle */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => handleMediaTypeSwitch('movie')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
              mediaType === 'movie'
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4" />
            Movies
          </button>
          <button
            onClick={() => handleMediaTypeSwitch('tv')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
              mediaType === 'tv'
                ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Tv className="w-4 h-4" />
            TV Shows
          </button>
        </div>

        {/* Genre grid */}
        {!selectedGenre && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 md:gap-4 animate-fadeIn">
            {genres.map((genre, i) => (
              <button
                key={genre.id}
                onClick={() => handleGenreClick(genre)}
                className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 bg-gradient-to-br from-surface-600/80 to-surface-700/80 border border-white/5 hover:border-brand-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-brand-500/10 hover:scale-[1.03] text-left animate-fadeInUp"
                style={{ animationDelay: `${i * 0.03}s` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-brand-500/0 to-purple-500/0 group-hover:from-brand-500/10 group-hover:to-purple-500/10 transition-all duration-500" />
                <span className="text-2xl sm:text-3xl mb-2 block">{genreIcons[genre.name] || '🎬'}</span>
                <h3 className="text-white text-sm sm:text-base font-semibold relative z-10">{genre.name}</h3>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected genre results */}
      {selectedGenre && (
        <div className="px-3 sm:px-4 md:px-16 animate-fadeIn">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <button
              onClick={() => { setSelectedGenre(null); setResults([]); }}
              className="px-3 py-1.5 sm:px-4 sm:py-2 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white text-sm font-medium transition-all"
            >
              ← All Genres
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl">{genreIcons[selectedGenre.name] || '🎬'}</span>
              <h2 className="font-display text-lg sm:text-2xl md:text-3xl font-bold text-white">{selectedGenre.name}</h2>
              <span className="text-gray-500 text-xs sm:text-sm">
                {mediaType === 'movie' ? 'Movies' : 'TV Shows'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-4 md:gap-6">
            {results.map((movie, i) => (
              <div key={`${movie.id}-${i}`} className="animate-fadeInUp" style={{ animationDelay: `${(i % 20) * 0.03}s` }}>
                <ContentCard movie={movie} onSelect={onSelect} index={i} />
              </div>
            ))}
          </div>

          {resultsLoading && (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-7 h-7 text-brand-500 animate-spin" />
            </div>
          )}

          {/* Infinite scroll sentinel */}
          {page < totalPages && results.length > 0 && (
            <div ref={sentinelRef} className="flex items-center justify-center py-10">
              <Loader2 className="w-7 h-7 text-brand-500 animate-spin" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
