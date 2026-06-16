import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Bookmark, Star, ChevronLeft, ChevronRight, Calendar, Volume2, VolumeX, LogIn, X } from 'lucide-react';
import { Movie, backdropUrl, getTitle, getYear, getGenreName, getMediaType } from '../utils/tmdb';
import { tmdb } from '../utils/tmdb';

interface Props {
  movies: Movie[];
  onSelect: (movie: Movie) => void;
  onPlay?: (movie: Movie) => void;
}

export default function Hero({ movies, onSelect, onPlay }: Props) {
  const [current, setCurrent] = useState(0);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [trailerLoaded, setTrailerLoaded] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const items = movies.slice(0, 8);

  const goTo = useCallback((idx: number) => {
    if (!items.length) return;
    const normalized = ((idx % items.length) + items.length) % items.length;
    setTransitioning(true);
    setShowTrailer(false);
    setTrailerKey(null);
    setTrailerLoaded(false);
    setTimeout(() => {
      setCurrent(normalized);
      setTransitioning(false);
    }, 400);
  }, [items.length]);

  // Fetch trailer for the current movie
  useEffect(() => {
    if (!items.length) return;
    const movie = items[current];
    const mediaType = getMediaType(movie);
    let cancelled = false;

    const fetchTrailer = async () => {
      try {
        const details = mediaType === 'tv'
          ? await tmdb.tvDetails(movie.id)
          : await tmdb.movieDetails(movie.id);

        if (cancelled) return;

        const videos = details.videos?.results || [];
        // Prefer official YouTube trailers, then teasers
        const trailer =
          videos.find(v => v.site === 'YouTube' && v.type === 'Trailer') ||
          videos.find(v => v.site === 'YouTube' && v.type === 'Teaser') ||
          videos.find(v => v.site === 'YouTube');

        if (trailer) {
          setTrailerKey(trailer.key);
        }
      } catch {
        // Silently fail — backdrop image will be used
      }
    };

    fetchTrailer();
    return () => { cancelled = true; };
  }, [current, items]);

  // Show trailer immediately when trailer key is available
  useEffect(() => {
    if (!trailerKey) return;
    setShowTrailer(true);
  }, [trailerKey]);

  // Auto-slide to next movie every 5 seconds
  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => {
      goTo((current + 1) % items.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [current, items.length, goTo]);

  // Toggle mute via YouTube postMessage API
  const toggleMute = useCallback(() => {
    if (iframeRef.current?.contentWindow) {
      const command = isMuted ? 'unMute' : 'mute';
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: command, args: [] }),
        '*'
      );
      setIsMuted(!isMuted);
    }
  }, [isMuted]);

  // Swipe support for mobile
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const minSwipe = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const onTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;
    const distance = touchStart - touchEnd;
    if (Math.abs(distance) > minSwipe) {
      if (distance > 0) {
        goTo((current + 1) % items.length);
      } else {
        goTo((current - 1 + items.length) % items.length);
      }
    }
  };

  if (!items.length) return (
    <section className="relative h-[65vh] sm:h-[75vh] md:h-[85vh] lg:h-[90vh] overflow-hidden bg-surface-800">
      {/* Shimmer background */}
      <div className="absolute inset-0 animate-shimmer bg-surface-700" />
      <div className="hero-gradient absolute inset-0" />
      <div className="hero-gradient-bottom absolute inset-0" />
      {/* Skeleton content */}
      <div className="relative z-10 h-full flex items-end pb-16 sm:pb-20 md:pb-28 lg:pb-32 px-4 sm:px-6 md:px-16">
        <div className="max-w-2xl w-full space-y-4">
          <div className="flex gap-2">
            <div className="h-6 w-20 bg-white/5 rounded-lg animate-pulse" />
            <div className="h-6 w-24 bg-white/5 rounded-lg animate-pulse" />
          </div>
          <div className="h-12 sm:h-16 md:h-20 w-3/4 bg-white/5 rounded-xl animate-pulse" />
          <div className="flex gap-3">
            <div className="h-5 w-16 bg-white/5 rounded animate-pulse" />
            <div className="h-5 w-16 bg-white/5 rounded animate-pulse" />
            <div className="h-5 w-20 bg-white/5 rounded animate-pulse" />
          </div>
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-36 bg-brand-500/20 rounded-xl animate-pulse" />
            <div className="h-12 w-36 bg-white/5 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  );
  const movie = items[current];

  // YouTube embed URL with autoplay, mute, and API control
  const youtubeEmbedUrl = trailerKey
    ? `https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&modestbranding=1&loop=1&playlist=${trailerKey}&enablejsapi=1&origin=${window.location.origin}&playsinline=1&iv_load_policy=3&disablekb=1&fs=0`
    : null;

  return (
    <section
      aria-label="Featured content on Qmovies"
      className="relative h-[65vh] sm:h-[75vh] md:h-[85vh] lg:h-[90vh] overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Background Image — fades out once trailer is loaded */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${transitioning ? 'opacity-0' : (showTrailer && trailerLoaded) ? 'opacity-0' : 'opacity-100'}`}>
        <img
          src={backdropUrl(movie.backdrop_path, 'original')}
          alt={getTitle(movie)}
          className="w-full h-full object-cover object-center"
          loading="eager"
          fetchPriority="high"
        />
        <div className="hero-gradient absolute inset-0" />
        <div className="hero-gradient-bottom absolute inset-0" />
      </div>

      {/* YouTube Trailer Overlay */}
      {showTrailer && youtubeEmbedUrl && (
        <div
          className="absolute inset-0 z-[1]"
          style={{
            opacity: trailerLoaded ? 1 : 0,
            transition: 'opacity 1s ease-in-out',
          }}
        >
          {/* Full-cover iframe — minimal scale to avoid blurriness */}
          <div className="absolute inset-0 overflow-hidden">
            <iframe
              ref={iframeRef}
              src={youtubeEmbedUrl}
              title={`${getTitle(movie)} Trailer`}
              className="absolute pointer-events-none"
              style={{
                top: '50%',
                left: '50%',
                width: '100vw',
                height: '56.25vw', /* 16:9 aspect ratio */
                minHeight: '100vh',
                minWidth: '177.78vh', /* 16:9 inverse */
                transform: 'translate(-50%, -50%)',
                border: 'none',
              }}
              allow="autoplay; encrypted-media; accelerometer; gyroscope; picture-in-picture"
              allowFullScreen={false}
              onLoad={() => setTrailerLoaded(true)}
            />
          </div>
          {/* Lighter gradients so video stays clear & visible */}
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(to right, rgba(10,10,15,0.75) 0%, rgba(10,10,15,0.25) 25%, transparent 55%)'
          }} />
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(to top, rgba(10,10,15,0.95) 0%, rgba(10,10,15,0.3) 18%, transparent 45%)'
          }} />
        </div>
      )}

      {/* Mute/Unmute Button */}
      {showTrailer && trailerLoaded && (
        <button
          onClick={toggleMute}
          className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 md:bottom-8 md:right-8 z-30 p-2.5 sm:p-3 bg-black/50 hover:bg-black/70 backdrop-blur-md rounded-full text-white/80 hover:text-white transition-all duration-300 border border-white/10 hover:border-white/20 group"
          aria-label={isMuted ? 'Unmute trailer' : 'Mute trailer'}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" />
          ) : (
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" />
          )}
        </button>
      )}

      {/* Ambient glow - hidden on mobile for performance */}
      <div className="hidden md:block absolute bottom-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-[120px] pointer-events-none z-[2]" />
      <div className="hidden md:block absolute top-1/3 right-1/4 w-64 h-64 bg-accent-cyan/5 rounded-full blur-[100px] pointer-events-none z-[2]" />

      {/* Content */}
      <div className="relative z-10 h-full flex items-end pb-16 sm:pb-20 md:items-center md:pb-0 md:pt-16 px-4 sm:px-6 md:px-16">
        <div className="w-full">
          <div className={`max-w-full transition-all duration-500 ${transitioning ? 'opacity-0 translate-y-8' : 'opacity-100 translate-y-0'}`}>
            {/* Tags */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4">
              <span className="px-2 sm:px-3 py-0.5 sm:py-1 bg-brand-500/90 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white">
                Featured
              </span>
              {showTrailer && trailerLoaded && (
                <span className="px-2 sm:px-3 py-0.5 sm:py-1 bg-red-600/90 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                  Trailer
                </span>
              )}
              {(movie.genre_ids ?? []).slice(0, 2).map(id => (
                <span key={id} className="px-2 sm:px-3 py-0.5 sm:py-1 bg-white/10 backdrop-blur-sm rounded-md sm:rounded-lg text-[10px] sm:text-xs font-medium text-gray-300 border border-white/5">
                  {getGenreName(id)}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="font-display text-xl sm:text-2xl md:text-4xl lg:text-5xl font-black text-white mb-2 sm:mb-3 md:mb-4 leading-tight tracking-tight drop-shadow-lg whitespace-nowrap overflow-hidden text-ellipsis">
              {getTitle(movie)}
            </h1>

            {/* Meta row */}
            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6 text-xs sm:text-sm">
              <div className="flex items-center gap-1 sm:gap-1.5 text-yellow-400">
                <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-yellow-400" />
                <span className="font-bold">{(movie.vote_average ?? 0).toFixed(1)}</span>
              </div>
              {getYear(movie) && (
                <div className="flex items-center gap-1 sm:gap-1.5 text-gray-400">
                  <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{getYear(movie)}</span>
                </div>
              )}
              <span className="px-1.5 sm:px-2 py-0.5 border border-gray-600 rounded text-[10px] sm:text-xs text-gray-400 uppercase">
                {movie.media_type === 'tv' ? 'Series' : 'Movie'}
              </span>
            </div>
          </div>

          {/* Buttons + Dots row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <button onClick={() => onSelect(movie)}
                className="flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-brand-500 to-accent-cyan hover:from-brand-600 hover:to-cyan-600 text-white px-4 sm:px-6 md:px-8 py-2.5 sm:py-3 md:py-3.5 rounded-xl font-bold text-xs sm:text-sm md:text-base transition-all duration-300 shadow-xl shadow-brand-500/25 hover:shadow-brand-500/40 active:scale-95">
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
                Watch Now
              </button>
              <button onClick={() => setShowLoginPopup(true)}
                className="flex items-center gap-1.5 sm:gap-2 bg-white/10 hover:bg-white/20 text-white px-4 sm:px-6 md:px-8 py-2.5 sm:py-3 md:py-3.5 rounded-xl font-semibold text-xs sm:text-sm md:text-base transition-all duration-300 backdrop-blur-sm border border-white/10 hover:border-white/20 active:scale-95">
                <Bookmark className="w-4 h-4 sm:w-5 sm:h-5" />
                Add to List
              </button>
            </div>

            {/* Dot indicators - inline with buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {items.map((_, i) => (
                <button key={i} onClick={() => goTo(i)}
                  className={`transition-all duration-300 rounded-full ${i === current
                      ? 'w-6 sm:w-8 h-2 bg-brand-500 shadow-lg shadow-brand-500/50'
                      : 'w-2 h-2 bg-white/30 hover:bg-white/50'
                    }`}
                  style={{ minWidth: '8px', minHeight: '8px' }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation arrows - desktop only */}
      <button onClick={() => goTo((current - 1 + items.length) % items.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-black/40 hover:bg-black/60 rounded-full text-white/70 hover:text-white transition-all backdrop-blur-sm hidden md:block">
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button onClick={() => goTo((current + 1) % items.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-black/40 hover:bg-black/60 rounded-full text-white/70 hover:text-white transition-all backdrop-blur-sm hidden md:block">
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Login Popup Modal */}
      {showLoginPopup && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center" onClick={() => setShowLoginPopup(false)}>
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md animate-fadeIn" />
          {/* Modal */}
          <div
            className="relative z-10 w-[90%] max-w-sm bg-surface-800 border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-2xl animate-scaleIn text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setShowLoginPopup(false)}
              className="absolute top-3 right-3 p-1.5 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon */}
            <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-brand-500/20 to-accent-cyan/20 rounded-full flex items-center justify-center mb-4 sm:mb-5 border border-brand-500/20">
              <Bookmark className="w-7 h-7 sm:w-9 sm:h-9 text-brand-400" />
            </div>

            {/* Title */}
            <h3 className="font-display text-lg sm:text-xl font-bold text-white mb-2">
              Please Login
            </h3>

            {/* Description */}
            <p className="text-gray-400 text-xs sm:text-sm mb-6 leading-relaxed">
              Login to add movies and TV shows to your personal watchlist and never miss out.
            </p>

            {/* Login Button */}
            <a
              href="https://pro.qmovies.net"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full bg-gradient-to-r from-brand-500 to-accent-cyan hover:from-brand-600 hover:to-cyan-600 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 active:scale-95"
            >
              <LogIn className="w-4 h-4 sm:w-5 sm:h-5" />
              Login
            </a>

            {/* Subtle note */}
            <p className="text-gray-600 text-[10px] sm:text-xs mt-4">
              You'll be redirected to pro.qmovies.net
            </p>
          </div>
        </div>
      )}

    </section>
  );
}
