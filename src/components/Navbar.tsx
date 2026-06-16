import { useState, useEffect, useRef, type FormEvent } from 'react';
import { Search, X, Film, Tv, TrendingUp, Home, Sparkles, Globe, Menu, LogIn, Bookmark } from 'lucide-react';

interface Props {
  onSearch: (query: string) => void;
  onNavigate: (section: string) => void;
  currentSection: string;
}

export default function Navbar({ onSearch, onNavigate, currentSection }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && inputRef.current) inputRef.current.focus();
  }, [searchOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setSearchOpen(false);
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'movies', label: 'Movies', icon: Film },
    { id: 'tv', label: 'TV Shows', icon: Tv },
    { id: 'trending', label: 'Trending', icon: TrendingUp },
    { id: 'genres', label: 'Genres', icon: Sparkles },
    { id: 'countries', label: 'Countries', icon: Globe },
  ];

  return (
    <>
      {/* Top bar */}
      <header role="banner">
      <nav aria-label="Main navigation" className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'nav-blur shadow-2xl shadow-black/30' : 'bg-gradient-to-b from-black/90 via-black/70 to-transparent'}`}>
        <div className="max-w-[1600px] mx-auto px-2 sm:px-6 md:px-10">
          <div className="flex items-center justify-between h-16 sm:h-18 md:h-22">
            {/* Logo */}
            <button onClick={() => onNavigate('home')} className="flex items-center gap-2 sm:gap-3 group ml-1 sm:ml-6 md:ml-8" aria-label="Qmovies Home - Watch Free Movies & TV Shows Online" title="Qmovies - Free Movie Streaming">
              <img src="/logo.png" alt="Qmovies Logo" className="h-8 sm:h-10 md:h-12 w-auto object-contain" />
            </button>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-2">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => onNavigate(id)}
                  className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-base font-semibold transition-all duration-300 ${
                    currentSection === id
                      ? 'bg-brand-500/20 text-brand-400 shadow-lg shadow-brand-500/10'
                      : 'text-white hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Search + Hamburger */}
            <div className="flex items-center gap-2">
              {/* Hamburger toggle - mobile only */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden p-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-gray-300 hover:text-white transition-all border border-white/10 hover:border-white/20"
                aria-label="Toggle menu"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              {searchOpen ? (
                <form onSubmit={handleSubmit} className="animate-fadeIn flex items-center">
                  <div className="relative">
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      placeholder="Search..."
                      className="w-40 sm:w-52 md:w-72 bg-surface-700/80 border border-brand-500/30 rounded-xl pl-4 pr-10 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                    />
                    <button type="button" onClick={() => { setSearchOpen(false); setQuery(''); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              ) : (
                <button onClick={() => setSearchOpen(true)}
                  className="p-2.5 sm:p-3 rounded-xl bg-white/10 hover:bg-white/15 text-gray-300 hover:text-white transition-all border border-white/10 hover:border-white/20">
                  <Search className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              )}
              {/* Save button */}
              <button
                onClick={() => setShowLoginPopup(true)}
                className="p-2.5 sm:p-3 rounded-xl bg-white/10 hover:bg-white/15 text-gray-300 hover:text-white transition-all border border-white/10 hover:border-white/20"
                aria-label="Save to List"
                title="Save to List"
              >
                <Bookmark className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
              {/* Login button */}
              <a
                href="https://pro.qmovies.net"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white text-sm font-semibold transition-all duration-300 shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 hover:scale-105 border border-brand-400/20 no-underline"
                aria-label="Login"
              >
                <LogIn className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Login</span>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile slide-down menu */}
      {menuOpen && (
        <div className="md:hidden fixed top-16 left-0 right-0 z-40 nav-blur border-b border-white/5 animate-fadeIn">
          <div className="flex flex-col px-4 py-3 gap-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { onNavigate(id); setMenuOpen(false); }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  currentSection === id
                    ? 'bg-brand-500/20 text-brand-400'
                    : 'text-gray-300 active:bg-white/10'
                }`}
              >
                <Icon className={`w-5 h-5 ${currentSection === id ? 'drop-shadow-[0_0_6px_rgba(99,102,241,0.6)]' : ''}`} />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      </header>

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
              Login to save movies and TV shows to your personal watchlist and never miss out.
            </p>

            {/* Login Button */}
            <a
              href="https://pro.qmovies.net"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full bg-gradient-to-r from-brand-500 to-accent-cyan hover:from-brand-600 hover:to-cyan-600 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 active:scale-95 no-underline"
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
    </>
  );
}
