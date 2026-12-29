import { useEffect, useRef } from 'react';

export const MAIN_MENU_PLAYLIST = [
  'MCajcvbpxIQ',
  'Za4Q8y97_qs',
  'Kk7kU8r8ZwQ',
  'TyU0Zx2aIvo',
  'hflV-i_eSUs',
  'Z-kOzQ7zHgE',
] as const;

const NORMAL_VOLUME = 18;
const DUCKED_VOLUME = 6;

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  getPlayerState: () => number;
  loadVideoById?: (videoId: string) => void;
  cueVideoById?: (videoId: string) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { target: YTPlayer; data: number }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayer;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface BackgroundMusicProps {
  enabled: boolean;
  muted: boolean;
  ducked: boolean;
  trackIndex: number;
  onNextTrack: () => void;
}

export function BackgroundMusic({
  enabled,
  muted,
  ducked,
  trackIndex,
  onNextTrack,
}: BackgroundMusicProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef<boolean>(false);
  const failedRef = useRef<boolean>(false);
  const errorCountRef = useRef<number>(0);

  const safeTrackIndex =
    ((trackIndex % MAIN_MENU_PLAYLIST.length) + MAIN_MENU_PLAYLIST.length) %
    MAIN_MENU_PLAYLIST.length;
  const loadedTrackRef = useRef<number>(safeTrackIndex);

  const shouldPlay = enabled && !muted;
  const targetVolume = ducked ? DUCKED_VOLUME : NORMAL_VOLUME;

  const shouldPlayRef = useRef(shouldPlay);
  shouldPlayRef.current = shouldPlay;
  const targetVolumeRef = useRef(targetVolume);
  targetVolumeRef.current = targetVolume;
  const onNextTrackRef = useRef(onNextTrack);
  onNextTrackRef.current = onNextTrack;

  // Initialize YouTube IFrame Player once
  useEffect(() => {
    if (typeof window === 'undefined' || !hostRef.current) return;

    let disposed = false;

    const createPlayer = () => {
      if (disposed || !hostRef.current || !window.YT?.Player || playerRef.current) return;

      // Use an unmanaged child div so YT replacing it with <iframe> never confuses React
      hostRef.current.innerHTML = '';
      const targetEl = document.createElement('div');
      hostRef.current.appendChild(targetEl);

      const initialVideoId = MAIN_MENU_PLAYLIST[loadedTrackRef.current];

      playerRef.current = new window.YT.Player(targetEl, {
        width: 200,
        height: 200,
        videoId: initialVideoId,
        host: 'https://www.youtube.com',
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (disposed) return;
            readyRef.current = true;
            const player = event.target;
            if (shouldPlayRef.current) {
              try {
                player.unMute();
                player.setVolume(targetVolumeRef.current);
                player.playVideo();
                player.setVolume(targetVolumeRef.current);
              } catch {
                // Browser autoplay policy will unlock on first user interaction
              }
            } else {
              try {
                player.mute();
                player.pauseVideo();
              } catch {
                // Ignore
              }
            }
          },
          onStateChange: (event) => {
            if (disposed) return;
            const state = event.data;
            // 0 = ENDED -> advance cleanly to next song in playlist
            if (state === 0) {
              onNextTrackRef.current();
            }
            // 1 = PLAYING -> reset consecutive error counter & enforce current mute/volume state
            if (state === 1) {
              errorCountRef.current = 0;
              try {
                if (shouldPlayRef.current) {
                  event.target.unMute();
                  event.target.setVolume(targetVolumeRef.current);
                } else {
                  event.target.pauseVideo();
                }
              } catch {
                // Ignore
              }
            }
          },
          onError: () => {
            errorCountRef.current += 1;
            if (errorCountRef.current < MAIN_MENU_PLAYLIST.length) {
              onNextTrackRef.current();
            } else {
              failedRef.current = true;
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        createPlayer();
      };

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.head.appendChild(script);
      }
    }

    return () => {
      disposed = true;
      readyRef.current = false;
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore
      }
      playerRef.current = null;
      if (hostRef.current) {
        hostRef.current.innerHTML = '';
      }
    };
  }, []);

  // Switch song when trackIndex changes
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    if (loadedTrackRef.current === safeTrackIndex) return;

    loadedTrackRef.current = safeTrackIndex;
    failedRef.current = false;
    const nextVideoId = MAIN_MENU_PLAYLIST[safeTrackIndex];

    try {
      if (shouldPlayRef.current) {
        player.loadVideoById?.(nextVideoId);
        player.unMute();
        player.setVolume(targetVolumeRef.current);
      } else {
        player.cueVideoById?.(nextVideoId);
      }
    } catch {
      // Ignore transient YouTube API errors
    }
  }, [safeTrackIndex]);

  // Sync play/pause & ducked volume whenever props change
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current || failedRef.current) return;

    try {
      if (shouldPlay) {
        player.unMute();
        player.setVolume(targetVolume);
        const state = player.getPlayerState();
        if (state !== 1) {
          player.playVideo();
        }
      } else {
        player.mute();
        player.pauseVideo();
      }
    } catch {
      // Ignore transient YouTube API errors
    }
  }, [shouldPlay, targetVolume]);

  // Unlock playback on first user gesture if browser blocked initial unmuted autoplay
  useEffect(() => {
    if (!shouldPlay) return;

    const handleUserGesture = () => {
      const player = playerRef.current;
      if (!player || !readyRef.current || failedRef.current || !shouldPlayRef.current) {
        return;
      }
      try {
        const state = player.getPlayerState();
        if (state !== 1) {
          player.unMute();
          player.setVolume(targetVolumeRef.current);
          player.playVideo();
          player.setVolume(targetVolumeRef.current);
        }
      } catch {
        // Ignore
      }
    };

    window.addEventListener('pointerdown', handleUserGesture, { passive: true });
    window.addEventListener('keydown', handleUserGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleUserGesture);
      window.removeEventListener('keydown', handleUserGesture);
    };
  }, [shouldPlay]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none overflow-hidden"
    />
  );
}
