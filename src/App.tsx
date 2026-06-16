import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { tmdb, Movie } from './utils/tmdb';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ContentRow from './components/ContentRow';
import ContentCard from './components/ContentCard';
import { Search as SearchIcon, Film, Tv, X, Loader2 } from 'lucide-react';

const DetailModal = lazy(() => import('./components/DetailModal'));
const PlayerPage = lazy(() => import('./components/PlayerPage'));
const GenrePage = lazy(() => import('./components/GenrePage'));
const CountryPage = lazy(() => import('./components/CountryPage'));

type Section = 'home' | 'movies' | 'tv' | 'trending' | 'search' | 'genres' | 'countries';

interface DataState {
  trending: Movie[];
  trendingToday: Movie[];
  popularMovies: Movie[];
  topRatedMovies: Movie[];
  upcomingMovies: Movie[];
  nowPlaying: Movie[];
  popularTV: Movie[];
  topRatedTV: Movie[];
  airingToday: Movie[];
}

export default function App() {

  const [section, setSection] = useState<Section>('home');
  const [data, setData] = useState<DataState>({
    trending: [], trendingToday: [], popularMovies: [], topRatedMovies: [],
    upcomingMovies: [], nowPlaying: [], popularTV: [], topRatedTV: [], airingToday: [],
  });
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [playerMovie, setPlayerMovie] = useState<Movie | null>(null);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      const [trending, nowPlaying, topRated] = await Promise.allSettled([
        tmdb.trending('all', 'week'),
        tmdb.nowPlayingMovies(),
        tmdb.topRatedMovies(),
      ]);

      if (!active) return;

      setData(prev => ({
        ...prev,
        trending: trending.status === 'fulfilled' ? trending.value.results : prev.trending,
        nowPlaying: nowPlaying.status === 'fulfilled' ? nowPlaying.value.results : prev.nowPlaying,
        topRatedMovies: topRated.status === 'fulfilled' ? topRated.value.results : prev.topRatedMovies,
      }));

      const [trendingToday, popular, upcoming, popTV, topTV, airing] = await Promise.allSettled([
        tmdb.trending('all', 'day'),
        tmdb.popularMovies(),
        tmdb.upcomingMovies(),
        tmdb.popularTV(),
        tmdb.topRatedTV(),
        tmdb.airingTodayTV(),
      ]);

      if (!active) return;

      setData(prev => ({
        ...prev,
        trendingToday: trendingToday.status === 'fulfilled' ? trendingToday.value.results : prev.trendingToday,
        popularMovies: popular.status === 'fulfilled' ? popular.value.results : prev.popularMovies,
        upcomingMovies: upcoming.status === 'fulfilled' ? upcoming.value.results : prev.upcomingMovies,
        popularTV: popTV.status === 'fulfilled' ? popTV.value.results : prev.popularTV,
        topRatedTV: topTV.status === 'fulfilled' ? topTV.value.results : prev.topRatedTV,
        airingToday: airing.status === 'fulfilled' ? airing.value.results : prev.airingToday,
      }));
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setSection('search');
    setSearchLoading(true);
    tmdb.search(query).then(res => {
      setSearchResults(res.results.filter(r => r.media_type !== 'person'));
      setSearchLoading(false);
    }).catch(() => setSearchLoading(false));
  }, []);

  const handleNavigate = useCallback((s: string) => {
    setSection(s as Section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelect = useCallback((movie: Movie) => {
    setSelectedMovie(movie);
  }, []);

  const handlePlay = useCallback((movie: Movie) => {
    setSelectedMovie(null);
    setPlayerMovie(movie);
    document.body.style.overflow = 'hidden';
  }, []);

  const handleClosePlayer = useCallback(() => {
    setPlayerMovie(null);
    document.body.style.overflow = '';
  }, []);



  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar onSearch={handleSearch} onNavigate={handleNavigate} currentSection={section} />



      <main role="main" aria-label="Qmovies - Free Movies and TV Shows Streaming">

        {section === 'home' && (
          <div>
            <Hero movies={data.trending} onSelect={handleSelect} onPlay={handlePlay} />

            <div className="-mt-16 sm:-mt-24 md:-mt-32 relative z-10 space-y-1 sm:space-y-2">
              <ContentRow
                title="🔥 Trending This Week"
                subtitle="Most popular across all platforms"
                movies={data.trending}
                onSelect={handleSelect}
                variant="poster"
                gradient="from-orange-500 to-red-500"
                layout="vertical"
              />
              <ContentRow
                title="🎬 Now Playing"
                subtitle="Currently in cinemas near you"
                movies={data.nowPlaying}
                onSelect={handleSelect}
                variant="poster"
                gradient="from-blue-500 to-cyan-500"
                layout="vertical"
              />
              <ContentRow
                title="⭐ Top Rated Movies"
                subtitle="Critically acclaimed masterpieces"
                movies={data.topRatedMovies}
                onSelect={handleSelect}
                variant="poster"
                gradient="from-yellow-500 to-amber-500"
                layout="vertical"
              />
              <ContentRow
                title="📺 Popular TV Shows"
                subtitle="Binge-worthy series everyone loves"
                movies={data.popularTV}
                onSelect={handleSelect}
                variant="poster"
                gradient="from-purple-500 to-pink-500"
                layout="vertical"
              />
              <ContentRow
                title="🚀 Upcoming Movies"
                subtitle="Coming soon to theaters"
                movies={data.upcomingMovies}
                onSelect={handleSelect}
                variant="poster"
                gradient="from-green-500 to-emerald-500"
                layout="vertical"
              />
              <ContentRow
                title="📡 Airing Today"
                subtitle="Today's TV schedule"
                movies={data.airingToday}
                onSelect={handleSelect}
                variant="poster"
                gradient="from-cyan-500 to-teal-500"
                layout="vertical"
              />
              <ContentRow
                title="🏆 Top Rated TV"
                subtitle="The best series ever made"
                movies={data.topRatedTV}
                onSelect={handleSelect}
                variant="poster"
                gradient="from-rose-500 to-red-500"
                layout="vertical"
              />
              <ContentRow
                title="🌟 Trending Today"
                subtitle="What's hot right now"
                movies={data.trendingToday}
                onSelect={handleSelect}
                variant="poster"
                gradient="from-indigo-500 to-violet-500"
                layout="vertical"
              />
            </div>
          </div>
        )}

        {section === 'movies' && (
          <div className="pt-16 sm:pt-20 md:pt-28">
            <div className="px-3 sm:px-4 md:px-16 mb-4 sm:mb-8">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-brand-500/20 rounded-xl sm:rounded-2xl">
                  <Film className="w-6 h-6 sm:w-8 sm:h-8 text-brand-400" />
                </div>
                <div>
                  <h1 className="font-display text-xl sm:text-3xl md:text-4xl font-black text-white">Movies</h1>
                  <p className="text-gray-500 text-xs sm:text-sm mt-0.5 sm:mt-1">Discover your next favorite film</p>
                </div>
              </div>
            </div>
            <div className="space-y-1 sm:space-y-2">
              <ContentRow title="🎬 Now Playing" movies={data.nowPlaying} onSelect={handleSelect} variant="poster" gradient="from-blue-500 to-cyan-500" layout="vertical" />
              <ContentRow title="🔥 Popular Movies" movies={data.popularMovies} onSelect={handleSelect} variant="poster" gradient="from-orange-500 to-red-500" layout="vertical" />
              <ContentRow title="⭐ Top Rated" movies={data.topRatedMovies} onSelect={handleSelect} variant="poster" gradient="from-yellow-500 to-amber-500" layout="vertical" />
              <ContentRow title="🚀 Upcoming" movies={data.upcomingMovies} onSelect={handleSelect} variant="poster" gradient="from-green-500 to-emerald-500" layout="vertical" />
            </div>
          </div>
        )}

        {section === 'tv' && (
          <div className="pt-16 sm:pt-20 md:pt-28">
            <div className="px-3 sm:px-4 md:px-16 mb-4 sm:mb-8">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-purple-500/20 rounded-xl sm:rounded-2xl">
                  <Tv className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
                </div>
                <div>
                  <h1 className="font-display text-xl sm:text-3xl md:text-4xl font-black text-white">TV Shows</h1>
                  <p className="text-gray-500 text-xs sm:text-sm mt-0.5 sm:mt-1">Endless series to binge-watch</p>
                </div>
              </div>
            </div>
            <div className="space-y-1 sm:space-y-2">
              <ContentRow title="📡 Airing Today" movies={data.airingToday} onSelect={handleSelect} variant="poster" gradient="from-cyan-500 to-teal-500" layout="vertical" />
              <ContentRow title="📺 Popular Shows" movies={data.popularTV} onSelect={handleSelect} variant="poster" gradient="from-purple-500 to-pink-500" layout="vertical" />
              <ContentRow title="🏆 Top Rated Shows" movies={data.topRatedTV} onSelect={handleSelect} variant="poster" gradient="from-rose-500 to-red-500" layout="vertical" />
            </div>
          </div>
        )}

        {section === 'trending' && (
          <div className="pt-16 sm:pt-20 md:pt-28">
            <div className="px-3 sm:px-4 md:px-16 mb-4 sm:mb-8">
              <h1 className="font-display text-xl sm:text-3xl md:text-4xl font-black text-gradient">🔥 Trending Now</h1>
              <p className="text-gray-500 text-xs sm:text-sm mt-1 sm:mt-2">What everyone is watching right now</p>
            </div>
            <div className="px-3 sm:px-4 md:px-16">
              <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-4 md:gap-6">
                {data.trending.map((movie, i) => (
                  <div key={movie.id} className="relative animate-fadeInUp" style={{ animationDelay: `${i * 0.04}s` }}>
                    {i < 10 && (
                      <div className="absolute -left-1 sm:-left-2 -top-1 sm:-top-2 z-10 w-6 h-6 sm:w-8 sm:h-8 bg-brand-500 rounded-md sm:rounded-lg flex items-center justify-center text-white text-[10px] sm:text-sm font-black shadow-lg shadow-brand-500/30">
                        {i + 1}
                      </div>
                    )}
                    <ContentCard movie={movie} onSelect={handleSelect} index={i} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'genres' && (
          <Suspense fallback={<div className="flex items-center justify-center pt-32"><Loader2 className="w-8 h-8 text-brand-500 animate-spin" /></div>}>
            <GenrePage onSelect={handleSelect} />
          </Suspense>
        )}

        {section === 'countries' && (
          <Suspense fallback={<div className="flex items-center justify-center pt-32"><Loader2 className="w-8 h-8 text-brand-500 animate-spin" /></div>}>
            <CountryPage onSelect={handleSelect} />
          </Suspense>
        )}

        {section === 'search' && (
          <div className="pt-16 sm:pt-20 md:pt-28 px-3 sm:px-4 md:px-16">
            <div className="flex items-center justify-between mb-4 sm:mb-8">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                  <SearchIcon className="w-5 h-5 sm:w-6 sm:h-6 text-brand-400 flex-shrink-0" />
                  <h1 className="font-display text-lg sm:text-2xl md:text-3xl font-bold text-white truncate">
                    "{searchQuery}"
                  </h1>
                </div>
                <p className="text-gray-500 text-xs sm:text-sm">{searchResults.length} results found</p>
              </div>
              <button onClick={() => handleNavigate('home')}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all flex-shrink-0 ml-2"
                style={{ minWidth: '40px', minHeight: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {searchLoading ? (
              <div className="flex items-center justify-center py-16 sm:py-20">
                <Loader2 className="w-7 h-7 sm:w-8 sm:h-8 text-brand-500 animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-4 md:gap-6">
                {searchResults.map((movie, i) => (
                  <div key={movie.id} className="animate-fadeInUp" style={{ animationDelay: `${i * 0.03}s` }}>
                    <ContentCard movie={movie} onSelect={handleSelect} index={i} />
                  </div>
                ))}
              </div>
            )}
            {!searchLoading && searchResults.length === 0 && (
              <div className="text-center py-16 sm:py-20">
                <SearchIcon className="w-12 h-12 sm:w-16 sm:h-16 text-gray-700 mx-auto mb-3 sm:mb-4" />
                <p className="text-gray-500 text-base sm:text-lg">No results found</p>
                <p className="text-gray-600 text-xs sm:text-sm mt-1">Try a different search term</p>
              </div>
            )}
          </div>
        )}

      </main>

      {/* SEO-Optimized Footer */}
      <footer className="mt-12 sm:mt-20 border-t border-white/5 bg-surface-800/50" role="contentinfo">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-4 md:px-16 py-8 sm:py-10 md:py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 mb-8">
            {/* Brand */}
            <div className="text-center md:text-left">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-gradient mb-2">Qmovies</h2>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                Qmovies is the best free streaming site to watch movies and TV shows online in HD quality. Discover trending movies, top-rated TV series, and upcoming releases on Qmovies.net — no signup required.
              </p>
            </div>
            {/* Quick Links */}
            <nav aria-label="Footer navigation" className="text-center md:text-left">
              <h3 className="font-display text-sm sm:text-base font-semibold text-white mb-3">Browse Qmovies</h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-gray-500">
                <li><button onClick={() => handleNavigate('home')} className="hover:text-brand-400 transition-colors">Home — Qmovies Streaming</button></li>
                <li><button onClick={() => handleNavigate('movies')} className="hover:text-brand-400 transition-colors">Watch Movies Online Free</button></li>
                <li><button onClick={() => handleNavigate('tv')} className="hover:text-brand-400 transition-colors">Watch TV Shows Online Free</button></li>
                <li><button onClick={() => handleNavigate('trending')} className="hover:text-brand-400 transition-colors">Trending Movies & TV Shows</button></li>
                <li><button onClick={() => handleNavigate('genres')} className="hover:text-brand-400 transition-colors">Browse by Genre</button></li>
                <li><button onClick={() => handleNavigate('countries')} className="hover:text-brand-400 transition-colors">Browse by Country</button></li>
              </ul>
            </nav>
            {/* About */}
            <div className="text-center md:text-left">
              <h3 className="font-display text-sm sm:text-base font-semibold text-white mb-3">About Qmovies</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                Qmovies (Qmovies.net) offers thousands of movies and TV shows in HD. Watch now playing movies, top-rated films, popular TV series, upcoming releases, and airing today shows — all for free on Qmovies.
              </p>
            </div>
          </div>
          <div className="border-t border-white/5 pt-6 flex flex-col items-center text-center gap-2 sm:gap-3 md:flex-row md:justify-between md:text-left">
            <p className="text-gray-600 text-[10px] sm:text-xs">© 2026 Qmovies (Qmovies.net). All rights reserved. Powered by TMDB API.</p>
            <p className="text-gray-700 text-[10px] sm:text-xs">Qmovies — Watch Free Movies & TV Shows Online in HD</p>
          </div>
        </div>
      </footer>

      {/* Detail Modal */}
      {selectedMovie && (
        <Suspense fallback={null}>
          <DetailModal
            movie={selectedMovie}
            onClose={() => setSelectedMovie(null)}
            onSelect={(m) => { setSelectedMovie(null); setTimeout(() => setSelectedMovie(m), 100); }}
            onPlay={handlePlay}
          />
        </Suspense>
      )}

      {/* Player Page */}
      {playerMovie && (
        <Suspense fallback={null}>
          <PlayerPage movie={playerMovie} onBack={handleClosePlayer} />
        </Suspense>
      )}
    </div>
  );
}
