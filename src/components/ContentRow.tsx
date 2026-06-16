import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '../utils/tmdb';
import ContentCard from './ContentCard';

interface Props {
  title: string;
  subtitle?: string;
  movies: Movie[];
  onSelect: (movie: Movie) => void;
  variant?: 'poster' | 'backdrop' | 'wide';
  gradient?: string;
  layout?: 'horizontal' | 'vertical';
}

export default function ContentRow({ title, subtitle, movies, onSelect, variant = 'poster', gradient, layout = 'horizontal' }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
    setTimeout(checkScroll, 400);
  };

  // Vertical layout - return grid layout
  if (layout === 'vertical') {
    return (
      <section className="relative py-4 sm:py-6 md:py-8">
        {/* Section header */}
        <div className="px-3 sm:px-4 md:px-16 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 sm:gap-3">
            {gradient && <div className={`w-1 h-6 sm:h-8 rounded-full bg-gradient-to-b ${gradient}`} />}
            <div>
              <h2 className="font-display text-base sm:text-xl md:text-2xl font-bold text-white">{title}</h2>
              {subtitle && <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
        </div>

        {/* Grid container */}
        <div className="px-3 sm:px-4 md:px-16">
          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-2 sm:gap-3 md:gap-4">
            {movies.map((movie, i) => (
              <div key={movie.id} className="animate-fadeInUp" style={{ animationDelay: `${(i % 20) * 0.03}s` }}>
                <ContentCard movie={movie} onSelect={onSelect} variant={variant} index={i} />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!movies.length) return (
    <section className="relative py-3 sm:py-4 md:py-6">
      <div className="px-3 sm:px-4 md:px-16 mb-2.5 sm:mb-4">
        <div className="h-5 w-40 bg-white/5 rounded animate-pulse" />
      </div>
      <div className="flex gap-2 sm:gap-3 px-3 sm:px-4 md:px-16 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex-shrink-0 w-28 sm:w-36 md:w-44 aspect-[2/3] bg-white/5 rounded-lg animate-pulse" />
        ))}
      </div>
    </section>
  );

  return (
    <section className="relative py-3 sm:py-4 md:py-6">
      {/* Section header */}
      <div className="px-3 sm:px-4 md:px-16 mb-2.5 sm:mb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          {gradient && <div className={`w-1 h-6 sm:h-8 rounded-full bg-gradient-to-b ${gradient}`} />}
          <div>
            <h2 className="font-display text-base sm:text-xl md:text-2xl font-bold text-white">{title}</h2>
            {subtitle && <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
        </div>
      </div>

      {/* Scroll container */}
      <div className="relative group">
        {/* Left arrow - always visible on desktop when scrollable */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-1 md:left-4 top-1/2 -translate-y-1/2 z-10 p-1.5 sm:p-2 bg-black/70 hover:bg-brand-500 rounded-full text-white transition-all shadow-xl backdrop-blur-sm hidden sm:block sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        )}

        {/* Right arrow */}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-1 md:right-4 top-1/2 -translate-y-1/2 z-10 p-1.5 sm:p-2 bg-black/70 hover:bg-brand-500 rounded-full text-white transition-all shadow-xl backdrop-blur-sm hidden sm:block sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        )}

        {/* Cards */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex gap-2 sm:gap-3 md:gap-4 overflow-x-auto hide-scrollbar px-3 sm:px-4 md:px-16 pb-2 sm:pb-4"
        >
          {movies.map((movie, idx) => (
            <div key={movie.id} className={`flex-shrink-0 ${variant === 'poster' ? 'w-[120px] sm:w-[140px] md:w-[185px]' : variant === 'backdrop' ? 'w-[200px] sm:w-[260px] md:w-[320px]' : 'w-[240px] sm:w-[300px] md:w-[400px]'}`}>
              <ContentCard movie={movie} onSelect={onSelect} index={idx} variant={variant} />
            </div>
          ))}
        </div>

        {/* Fade edges - subtle on mobile */}
        {canScrollLeft && <div className="absolute top-0 left-0 bottom-0 w-6 sm:w-12 md:w-16 bg-gradient-to-r from-surface-900 to-transparent pointer-events-none z-[5]" />}
        {canScrollRight && <div className="absolute top-0 right-0 bottom-0 w-6 sm:w-12 md:w-16 bg-gradient-to-l from-surface-900 to-transparent pointer-events-none z-[5]" />}
      </div>
    </section>
  );
}
