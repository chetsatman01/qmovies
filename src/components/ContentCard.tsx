import { useState, memo } from 'react';
import { Play, Star } from 'lucide-react';
import { Movie, imgUrl, getTitle, getYear, getGenreName } from '../utils/tmdb';
import RatingCircle from './RatingCircle';

interface Props {
  movie: Movie;
  onSelect: (movie: Movie) => void;
  index?: number;
  variant?: 'poster' | 'backdrop' | 'wide';
}

export default memo(function ContentCard({ movie, onSelect, index = 0, variant = 'poster' }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  if (variant === 'wide') {
    return (
      <button
        onClick={() => onSelect(movie)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex-shrink-0 w-[240px] sm:w-[300px] md:w-[400px] h-[135px] sm:h-[170px] md:h-[225px] rounded-xl sm:rounded-2xl overflow-hidden group cursor-pointer card-hover"
        style={{ animationDelay: `${index * 0.05}s` }}
      >
        <img
          src={imgUrl(movie.backdrop_path || movie.poster_path, 'w1280')}
          alt={`Watch ${getTitle(movie)} online free on Qmovies`}
          className={`w-full h-full object-cover transition-all duration-700 ${hovered ? 'scale-110 brightness-50' : 'scale-100'}`}
          onLoad={() => setImgLoaded(true)}
          loading="lazy"
        />
        {!imgLoaded && <div className="absolute inset-0 bg-surface-700 animate-shimmer" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <div className={`absolute bottom-0 left-0 right-0 p-3 sm:p-4 transition-all duration-300 ${hovered ? 'translate-y-0' : 'translate-y-1 sm:translate-y-2'}`}>
          <h3 className="text-white font-semibold text-xs sm:text-sm md:text-base line-clamp-1 sm:line-clamp-2">{getTitle(movie)}</h3>
          <div className="flex items-center gap-2 sm:gap-3 mt-1 sm:mt-1.5 text-[10px] sm:text-xs text-gray-400">
            <span className="flex items-center gap-1 text-yellow-400"><Star className="w-3 h-3 fill-yellow-400" />{(movie.vote_average ?? 0).toFixed(1)}</span>
            <span>{getYear(movie)}</span>
          </div>
        </div>
        {/* Play button overlay - visible on hover (desktop) */}
        <div className={`absolute inset-0 items-center justify-center hidden md:flex transition-opacity duration-300 ${hovered ? 'opacity-100' : 'opacity-0'}`}>
          <div className="p-3 bg-brand-500 rounded-full shadow-xl shadow-brand-500/30">
            <Play className="w-6 h-6 text-white fill-white" />
          </div>
        </div>
      </button>
    );
  }

  if (variant === 'backdrop') {
    return (
      <button
        onClick={() => onSelect(movie)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex-shrink-0 w-[200px] sm:w-[260px] md:w-[320px] h-[115px] sm:h-[150px] md:h-[180px] rounded-xl sm:rounded-2xl overflow-hidden group cursor-pointer card-hover"
        style={{ animationDelay: `${index * 0.05}s` }}
      >
        <img
          src={imgUrl(movie.backdrop_path || movie.poster_path, 'w1280')}
          alt={`${getTitle(movie)} - Stream free on Qmovies`}
          className={`w-full h-full object-cover transition-all duration-700 ${hovered ? 'scale-110 brightness-50' : 'scale-100'}`}
          onLoad={() => setImgLoaded(true)}
          loading="lazy"
        />
        {!imgLoaded && <div className="absolute inset-0 bg-surface-700 animate-shimmer" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 right-2 sm:right-3">
          <h3 className="text-white font-semibold text-xs sm:text-sm line-clamp-1 sm:line-clamp-2">{getTitle(movie)}</h3>
          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-gray-400 sm:hidden">
            <span className="flex items-center gap-1 text-yellow-400"><Star className="w-2.5 h-2.5 fill-yellow-400" />{(movie.vote_average ?? 0).toFixed(1)}</span>
          </div>
        </div>
        <div className={`absolute inset-0 items-center justify-center hidden md:flex transition-opacity duration-300 ${hovered ? 'opacity-100' : 'opacity-0'}`}>
          <div className="p-3 bg-brand-500 rounded-full shadow-xl shadow-brand-500/30">
            <Play className="w-5 h-5 text-white fill-white" />
          </div>
        </div>
      </button>
    );
  }

  // Poster variant
  return (
    <button
      onClick={() => onSelect(movie)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative w-full group cursor-pointer text-left"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="relative rounded-xl sm:rounded-2xl overflow-hidden card-hover shadow-lg shadow-black/30 aspect-[2/3]">
        <img
          src={imgUrl(movie.poster_path, 'w780')}
          alt={`${getTitle(movie)} poster - Qmovies`}
          className={`w-full h-full object-cover transition-all duration-700 ${hovered ? 'scale-110 brightness-75' : 'scale-100'}`}
          onLoad={() => setImgLoaded(true)}
          loading="lazy"
        />
        {!imgLoaded && <div className="absolute inset-0 bg-surface-700 animate-shimmer" />}

        {/* Rating badge */}
        <div className="absolute top-1 right-1 sm:top-2 sm:right-2">
          <RatingCircle rating={movie.vote_average} size={26} className="sm:hidden" />
          <RatingCircle rating={movie.vote_average} size={36} className="hidden sm:inline-flex" />
        </div>

        {/* Hover overlay - desktop only */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-300 hidden md:block ${hovered ? 'opacity-100' : 'opacity-0'}`}>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <div className="p-3 bg-brand-500 rounded-full shadow-xl shadow-brand-500/30 transform transition-transform hover:scale-110">
              <Play className="w-5 h-5 text-white fill-white" />
            </div>
          </div>
          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex flex-wrap gap-1">
              {(movie.genre_ids ?? []).slice(0, 2).map(id => (
                <span key={id} className="px-1.5 py-0.5 bg-white/10 rounded text-[10px] text-gray-300">
                  {getGenreName(id)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Info below card */}
      <div className="mt-1.5 sm:mt-2.5 px-0.5">
        <h3 className="text-white text-xs sm:text-xs md:text-sm font-medium line-clamp-1 sm:line-clamp-2 group-hover:text-brand-400 transition-colors">
          {getTitle(movie)}
        </h3>
        <div className="flex items-center gap-2 mt-0.5 text-[10px] sm:text-[11px] text-gray-500">
          <span>{getYear(movie)}</span>
        </div>
      </div>
    </button>
  );
});
