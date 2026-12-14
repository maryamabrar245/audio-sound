import { useEffect, useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  FolderArchive,
  Globe,
  Layers,
  Loader2,
  Music,
  Video,
} from 'lucide-react';
import MelodyPlayerPreview from './components/MelodyPlayerPreview';
import NatureMomentsPreview from './components/NatureMomentsPreview';
import SourceInspector from './components/SourceInspector';
import manifest from './data/projectsManifest.json';
import { downloadProjectZip, DownloadTarget } from './utils/downloadZip';

function formatMb(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type DownloadStatus = 'idle' | 'downloading' | 'done' | 'error';
type ScreenRoute = 'audio' | 'video' | 'downloads';

function resolveRoute(pathname: string): ScreenRoute {
  const clean = pathname.toLowerCase().replace(/\/+$/, '');
  if (clean === '/video' || clean === '/nature-moments') return 'video';
  if (clean === '/downloads' || clean === '/projects') return 'downloads';
  return 'audio';
}

export default function App() {
  const [screen, setScreen] = useState<ScreenRoute>(() => resolveRoute(window.location.pathname));
  const [downloadState, setDownloadState] = useState<Record<DownloadTarget | 'all', DownloadStatus>>({
    melodyPlayer: 'idle',
    natureMoments: 'idle',
    melodyVercel: 'idle',
    natureVercel: 'idle',
    all: 'idle',
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onPopState = () => setScreen(resolveRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (next: ScreenRoute) => {
    const path = next === 'audio' ? '/audio' : next === 'video' ? '/video' : '/downloads';
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadOne = async (target: DownloadTarget) => {
    setErrorMsg(null);
    setDownloadState((prev) => ({ ...prev, [target]: 'downloading' }));
    try {
      await downloadProjectZip(target);
      setDownloadState((prev) => ({ ...prev, [target]: 'done' }));
      window.setTimeout(() => {
        setDownloadState((prev) => ({ ...prev, [target]: 'idle' }));
      }, 2500);
    } catch {
      setDownloadState((prev) => ({ ...prev, [target]: 'error' }));
      setErrorMsg('Download failed. Try opening the Direct Link next to the button.');
    }
  };

  const handleDownloadAll = async () => {
    setErrorMsg(null);
    setDownloadState((prev) => ({ ...prev, all: 'downloading' }));
    try {
      await downloadProjectZip('melodyPlayer');
      await new Promise((r) => window.setTimeout(r, 450));
      await downloadProjectZip('natureMoments');
      setDownloadState((prev) => ({ ...prev, all: 'done' }));
      window.setTimeout(() => {
        setDownloadState((prev) => ({ ...prev, all: 'idle' }));
      }, 2500);
    } catch {
      setDownloadState((prev) => ({ ...prev, all: 'error' }));
      setErrorMsg('Could not download both files automatically. Use the Project ZIPs tab.');
    }
  };

  const isDarkVideo = screen === 'video';

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        screen === 'audio'
          ? 'bg-gradient-to-br from-[#F8F5FF] via-[#F0E9FC] to-[#E4D9F8] text-[#240A47]'
          : screen === 'video'
          ? 'bg-gradient-to-b from-[#0B1611] via-[#102018] to-[#152B20] text-[#F5F0E6]'
          : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Clean Three-Zone Top Bar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-sm ${
          isDarkVideo
            ? 'border-[#254435] bg-[#0C1712]/90'
            : screen === 'audio'
            ? 'border-[#E3D8F5] bg-white/85'
            : 'border-slate-200 bg-white/95'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:gap-8 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={() => navigate('audio')}
            className={`font-display text-base font-bold tracking-tight sm:text-lg whitespace-nowrap shrink-0 ${
              isDarkVideo ? 'text-[#F5F0E6]' : 'text-slate-900'
            }`}
          >
            {screen === 'audio'
              ? 'Melody Player'
              : screen === 'video'
              ? 'Nature Moments'
              : 'Android Media Suite'}
          </button>

          <nav className="flex items-center gap-4 text-xs font-medium sm:gap-6 sm:text-sm">
            <button
              type="button"
              onClick={() => navigate('audio')}
              className={`inline-flex items-center gap-1.5 border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                screen === 'audio'
                  ? 'border-[#6D28D9] text-[#3B146E]'
                  : isDarkVideo
                  ? 'border-transparent text-[#D5CCB9] hover:text-[#F5F0E6]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Music className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Audio</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('video')}
              className={`inline-flex items-center gap-1.5 border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                screen === 'video'
                  ? 'border-[#40916C] text-[#F5F0E6]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Video className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Video</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('downloads')}
              className={`inline-flex border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                screen === 'downloads'
                  ? 'border-slate-900 text-slate-900'
                  : isDarkVideo
                  ? 'border-transparent text-[#D5CCB9] hover:text-[#F5F0E6]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>ZIPs</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={handleDownloadAll}
            disabled={downloadState.all === 'downloading'}
            className={`hidden items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors disabled:opacity-60 sm:inline-flex whitespace-nowrap shrink-0 ${
              isDarkVideo
                ? 'bg-[#2D6A4F] text-[#F5F0E6] hover:bg-[#40916C]'
                : screen === 'audio'
                ? 'bg-[#3B146E] text-white hover:bg-[#240A47]'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {downloadState.all === 'downloading' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : downloadState.all === 'done' ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {downloadState.all === 'downloading'
                ? 'Preparing ZIPs…'
                : downloadState.all === 'done'
                ? 'Downloaded Both'
                : 'Download Android ZIPs'}
            </span>
          </button>
        </div>
      </header>

      {/* SCREEN 1: AUDIO PLAYER (/ or /audio) */}
      {screen === 'audio' && (
        <main className="mx-auto flex min-h-[calc(100vh-73px)] max-w-5xl flex-col items-center justify-center px-6 py-10">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#6E5A8A]">
                Screen 01 · Audio Player · /audio
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#240A47] sm:text-4xl [text-wrap:balance]">
                Melody Player
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#523F70]">
                A soft lavender, white, and dark purple music player featuring album artwork,
                Play, Pause, and Stop controls, live seek bar scrubbing, and a built-in 24-second
                instrumental MP3 track.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('video')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#3B146E] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#240A47] whitespace-nowrap shrink-0"
                >
                  <Video className="h-4 w-4" aria-hidden="true" />
                  <span>Go to Video Screen</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownloadOne('melodyPlayer')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D8CEF0] bg-white px-4 py-2.5 text-xs font-medium text-[#3B146E] transition-colors hover:bg-[#F8F5FF] whitespace-nowrap shrink-0"
                >
                  <FolderArchive className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {downloadState.melodyPlayer === 'downloading'
                      ? 'Downloading…'
                      : downloadState.melodyPlayer === 'done'
                      ? 'Downloaded Android ZIP'
                      : 'MelodyPlayer_AndroidStudio.zip'}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <MelodyPlayerPreview />
            </div>
          </div>
        </main>
      )}

      {/* SCREEN 2: VIDEO PLAYER (/video) */}
      {screen === 'video' && (
        <main className="mx-auto flex min-h-[calc(100vh-73px)] max-w-5xl flex-col items-center justify-center px-6 py-10">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#9EA89D]">
                Screen 02 · Video Player · /video
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#F5F0E6] sm:text-4xl [text-wrap:balance]">
                Nature Moments
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#D5CCB9]">
                A forest green, cream, and dark video player showcasing cascading waterfalls,
                mountain rivers, and sunlit woodland streams with play, pause, seek, and restart controls.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('audio')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2D6A4F] px-4 py-2.5 text-xs font-medium text-[#F5F0E6] transition-colors hover:bg-[#40916C] whitespace-nowrap shrink-0"
                >
                  <Music className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Audio Screen</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownloadOne('natureMoments')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#254435] bg-[#14261D] px-4 py-2.5 text-xs font-medium text-[#F5F0E6] transition-colors hover:bg-[#1A3327] whitespace-nowrap shrink-0"
                >
                  <FolderArchive className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {downloadState.natureMoments === 'downloading'
                      ? 'Downloading…'
                      : downloadState.natureMoments === 'done'
                      ? 'Downloaded Android ZIP'
                      : 'NatureMoments_AndroidStudio.zip'}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <NatureMomentsPreview />
            </div>
          </div>
        </main>
      )}

      {/* SCREEN 3: DOWNLOADS & SOURCE CODE (/downloads) */}
      {screen === 'downloads' && (
        <main className="mx-auto max-w-6xl px-6 py-12">
          <section className="border-b border-slate-200 pb-12">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-slate-500">
                Android Studio Kotlin + XML Projects · Separate Vercel Web ZIPs
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                Download Complete Projects &amp; Inspect Source Files
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Download the Kotlin + XML Android Studio archives or the standalone zero-build Vercel
                web bundles for each screen.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {errorMsg}
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Project 1 Card */}
              <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium text-slate-500">
                      Project 01 · Audio Player
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {formatMb(manifest.melodyPlayer.zipBytes)} Android · 685 KB Web
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">Melody Player</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Soft lavender, white, and dark purple interface with album art, Play/Pause/Stop
                    controls, seek bar, duration timers, and bundled instrumental MP3.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => handleDownloadOne('melodyPlayer')}
                    disabled={downloadState.melodyPlayer === 'downloading'}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#3B146E] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#240A47] disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Android Studio ZIP</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadOne('melodyVercel')}
                    disabled={downloadState.melodyVercel === 'downloading'}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Standalone Vercel ZIP</span>
                  </button>

                  <a
                    href={manifest.melodyPlayer.zipUrl}
                    download="MelodyPlayer_AndroidStudio.zip"
                    className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Direct Link</span>
                  </a>
                </div>
              </article>

              {/* Project 2 Card */}
              <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium text-slate-500">
                      Project 02 · Video Player
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {formatMb(manifest.natureMoments.zipBytes)} Android · 7.9 MB Web
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">Nature Moments</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Forest green, cream, and dark theme with responsive portrait and landscape XML
                    layouts, VideoView + MediaController, and bundled 1280×720 nature MP4 video.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => handleDownloadOne('natureMoments')}
                    disabled={downloadState.natureMoments === 'downloading'}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-3.5 py-2 text-xs font-medium text-[#F5F0E6] transition-colors hover:bg-[#143326] disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Android Studio ZIP</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadOne('natureVercel')}
                    disabled={downloadState.natureVercel === 'downloading'}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Standalone Vercel ZIP</span>
                  </button>

                  <a
                    href={manifest.natureMoments.zipUrl}
                    download="NatureMoments_AndroidStudio.zip"
                    className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Direct Link</span>
                  </a>
                </div>
              </article>
            </div>
          </section>

          <section className="pt-12">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Android Studio Source Inspector
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Inspect all Kotlin, XML, drawable, and Gradle configuration files included in the archives.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ViewBinding enabled · Kotlin 1.9.24 · AGP 8.5.2</span>
              </div>
            </div>
            <SourceInspector />
          </section>
        </main>
      )}
    </div>
  );
}
