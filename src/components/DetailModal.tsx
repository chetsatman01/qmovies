import { useState, useEffect } from 'react';
import { X, Play, Clock, Calendar, Globe, Users } from 'lucide-react';
import { Movie, MovieDetail, tmdb, backdropUrl, imgUrl, getTitle, getYear, getMediaType, getGenreName } from '../utils/tmdb';
import RatingCircle from './RatingCircle';
import ContentCard from './ContentCard';

interface Props {
  movie: Movie;
  onClose: () => void;
  onSelect: (movie: Movie) => void;
  onPlay?: (movie: Movie) => void;
}

export default function DetailModal({ movie, onClose, onSelect, onPlay }: Props) {
  const [details, setDetails] = useState<MovieDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'cast' | 'similar'>('overview');

  useEffect(() => {
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.overflow = 'hidden';
    const mediaType = getMediaType(movie);
    const fetcher = mediaType === 'tv' ? tmdb.tvDetails : tmdb.movieDetails;
    fetcher(movie.id)
      .then(d => { setDetails(d); setLoading(false); })
      .catch(() => setLoading(false));
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.overflow = '';
      window.scrollTo(0, scrollY);
    };
  }, [movie]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const trailer = details?.videos?.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
  const director = details?.credits?.crew.find(c => c.job === 'Director');
  const cast = details?.credits?.cast.slice(0, 12) || [];
  const similar = details?.recommendations?.results.slice(0, 10) || details?.similar?.results.slice(0, 10) || [];

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-fadeIn" onClick={onClose} />

      {/* Modal - full screen on mobile, centered on desktop */}
      <div className="relative w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-5xl sm:mx-4 sm:my-6 md:my-12 overflow-y-auto sm:rounded-3xl bg-surface-800 sm:border sm:border-white/5 shadow-2xl animate-scaleIn hide-scrollbar">
        {/* Close button */}
        <button onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 p-2 sm:p-2 bg-black/60 hover:bg-black/80 rounded-full text-white transition-all backdrop-blur-sm active:scale-90"
          style={{ minWidth: '40px', minHeight: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <X className="w-5 h-5" />
        </button>

        {loading ? (
          <div className="h-80 sm:h-96 flex items-center justify-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
          </div>
        ) : details ? (
          <>
            {/* Hero section */}
            <div className="relative h-[35vh] sm:h-[45vh] md:h-[55vh]">
              <img src={backdropUrl(details.backdrop_path || movie.backdrop_path)} alt={getTitle(movie)}
                className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-800 via-surface-800/50 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-surface-800/80 to-transparent" />

              {/* Poster & Info overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-10 flex gap-4 sm:gap-6 items-end">
                <img
                  src={imgUrl(details.poster_path || movie.poster_path, 'w342')}
                  alt={getTitle(movie)}
                  className="hidden md:block w-32 lg:w-40 rounded-2xl shadow-2xl border-2 border-white/10"
                />
                <div className="flex-1 min-w-0">
                  {details.tagline && (
                    <p className="text-brand-400 text-xs sm:text-sm font-medium mb-1 sm:mb-2 italic line-clamp-1">"{details.tagline}"</p>
                  )}
                  <h2 className="font-display text-xl sm:text-2xl md:text-4xl lg:text-5xl font-black text-white mb-2 sm:mb-3 leading-tight line-clamp-2">
                    {getTitle(details as unknown as Movie) || getTitle(movie)}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                    <RatingCircle rating={details.vote_average || movie.vote_average} size={36} className="sm:hidden" />
                    <RatingCircle rating={details.vote_average || movie.vote_average} size={48} className="hidden sm:inline-flex" />
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-gray-400">
                      {getYear(movie) && (
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" />{getYear(movie)}</span>
                      )}
                      {details.runtime && (
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />{Math.floor(details.runtime / 60)}h {details.runtime % 60}m</span>
                      )}
                      {details.number_of_seasons && (
                        <span className="flex items-center gap-1"><Users className="w-3 h-3 sm:w-3.5 sm:h-3.5" />{details.number_of_seasons} Season{details.number_of_seasons > 1 ? 's' : ''}</span>
                      )}
                      <span className="flex items-center gap-1"><Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5" />{details.original_language?.toUpperCase()}</span>
                    </div>
                  </div>
                  {/* Genres - scrollable on mobile */}
                  <div className="flex gap-1.5 sm:gap-2 mb-3 sm:mb-4 overflow-x-auto hide-scrollbar">
                    {details.genres?.map(g => (
                      <span key={g.id} className="flex-shrink-0 px-2 sm:px-3 py-0.5 sm:py-1 bg-brand-500/15 border border-brand-500/20 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-medium text-brand-300">
                        {g.name}
                      </span>
                    ))}
                  </div>
                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    {onPlay && (
                      <button onClick={() => onPlay(movie)}
                        className="flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-brand-500 to-accent-cyan hover:from-brand-600 hover:to-cyan-600 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm transition-all shadow-lg shadow-brand-500/30 active:scale-95 animate-pulse-glow">
                        <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-white" />
                        Watch Now
                      </button>
                    )}
                    {trailer && (
                      <a href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 sm:gap-2 bg-white/10 hover:bg-white/20 text-white px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm transition-all backdrop-blur-sm border border-white/10 active:scale-95">
                        <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        Trailer
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="px-4 sm:px-6 md:px-10 pt-3 sm:pt-4 border-b border-white/5 sticky top-0 bg-surface-800 z-10">
              <div className="flex gap-0">
                {(['overview', 'cast', 'similar'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium capitalize transition-all border-b-2 ${
                      activeTab === tab
                        ? 'border-brand-500 text-brand-400'
                        : 'border-transparent text-gray-500 hover:text-white'
                    }`}>
                    {tab === 'similar' ? 'More Like This' : tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab content */}
            <div className="px-4 sm:px-6 md:px-10 py-4 sm:py-6 pb-20 sm:pb-6">
              {activeTab === 'overview' && (
                <div className="animate-fadeIn">
                  <p className="text-gray-300 leading-relaxed text-xs sm:text-sm md:text-base mb-4 sm:mb-6">
                    {details.overview || movie.overview}
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    {director && (
                      <div className="glass-light rounded-lg sm:rounded-xl p-3 sm:p-4">
                        <span className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider">Director</span>
                        <p className="text-white font-medium mt-0.5 sm:mt-1 text-xs sm:text-base">{director.name}</p>
                      </div>
                    )}
                    <div className="glass-light rounded-lg sm:rounded-xl p-3 sm:p-4">
                      <span className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider">Status</span>
                      <p className="text-white font-medium mt-0.5 sm:mt-1 text-xs sm:text-base">{details.status}</p>
                    </div>
                    {details.vote_count > 0 && (
                      <div className="glass-light rounded-lg sm:rounded-xl p-3 sm:p-4">
                        <span className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider">Votes</span>
                        <p className="text-white font-medium mt-0.5 sm:mt-1 text-xs sm:text-base">{details.vote_count.toLocaleString()}</p>
                      </div>
                    )}
                    <div className="glass-light rounded-lg sm:rounded-xl p-3 sm:p-4">
                      <span className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider">Genres</span>
                      <p className="text-white font-medium mt-0.5 sm:mt-1 text-xs sm:text-base line-clamp-2">{movie.genre_ids.map(getGenreName).join(', ')}</p>
                    </div>
                  </div>
                  {details.production_companies?.length > 0 && (
                    <div className="mt-4 sm:mt-6">
                      <h4 className="text-xs sm:text-sm text-gray-500 uppercase tracking-wider mb-2 sm:mb-3">Production</h4>
                      <div className="flex flex-wrap gap-2 sm:gap-3">
                        {details.production_companies.map(c => (
                          <div key={c.id} className="glass-light rounded-lg sm:rounded-xl px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm text-gray-300">{c.name}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'cast' && (
                <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 animate-fadeIn">
                  {cast.map(person => (
                    <div key={person.id} className="text-center group">
                      <div className="w-full aspect-square rounded-xl sm:rounded-2xl overflow-hidden bg-surface-700 mb-1.5 sm:mb-2 shadow-lg">
                        {person.profile_path ? (
                          <img src={imgUrl(person.profile_path, 'w185')} alt={person.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">
                            <Users className="w-6 h-6 sm:w-8 sm:h-8" />
                          </div>
                        )}
                      </div>
                      <h4 className="text-[11px] sm:text-sm font-medium text-white line-clamp-1">{person.name}</h4>
                      <p className="text-[10px] sm:text-xs text-gray-500 line-clamp-1 mt-0.5">{person.character}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'similar' && (
                <div className="flex gap-2 sm:gap-4 overflow-x-auto hide-scrollbar pb-4 animate-fadeIn">
                  {similar.map((m, i) => (
                    <ContentCard key={m.id} movie={m} onSelect={(sel) => { onSelect(sel); }} index={i} variant="poster" />
                  ))}
                  {similar.length === 0 && (
                    <p className="text-gray-500 text-xs sm:text-sm">No similar titles found.</p>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="h-80 sm:h-96 flex items-center justify-center text-gray-500 text-sm">
            Failed to load details
          </div>
        )}
      </div>
    </div>
  );
}
