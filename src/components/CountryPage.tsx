import { useState, useEffect, useRef, useCallback } from 'react';
import { tmdb, Movie } from '../utils/tmdb';
import ContentCard from './ContentCard';
import { Loader2, Globe, Film, Tv } from 'lucide-react';

interface Props {
  onSelect: (movie: Movie) => void;
}

interface CountryOption {
  code: string;
  name: string;
  flag: string;
}

const popularCountries: CountryOption[] = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'CN', name: 'China', flag: '🇨🇳' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' },
  { code: 'HK', name: 'Hong Kong', flag: '🇭🇰' },
];

export default function CountryPage({ onSelect }: Props) {
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
  const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie');
  const [results, setResults] = useState<Movie[]>([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchCountryResults = (country: CountryOption, type: 'movie' | 'tv', p: number) => {
    setResultsLoading(true);
    tmdb.discoverByCountry(type, country.code, p).then(res => {
      setResults(prev => p === 1 ? res.results : [...prev, ...res.results]);
      setTotalPages(Math.min(res.total_pages, 20));
      setResultsLoading(false);
    });
  };

  const handleCountryClick = (country: CountryOption) => {
    setSelectedCountry(country);
    setPage(1);
    setResults([]);
    fetchCountryResults(country, mediaType, 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMediaTypeSwitch = (type: 'movie' | 'tv') => {
    setMediaType(type);
    if (selectedCountry) {
      setPage(1);
      setResults([]);
      fetchCountryResults(selectedCountry, type, 1);
    }
  };

  const loadMore = useCallback(() => {
    if (selectedCountry && page < totalPages && !resultsLoading) {
      const next = page + 1;
      setPage(next);
      fetchCountryResults(selectedCountry, mediaType, next);
    }
  }, [selectedCountry, page, totalPages, resultsLoading, mediaType]);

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

  return (
    <div className="pt-16 sm:pt-20 md:pt-28">
      {/* Header */}
      <div className="px-3 sm:px-4 md:px-16 mb-6 sm:mb-8">
        <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="p-2 sm:p-3 bg-gradient-to-br from-cyan-500/20 to-green-500/20 rounded-xl sm:rounded-2xl">
            <Globe className="w-6 h-6 sm:w-8 sm:h-8 text-cyan-400" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-3xl md:text-4xl font-black text-white">Browse by Country</h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-0.5 sm:mt-1">Explore entertainment from around the world</p>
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

        {/* Country grid */}
        {!selectedCountry && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 md:gap-4 animate-fadeIn">
            {popularCountries.map((country, i) => (
              <button
                key={country.code}
                onClick={() => handleCountryClick(country)}
                className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-surface-600/80 to-surface-700/80 border border-white/5 hover:border-cyan-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10 hover:scale-[1.03] text-left animate-fadeInUp"
                style={{ animationDelay: `${i * 0.03}s` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 to-green-500/0 group-hover:from-cyan-500/10 group-hover:to-green-500/10 transition-all duration-500" />
                <span className="text-3xl sm:text-4xl mb-2 block">{country.flag}</span>
                <h3 className="text-white text-sm sm:text-base font-semibold relative z-10">{country.name}</h3>
                <p className="text-gray-500 text-xs mt-0.5">{country.code}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected country results */}
      {selectedCountry && (
        <div className="px-3 sm:px-4 md:px-16 animate-fadeIn">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <button
              onClick={() => { setSelectedCountry(null); setResults([]); }}
              className="px-3 py-1.5 sm:px-4 sm:py-2 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white text-sm font-medium transition-all"
            >
              ← All Countries
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl">{selectedCountry.flag}</span>
              <h2 className="font-display text-lg sm:text-2xl md:text-3xl font-bold text-white">{selectedCountry.name}</h2>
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

          {!resultsLoading && results.length === 0 && (
            <div className="text-center py-16 sm:py-20">
              <Globe className="w-12 h-12 sm:w-16 sm:h-16 text-gray-700 mx-auto mb-3 sm:mb-4" />
              <p className="text-gray-500 text-base sm:text-lg">No results found</p>
              <p className="text-gray-600 text-xs sm:text-sm mt-1">Try switching between Movies and TV Shows</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
