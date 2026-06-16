import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, Server, ChevronDown, Play, Monitor, Clock,
  Star, Calendar, Loader2, AlertTriangle, RefreshCw, Maximize,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import {
  Movie, MovieDetail, TVDetail, SeasonDetail,
  tmdb, imgUrl, getTitle, getYear, getMediaType
} from '../utils/tmdb';

const SHARETHIS_SCRIPT_ID = 'sharethis-inline-script';
const SHARETHIS_SCRIPT_SRC = 'https://platform-api.sharethis.com/js/sharethis.js#property=69b44da24e4ca8ffb8ee5b34&product=sop';

interface Props {
  movie: Movie;
  onBack: () => void;
}

const SERVER_LIST = [
  { id: 1, name: 'Vidcore', color: 'from-violet-500 to-purple-600', movie: 'https://vidcore.net/movie/', tv: 'https://vidcore.net/tv/' },
  { id: 2, name: 'Peachify', color: 'from-blue-500 to-cyan-600', movie: 'https://peachify.top/embed/movie/', tv: 'https://peachify.top/embed/tv/' },
  { id: 3, name: 'VidNest', color: 'from-emerald-500 to-green-600', movie: 'https://vidnest.fun/movie/', tv: 'https://vidnest.fun/tv/' },
  { id: 4, name: 'VidFast', color: 'from-orange-500 to-amber-600', movie: 'https://vidfast.pro/movie/', tv: 'https://vidfast.pro/tv/' },
  { id: 5, name: 'VidSrc', color: 'from-rose-500 to-pink-600', movie: 'https://vidsrc-embed.ru/embed/movie/', tv: 'https://vidsrc-embed.ru/embed/tv/' },
  { id: 6, name: 'Vidify', color: 'from-indigo-500 to-blue-600', movie: 'https://player.vidify.top/embed/movie/', tv: 'https://player.vidify.top/embed/tv/' },
];

export default function PlayerPage({ movie, onBack }: Props) {
  const mediaType = getMediaType(movie);
  const [details, setDetails] = useState<MovieDetail | TVDetail | null>(null);
  const [activeServer, setActiveServer] = useState(1);
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [seasonData, setSeasonData] = useState<SeasonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeError, setIframeError] = useState(false);
  const [seasonDropdownOpen, setSeasonDropdownOpen] = useState(false);
  const [serverDropdownOpen, setServerDropdownOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Load ka.straitsveiler.com script in <head> when player page mounts.
  useEffect(() => {
    const scriptId = 'straitsveiler-player-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.setAttribute('data-cfasync', 'false');
      script.async = true;
      script.type = 'text/javascript';
      script.src = '//ka.straitsveiler.com/rIQYIzxzPrkju/142787';
      document.head.appendChild(script);
    }
    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, []);

  // Load ShareThis script and reinitialize buttons every time the player page mounts.
  useEffect(() => {
    const reinitShareThis = () => {
      setTimeout(() => {
        if ((window as any).__sharethis__ && typeof (window as any).__sharethis__.initialize === 'function') {
          (window as any).__sharethis__.initialize();
        }
      }, 300);
    };

    if (document.getElementById(SHARETHIS_SCRIPT_ID)) {
      // Script already loaded from a previous visit — just reinitialize buttons.
      reinitShareThis();
      return;
    }

    const script = document.createElement('script');
    script.id = SHARETHIS_SCRIPT_ID;
    script.type = 'text/javascript';
    script.src = SHARETHIS_SCRIPT_SRC;
    script.async = true;
    script.onload = reinitShareThis;
    document.body.appendChild(script);
  }, []);

  // Fetch movie/tv details
  useEffect(() => {
    const fetcher = mediaType === 'tv' ? tmdb.tvDetails : tmdb.movieDetails;
    fetcher(movie.id).then(d => {
      setDetails(d);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [movie.id, mediaType]);

  // Fetch season episodes for TV
  useEffect(() => {
    if (mediaType === 'tv') {
      setSeasonData(null);
      tmdb.tvSeasonDetails(movie.id, season).then(d => {
        setSeasonData(d);
      }).catch(() => { });
    }
  }, [movie.id, season, mediaType]);

  // Build embed URL
  const getEmbedUrl = useCallback(() => {
    const server = SERVER_LIST.find(s => s.id === activeServer)!;
    const baseUrl = mediaType === 'movie'
      ? `${server.movie}${movie.id}`
      : `${server.tv}${movie.id}/${season}/${episode}`;

    if (server.id === 1) {
      return `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}autoPlay=true`;
    }

    return baseUrl;
  }, [activeServer, movie.id, mediaType, season, episode]);

  // Reset iframe loading on URL change
  useEffect(() => {
    setIframeLoading(true);
    setIframeError(false);
  }, [activeServer, season, episode]);

  const handleFullscreen = () => {
    const iframe = document.getElementById('player-iframe') as HTMLIFrameElement;
    if (iframe) {
      if (iframe.requestFullscreen) iframe.requestFullscreen();
      setIsFullscreen(!isFullscreen);
    }
  };

  const tvDetail = details as TVDetail;
  const seasons = tvDetail?.seasons?.filter(s => s.season_number > 0) || [];
  const episodes = seasonData?.episodes || [];
  const currentEpisode = episodes.find(e => e.episode_number === episode);

  const handleNextEpisode = () => {
    if (episode < episodes.length) {
      setEpisode(episode + 1);
    } else if (season < seasons.length) {
      setSeason(season + 1);
      setEpisode(1);
    }
  };

  const handlePrevEpisode = () => {
    if (episode > 1) {
      setEpisode(episode - 1);
    } else if (season > 1) {
      setSeason(season - 1);
      setEpisode(1);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[200] bg-surface-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto">
            <div className="w-16 h-16 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin" />
            <Monitor className="w-6 h-6 text-brand-500 absolute inset-0 m-auto" />
          </div>
          <p className="mt-4 text-gray-400 text-sm animate-pulse">Loading player...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] bg-surface-900 flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="flex-shrink-0 flex items-center justify-between px-2 sm:px-4 py-2 sm:py-3 bg-surface-800/90 backdrop-blur-xl border-b border-white/5 z-30">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button onClick={onBack}
            className="flex items-center gap-1 sm:gap-1.5 text-gray-400 hover:text-white transition-all bg-white/5 hover:bg-white/10 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl active:scale-95 flex-shrink-0"
            style={{ minWidth: '36px', minHeight: '36px' }}>
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline text-sm font-medium">Back</span>
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-white font-bold text-sm sm:text-lg truncate">{getTitle(movie)}</h1>
            <div className="flex items-center gap-2 text-[10px] sm:text-xs text-gray-500">
              <span>{getYear(movie)}</span>
              {mediaType === 'tv' && seasonData && (
                <>
                  <span>•</span>
                  <span>S{String(season).padStart(2, '0')} E{String(episode).padStart(2, '0')}</span>
                </>
              )}
              {currentEpisode && (
                <>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline truncate">{currentEpisode.name}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Server dropdown for mobile */}
          <div className="relative">
            <button onClick={() => { setServerDropdownOpen(!serverDropdownOpen); setSeasonDropdownOpen(false); }}
              className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all active:scale-95 bg-gradient-to-r ${SERVER_LIST.find(s => s.id === activeServer)!.color} text-white shadow-lg`}
              style={{ minHeight: '36px' }}>
              <Server className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline">{SERVER_LIST.find(s => s.id === activeServer)!.name}</span>
              <span className="xs:hidden">S{activeServer}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${serverDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            {serverDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setServerDropdownOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-48 sm:w-56 bg-surface-700 border border-white/10 rounded-xl sm:rounded-2xl shadow-2xl shadow-black/50 overflow-hidden z-50 animate-fadeIn">
                  <div className="p-1.5 sm:p-2">
                    {SERVER_LIST.map(server => (
                      <button key={server.id}
                        onClick={() => { setActiveServer(server.id); setServerDropdownOpen(false); }}
                        className={`w-full flex items-center gap-2 sm:gap-3 px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-sm transition-all ${activeServer === server.id
                          ? 'bg-white/10 text-white'
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'
                          }`}>
                        <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${server.color}`} />
                        <span className="font-medium">{server.name}</span>
                        {activeServer === server.id && (
                          <div className="ml-auto w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
          <button onClick={handleFullscreen}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all hidden sm:flex items-center justify-center"
            title="Fullscreen" style={{ minWidth: '36px', minHeight: '36px' }}>
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Player area */}
        <div className="flex-1 flex flex-col relative bg-black min-h-0">
          {/* Server tabs - desktop horizontal bar */}
          <div className="hidden lg:flex items-center gap-1 px-3 py-2 bg-surface-800/70 border-b border-white/5">
            <Server className="w-4 h-4 text-gray-500 mr-1" />
            {SERVER_LIST.map(server => (
              <button key={server.id}
                onClick={() => setActiveServer(server.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeServer === server.id
                  ? `bg-gradient-to-r ${server.color} text-white shadow-lg`
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
                  }`}>
                {server.name}
              </button>
            ))}
          </div>

          {/* iframe container */}
          <div className="flex-1 relative">
            {iframeLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-900 z-10">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16">
                  <div className="w-full h-full border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin" />
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 text-brand-400 absolute inset-0 m-auto fill-brand-400" />
                </div>
                <p className="mt-3 text-gray-500 text-xs sm:text-sm">Connecting to {SERVER_LIST.find(s => s.id === activeServer)!.name}...</p>
              </div>
            )}
            {iframeError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-900 z-10">
                <AlertTriangle className="w-10 h-10 sm:w-12 sm:h-12 text-amber-500 mb-3" />
                <p className="text-white font-medium text-sm sm:text-base mb-1">Server unavailable</p>
                <p className="text-gray-500 text-xs sm:text-sm mb-4">Try switching to another server</p>
                <button onClick={() => { setIframeError(false); setIframeLoading(true); }}
                  className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95">
                  <RefreshCw className="w-4 h-4" /> Retry
                </button>
              </div>
            )}
            <iframe
              id="player-iframe"
              key={`${activeServer}-${season}-${episode}`}
              src={getEmbedUrl()}
              className="w-full h-full border-0"
              allowFullScreen
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="origin"
              onLoad={() => setIframeLoading(false)}
              onError={() => { setIframeError(true); setIframeLoading(false); }}
            />
          </div>

          {/* ShareThis */}
          <div className="bg-surface-800/90 border-t border-white/5 flex-shrink-0 px-3 sm:px-4 py-3">
            <div className="sharethis-inline-share-buttons" />
          </div>

          {/* Episode nav bar for TV - mobile/tablet */}
          {mediaType === 'tv' && episodes.length > 0 && (
            <div className="lg:hidden flex items-center justify-between px-3 py-2 bg-surface-800/90 border-t border-white/5 flex-shrink-0">
              <button onClick={handlePrevEpisode}
                disabled={episode === 1 && season === 1}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed px-2 py-1.5 rounded-lg bg-white/5 active:scale-95 transition-all"
                style={{ minHeight: '34px' }}>
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <div className="flex items-center gap-2">
                {/* Season selector */}
                <div className="relative">
                  <button onClick={() => { setSeasonDropdownOpen(!seasonDropdownOpen); setServerDropdownOpen(false); }}
                    className="flex items-center gap-1 px-2 py-1.5 bg-white/5 rounded-lg text-xs text-white font-medium active:scale-95 transition-all"
                    style={{ minHeight: '34px' }}>
                    S{String(season).padStart(2, '0')}
                    <ChevronDown className={`w-3 h-3 transition-transform ${seasonDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {seasonDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setSeasonDropdownOpen(false)} />
                      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-40 max-h-60 overflow-y-auto bg-surface-700 border border-white/10 rounded-xl shadow-2xl z-50 animate-fadeIn">
                        <div className="p-1.5">
                          {seasons.map(s => (
                            <button key={s.season_number}
                              onClick={() => { setSeason(s.season_number); setEpisode(1); setSeasonDropdownOpen(false); }}
                              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all ${season === s.season_number ? 'bg-brand-500/20 text-brand-400' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                }`}>
                              Season {s.season_number} <span className="text-gray-600">({s.episode_count} ep)</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <span className="text-gray-600 text-xs">|</span>
                <span className="text-white text-xs font-medium">E{String(episode).padStart(2, '0')}</span>
              </div>
              <button onClick={handleNextEpisode}
                disabled={episode >= episodes.length && season >= seasons.length}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed px-2 py-1.5 rounded-lg bg-white/5 active:scale-95 transition-all"
                style={{ minHeight: '34px' }}>
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right sidebar - episodes panel for TV (desktop) + episode list (mobile) */}
        {mediaType === 'tv' && (
          <div className="lg:w-[360px] xl:w-[400px] flex-shrink-0 border-t lg:border-t-0 lg:border-l border-white/5 bg-surface-800/50 flex flex-col overflow-hidden max-h-[40vh] lg:max-h-full">
            {/* Season selector header */}
            <div className="flex items-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-white/5 flex-shrink-0 bg-surface-800/80">
              <div className="flex-1 min-w-0">
                <div className="relative inline-block">
                  <button onClick={() => { setSeasonDropdownOpen(!seasonDropdownOpen); setServerDropdownOpen(false); }}
                    className="hidden lg:flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-semibold text-white transition-all active:scale-95">
                    <span>Season {season}</span>
                    {seasons.find(s => s.season_number === season) && (
                      <span className="text-gray-500 text-xs">({seasons.find(s => s.season_number === season)?.episode_count} episodes)</span>
                    )}
                    <ChevronDown className={`w-4 h-4 transition-transform ${seasonDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <span className="lg:hidden text-white font-semibold text-sm">Episodes</span>
                  {seasonDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setSeasonDropdownOpen(false)} />
                      <div className="hidden lg:block absolute left-0 top-full mt-2 w-56 max-h-72 overflow-y-auto bg-surface-700 border border-white/10 rounded-2xl shadow-2xl shadow-black/50 z-50 animate-fadeIn">
                        <div className="p-2">
                          {seasons.map(s => (
                            <button key={s.season_number}
                              onClick={() => { setSeason(s.season_number); setEpisode(1); setSeasonDropdownOpen(false); }}
                              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all ${season === s.season_number
                                ? 'bg-brand-500/20 text-brand-400'
                                : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                }`}>
                              <span className="font-medium">{s.name}</span>
                              <span className="text-xs text-gray-600">{s.episode_count} ep</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
              {/* Prev / Next buttons */}
              <div className="hidden lg:flex items-center gap-1">
                <button onClick={handlePrevEpisode}
                  disabled={episode === 1 && season === 1}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-30 transition-all"
                  title="Previous Episode">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={handleNextEpisode}
                  disabled={episode >= episodes.length && season >= seasons.length}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-30 transition-all"
                  title="Next Episode">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Episodes list */}
            <div className="flex-1 overflow-y-auto hide-scrollbar">
              {!seasonData ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
                </div>
              ) : (
                <div className="p-2 sm:p-3 space-y-1">
                  {episodes.map(ep => (
                    <button key={ep.id}
                      onClick={() => setEpisode(ep.episode_number)}
                      className={`w-full flex gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl transition-all text-left group active:scale-[0.98] ${episode === ep.episode_number
                        ? 'bg-brand-500/15 border border-brand-500/30 shadow-lg shadow-brand-500/10'
                        : 'hover:bg-white/5 border border-transparent'
                        }`}>
                      {/* Episode thumbnail */}
                      <div className="relative w-24 sm:w-28 aspect-video rounded-lg overflow-hidden bg-surface-700 flex-shrink-0">
                        {ep.still_path ? (
                          <img src={imgUrl(ep.still_path, 'w300')} alt={ep.name}
                            className="w-full h-full object-cover" loading="lazy" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Monitor className="w-5 h-5 text-gray-600" />
                          </div>
                        )}
                        {episode === ep.episode_number && (
                          <div className="absolute inset-0 bg-brand-500/20 flex items-center justify-center">
                            <div className="w-7 h-7 bg-brand-500 rounded-full flex items-center justify-center shadow-lg">
                              <Play className="w-3 h-3 text-white fill-white ml-0.5" />
                            </div>
                          </div>
                        )}
                        {ep.runtime && (
                          <div className="absolute bottom-1 right-1 bg-black/70 px-1 py-0.5 rounded text-[9px] text-gray-300">
                            {ep.runtime}m
                          </div>
                        )}
                      </div>
                      {/* Episode info */}
                      <div className="flex-1 min-w-0 py-0.5">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className={`text-[10px] sm:text-xs font-bold ${episode === ep.episode_number ? 'text-brand-400' : 'text-gray-500'}`}>
                            E{String(ep.episode_number).padStart(2, '0')}
                          </span>
                          {ep.vote_average > 0 && (
                            <span className="flex items-center gap-0.5 text-[9px] sm:text-[10px] text-amber-500">
                              <Star className="w-2.5 h-2.5 fill-amber-500" />{ep.vote_average.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <h4 className={`text-xs sm:text-sm font-medium leading-tight line-clamp-1 ${episode === ep.episode_number ? 'text-white' : 'text-gray-300'
                          }`}>
                          {ep.name}
                        </h4>
                        {ep.overview && (
                          <p className="text-[10px] sm:text-xs text-gray-600 line-clamp-2 mt-0.5 leading-relaxed hidden sm:block">{ep.overview}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          {ep.air_date && (
                            <span className="flex items-center gap-0.5 text-[9px] sm:text-[10px] text-gray-600">
                              <Calendar className="w-2.5 h-2.5" />{ep.air_date}
                            </span>
                          )}
                          {ep.runtime && (
                            <span className="hidden sm:flex items-center gap-0.5 text-[9px] sm:text-[10px] text-gray-600">
                              <Clock className="w-2.5 h-2.5" />{ep.runtime} min
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
