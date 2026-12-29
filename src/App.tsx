import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  RotateCcw,
  Trophy,
  Play,
  Sparkles,
  Tv,
  Monitor,
  HelpCircle,
  Users,
  Radio,
  LogOut,
  Music,
  SkipForward,
  Check,
  X,
} from 'lucide-react';
import {
  AVATAR_OPTIONS,
  CartoonAvatar,
  VerandaBackdrop,
  type AvatarId,
} from './components/CartoonAvatars';
import { BackgroundMusic, MAIN_MENU_PLAYLIST } from './components/BackgroundMusic';
import { ConfettiOverlay } from './components/ConfettiOverlay';
import { SpinningWheel } from './components/SpinningWheel';
import { TriviaModal } from './components/TriviaModal';
import { DuelModal } from './components/DuelModal';
import { DiceDuelModal } from './components/DiceDuelModal';
import { IriAllannaModal } from './components/IriAllannaModal';
import { KanaMuttiModal } from './components/KanaMuttiModal';
import { BlueWaterSplashOverlay } from './components/BlueWaterSplashOverlay';
import { QuickInfoModal } from './components/QuickInfoModal';
import {
  RoundAnnouncementModal,
  getSinhalaRoundLabel,
} from './components/RoundAnnouncementModal';
import { PlayerDrawerModal } from './components/PlayerDrawerModal';
import { LiveRoomModal } from './components/LiveRoomModal';
import { RoomQrCode } from './components/RoomQrCode';
import {
  DUEL_PROMPTS,
  TRIVIA_BANK,
  WHEEL_SLICES,
  type DuelPrompt,
  type Player,
  type TriviaCategory,
  type TriviaQuestion,
  type WheelSlice,
} from './data/gameData';
import {
  createLiveRoom,
  fetchLiveRoom,
  fetchLiveRoomFresh,
  getOrCreateClientId,
  joinRoomAsPlayer,
  normalizeRoomCode,
  reconnectRealtimeDb,
  resumeRealtimeDb,
  subscribeToRoom,
  updateRoomTransaction,
  type ClientRole,
  type MuttiPotContent,
  type SyncedDuelState,
  type SyncedMuttiState,
  type SyncedRoomState,
} from './lib/roomSync';
import { sound } from './utils/sound';

const DEFAULT_NAMES = [
  'ක්‍රීඩක 1',
  'ක්‍රීඩක 2',
  'ක්‍රීඩක 3',
  'ක්‍රීඩක 4',
  'ක්‍රීඩක 5',
  'ක්‍රීඩක 6',
  'ක්‍රීඩක 7',
  'ක්‍රීඩක 8',
];

function createInitialPlayers(): Player[] {
  return [
    { id: 'p-1', name: 'ක්‍රීඩක 1', avatarId: '01-sunil', score: 0 },
    { id: 'p-2', name: 'ක්‍රීඩක 2', avatarId: '02-ruwani', score: 0 },
  ];
}

function createInitialRoomState(hostId: string): SyncedRoomState {
  const now = Date.now();
  return {
    roomCode: '',
    hostId,
    screen: 'LOBBY',
    players: createInitialPlayers(),
    currentTurnIndex: 0,
    roundNumber: 1,
    roundPopup: null,
    isSpinning: false,
    spinState: null,
    landedSliceId: null,
    activeModal: null,
    usedQuestionIds: [],
    usedPromptIds: [],
    confettiCount: 0,
    allowPlayerDeviceActions: true,
    createdAt: now,
    updatedAt: now,
  };
}

function pickRandomTriviaQuestion(
  usedQuestionIds: string[]
): { question: TriviaQuestion; nextUsedQuestionIds: string[] } {
  let available = TRIVIA_BANK.filter((q) => !usedQuestionIds.includes(q.id));
  let baseUsed = usedQuestionIds;
  if (available.length === 0) {
    baseUsed = [];
    available = TRIVIA_BANK;
  }

  const byCategory = new Map<TriviaCategory, TriviaQuestion[]>();
  for (const q of available) {
    const list = byCategory.get(q.category);
    if (list) {
      list.push(q);
    } else {
      byCategory.set(q.category, [q]);
    }
  }

  const categories = Array.from(byCategory.keys());
  const chosenCategory = categories[Math.floor(Math.random() * categories.length)];
  const pool = (chosenCategory ? byCategory.get(chosenCategory) : available) ?? available;
  const chosen = pool[Math.floor(Math.random() * pool.length)] ?? TRIVIA_BANK[0];

  return {
    question: chosen,
    nextUsedQuestionIds: [...baseUsed, chosen.id],
  };
}

function pickDuelPromptFromList(
  usedPromptIds: string[]
): { prompt: DuelPrompt; nextUsedPromptIds: string[] } {
  let available = DUEL_PROMPTS.filter((p) => !usedPromptIds.includes(p.id));
  let baseUsed = usedPromptIds;
  if (available.length === 0) {
    baseUsed = [];
    available = DUEL_PROMPTS;
  }
  const chosen = available[Math.floor(Math.random() * available.length)] ?? DUEL_PROMPTS[0];
  return {
    prompt: chosen,
    nextUsedPromptIds: [...baseUsed, chosen.id],
  };
}

function awardPlayerPoints(players: Player[], playerId: string, delta: number): Player[] {
  return players.map((p) => (p.id === playerId ? { ...p, score: p.score + delta } : p));
}

function createMuttiPots(): MuttiPotContent[] {
  const pots: MuttiPotContent[] = [
    'water',
    'kewum',
    'kokis',
    'kiri_topi',
    'empty',
    'empty',
  ];
  for (let i = pots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pots[i], pots[j]] = [pots[j], pots[i]];
  }
  return pots;
}

export default function App() {
  const clientId = useMemo(() => getOrCreateClientId(), []);

  const [localRoom, setLocalRoom] = useState<SyncedRoomState>(() => createInitialRoomState(clientId));
  const [remoteRoom, setRemoteRoom] = useState<SyncedRoomState | null>(null);
  const [role, setRole] = useState<ClientRole>('local');
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);

  const [demoDuelState, setDemoDuelState] = useState<SyncedDuelState | null>(null);
  const [demoMuttiState, setDemoMuttiState] = useState<SyncedMuttiState | null>(null);

  const [muted, setMuted] = useState<boolean>(false);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const [musicTrackIndex, setMusicTrackIndex] = useState<number>(0);
  const [lobbyError, setLobbyError] = useState<string>('');
  const [confirmRemovePlayerId, setConfirmRemovePlayerId] = useState<string | null>(null);
  const [isTvMode, setIsTvMode] = useState<boolean>(false);
  const [showQuickInfo, setShowQuickInfo] = useState<boolean>(false);
  const [showPlayerDrawer, setShowPlayerDrawer] = useState<boolean>(false);

  const [showLiveRoomModal, setShowLiveRoomModal] = useState<boolean>(false);
  const [liveRoomInitialTab, setLiveRoomInitialTab] = useState<'host' | 'player' | 'tv'>('host');
  const [liveRoomInitialCode, setLiveRoomInitialCode] = useState<string>('');
  const [liveRoomBusy, setLiveRoomBusy] = useState<boolean>(false);
  const [liveRoomError, setLiveRoomError] = useState<string>('');

  const [confettiTrigger, setConfettiTrigger] = useState<number>(0);

  const roomState = role === 'local' ? localRoom : remoteRoom ?? localRoom;
  const {
    screen,
    players,
    currentTurnIndex,
    roundNumber,
    roundPopup,
    isSpinning,
    spinState,
    landedSliceId,
    activeModal,
    allowPlayerDeviceActions,
  } = roomState;

  const isModerator = role === 'local' || role === 'moderator';
  const canManagePlayers = isModerator || role === 'tv';
  const canPlayerInteract = role === 'player' && allowPlayerDeviceActions;

  const safeTurnIndex = players.length > 0 ? currentTurnIndex % players.length : 0;
  const activePlayer = players[safeTurnIndex] ?? players[0];
  const landedSlice = useMemo(
    () => WHEEL_SLICES.find((s) => s.id === landedSliceId) ?? null,
    [landedSliceId]
  );

  const sortedLeaderboard = useMemo(() => {
    return [...players].sort((a, b) => b.score - a.score);
  }, [players]);

  const canSpinWheel =
    isModerator || (canPlayerInteract && myPlayerId !== null && activePlayer && myPlayerId === activePlayer.id);

  // Sync confetti across connected clients without firing historical confetti on join
  const lastConfettiCountRef = useRef<number>(roomState.confettiCount);
  const confettiInitializedRef = useRef<boolean>(false);

  useEffect(() => {
    confettiInitializedRef.current = false;
  }, [role, roomCode]);

  useEffect(() => {
    if (!confettiInitializedRef.current) {
      lastConfettiCountRef.current = roomState.confettiCount;
      confettiInitializedRef.current = true;
      return;
    }
    if (roomState.confettiCount > lastConfettiCountRef.current) {
      setConfettiTrigger((c) => c + 1);
    }
    lastConfettiCountRef.current = roomState.confettiCount;
  }, [roomState.confettiCount]);

  const remoteRoomRef = useRef<SyncedRoomState | null>(remoteRoom);
  remoteRoomRef.current = remoteRoom;
  const lastSnapshotAtRef = useRef<number>(Date.now());
  const snapshotSeqRef = useRef<number>(0);
  const syncInFlightRef = useRef<boolean>(false);
  const pendingSyncRef = useRef<boolean>(false);

  const applyServerSnapshot = (next: SyncedRoomState | null) => {
    snapshotSeqRef.current += 1;
    if (!next) {
      setLiveRoomError('සජීවී කාමරය වසා ඇත හෝ හමු නොවීය.');
      setRole('local');
      setRoomCode(null);
      setRemoteRoom(null);
      setMyPlayerId(null);
      return;
    }
    if (role === 'player' && myPlayerId && !next.players.some((p) => p.id === myPlayerId)) {
      try {
        window.sessionStorage.removeItem('dnb_room_code');
        window.sessionStorage.removeItem('dnb_player_id');
        if (window.location.search) {
          window.history.replaceState(null, '', window.location.pathname);
        }
      } catch {
        // Ignore storage/history errors
      }
      setLobbyError('පාලක විසින් ඔබව ක්‍රීඩාවෙන් ඉවත් කරන ලදී.');
      setRole('local');
      setRoomCode(null);
      setRemoteRoom(null);
      setMyPlayerId(null);
      setShowLiveRoomModal(false);
      return;
    }
    lastSnapshotAtRef.current = Date.now();
    setRemoteRoom(next);
  };

  const applyServerSnapshotRef = useRef(applyServerSnapshot);
  applyServerSnapshotRef.current = applyServerSnapshot;

  const syncRoomFromServer = async (forceReconnectOnDrift = false) => {
    if (role === 'local' || !roomCode) return;
    if (syncInFlightRef.current) {
      pendingSyncRef.current = true;
      return;
    }
    syncInFlightRef.current = true;
    const seqAtStart = snapshotSeqRef.current;
    try {
      const result = await fetchLiveRoomFresh(roomCode);
      // If a real-time onValue or transaction commit landed while fetch was in-flight, keep it
      if (snapshotSeqRef.current !== seqAtStart) return;
      if (result.status === 'not_found') {
        applyServerSnapshotRef.current(null);
        return;
      }
      if (result.status === 'ok') {
        const current = remoteRoomRef.current;
        const drifted =
          !current ||
          result.room.updatedAt !== current.updatedAt ||
          result.room.isSpinning !== current.isSpinning ||
          result.room.spinState?.spinId !== current.spinState?.spinId ||
          result.room.landedSliceId !== current.landedSliceId ||
          result.room.activeModal?.type !== current.activeModal?.type ||
          result.room.screen !== current.screen ||
          result.room.currentTurnIndex !== current.currentTurnIndex ||
          result.room.roundPopup !== current.roundPopup;
        if (drifted) {
          applyServerSnapshotRef.current(result.room);
          if (forceReconnectOnDrift) {
            reconnectRealtimeDb();
          }
        } else {
          lastSnapshotAtRef.current = Date.now();
        }
      }
    } finally {
      syncInFlightRef.current = false;
      if (pendingSyncRef.current) {
        pendingSyncRef.current = false;
        void syncRoomFromServerRef.current(forceReconnectOnDrift);
      }
    }
  };

  const syncRoomFromServerRef = useRef(syncRoomFromServer);
  syncRoomFromServerRef.current = syncRoomFromServer;

  // Subscribe to Firebase RTDB room whenever connected
  useEffect(() => {
    if (role === 'local' || !roomCode) return;

    lastSnapshotAtRef.current = Date.now();
    resumeRealtimeDb();

    const unsubscribe = subscribeToRoom(
      roomCode,
      (next) => {
        applyServerSnapshotRef.current(next);
      },
      () => {
        setLiveRoomError('Firebase සම්බන්ධතාවයේ දෝෂයක් ඇතිවිය.');
        void syncRoomFromServerRef.current(true);
      }
    );

    const handleWakeOrOnline = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      resumeRealtimeDb();
      void syncRoomFromServerRef.current(true);
    };

    window.addEventListener('focus', handleWakeOrOnline);
    window.addEventListener('pageshow', handleWakeOrOnline);
    window.addEventListener('online', handleWakeOrOnline);
    document.addEventListener('visibilitychange', handleWakeOrOnline);

    // Lightweight drift guard: recovers if a mobile WebSocket silently stalls mid-turn
    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (Date.now() - lastSnapshotAtRef.current >= 3200) {
        void syncRoomFromServerRef.current(true);
      }
    }, 3500);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', handleWakeOrOnline);
      window.removeEventListener('pageshow', handleWakeOrOnline);
      window.removeEventListener('online', handleWakeOrOnline);
      document.removeEventListener('visibilitychange', handleWakeOrOnline);
      window.clearInterval(intervalId);
    };
  }, [role, roomCode]);

  // Handle ?room=XXXX&role=player|tv invite URLs or returning session on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramRoom = normalizeRoomCode(params.get('room') ?? '');
    const paramRole = params.get('role');

    let cancelled = false;
    const initFromQuery = async () => {
      if (paramRoom && paramRole === 'tv') {
        setLiveRoomBusy(true);
        try {
          const room = await fetchLiveRoom(paramRoom);
          if (cancelled) return;
          if (!room) {
            setLiveRoomInitialTab('tv');
            setLiveRoomInitialCode(paramRoom);
            setLiveRoomError('මෙම කාමර අංකය (Room Code) හමු නොවීය.');
            setShowLiveRoomModal(true);
            return;
          }
          setRemoteRoom(room);
          setRoomCode(room.roomCode);
          setRole('tv');
          setMyPlayerId(null);
          setIsTvMode(true);
        } catch {
          if (!cancelled) {
            setLiveRoomInitialTab('tv');
            setLiveRoomInitialCode(paramRoom);
            setLiveRoomError('TV තිරය සම්බන්ධ කිරීමේ දෝෂයකි.');
            setShowLiveRoomModal(true);
          }
        } finally {
          if (!cancelled) setLiveRoomBusy(false);
        }
        return;
      }

      // Check if returning player in sessionStorage is still in the room
      try {
        const savedRoom = normalizeRoomCode(window.sessionStorage.getItem('dnb_room_code') ?? '');
        const savedPlayerId = window.sessionStorage.getItem('dnb_player_id');
        const targetRoom = paramRoom || savedRoom;
        if (targetRoom && savedRoom === targetRoom && savedPlayerId) {
          const room = await fetchLiveRoom(targetRoom);
          if (cancelled) return;
          if (room && room.players.some((p) => p.id === savedPlayerId)) {
            setRemoteRoom(room);
            setRoomCode(room.roomCode);
            setRole('player');
            setMyPlayerId(savedPlayerId);
            return;
          }
        }
      } catch {
        // Ignore storage read failures
      }

      if (paramRoom && !cancelled) {
        setLiveRoomInitialTab('player');
        setLiveRoomInitialCode(paramRoom);
        setShowLiveRoomModal(true);
      }
    };

    void initFromQuery();
    return () => {
      cancelled = true;
    };
  }, []);

  // Unified mutation dispatcher for local state & Firebase RTDB transactions
  const mutateRoom = (updater: (current: SyncedRoomState) => SyncedRoomState | null) => {
    if (role === 'local') {
      setLocalRoom((prev) => updater(prev) ?? prev);
    } else if (roomCode) {
      void updateRoomTransaction(roomCode, updater).then((committed) => {
        if (committed) {
          applyServerSnapshot(committed);
        } else {
          // If transaction aborted (e.g. another device already cleared the modal), snap to server state
          void syncRoomFromServerRef.current(true);
        }
      });
    }
  };

  // Room Hosting / Joining / Leaving
  const handleHostRoom = async () => {
    setLiveRoomBusy(true);
    setLiveRoomError('');
    try {
      const base = localRoom;
      const created = await createLiveRoom({
        hostId: clientId,
        screen: base.screen,
        players: base.players,
        currentTurnIndex: base.currentTurnIndex,
        roundNumber: base.roundNumber,
        roundPopup: base.roundPopup,
        isSpinning: false,
        spinState: null,
        landedSliceId: null,
        activeModal: null,
        usedQuestionIds: base.usedQuestionIds,
        usedPromptIds: base.usedPromptIds,
        confettiCount: 0,
        allowPlayerDeviceActions: base.allowPlayerDeviceActions,
      });
      sound.playFanfare();
      setRemoteRoom(created);
      setRoomCode(created.roomCode);
      setRole('moderator');
      setMyPlayerId(null);
    } catch {
      setLiveRoomError('සජීවී කාමරය සෑදීමට නොහැකි විය. Firebase Database නීති පරීක්ෂා කරන්න.');
    } finally {
      setLiveRoomBusy(false);
    }
  };

  const handleJoinAsPlayer = async (code: string, name: string, avatarId: AvatarId) => {
    setLiveRoomBusy(true);
    setLiveRoomError('');
    try {
      const playerId = `p-${clientId}`;
      const { room, player } = await joinRoomAsPlayer(code, playerId, name, avatarId);
      try {
        window.sessionStorage.setItem('dnb_room_code', room.roomCode);
        window.sessionStorage.setItem('dnb_player_id', player.id);
      } catch {
        // Ignore storage errors
      }
      sound.playFanfare();
      setRemoteRoom(room);
      setRoomCode(room.roomCode);
      setRole('player');
      setMyPlayerId(player.id);
      setShowLiveRoomModal(false);
    } catch (err) {
      setLiveRoomError(err instanceof Error ? err.message : 'කාමරයට සම්බන්ධ වීමට නොහැකි විය.');
    } finally {
      setLiveRoomBusy(false);
    }
  };

  const handleJoinAsTv = async (code: string) => {
    setLiveRoomBusy(true);
    setLiveRoomError('');
    try {
      const room = await fetchLiveRoom(code);
      if (!room) {
        setLiveRoomError('මෙම කාමර අංකය (Room Code) හමු නොවීය.');
        return;
      }
      sound.playStealChime();
      setRemoteRoom(room);
      setRoomCode(room.roomCode);
      setRole('tv');
      setMyPlayerId(null);
      setIsTvMode(true);
      setShowLiveRoomModal(false);
    } catch {
      setLiveRoomError('TV තිරය සම්බන්ධ කිරීමේ දෝෂයකි.');
    } finally {
      setLiveRoomBusy(false);
    }
  };

  const handleToggleAllowPlayerActions = () => {
    if (!isModerator) return;
    mutateRoom((current) => ({
      ...current,
      allowPlayerDeviceActions: !current.allowPlayerDeviceActions,
    }));
  };

  const handleLeaveRoom = () => {
    try {
      window.sessionStorage.removeItem('dnb_room_code');
      window.sessionStorage.removeItem('dnb_player_id');
      if (window.location.search) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      // Ignore storage/history errors
    }
    setRole('local');
    setRoomCode(null);
    setRemoteRoom(null);
    setMyPlayerId(null);
    setLiveRoomError('');
    setShowLiveRoomModal(false);
  };

  // Global UI Toggles
  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
    if (!next) sound.playClick();
  };

  const toggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    if (next && muted) {
      setMuted(false);
      sound.setMuted(false);
    }
    sound.playClick();
  };

  const handleNextTrackAuto = () => {
    setMusicTrackIndex((prev) => (prev + 1) % MAIN_MENU_PLAYLIST.length);
  };

  const handleSkipMusicTrack = () => {
    setMusicTrackIndex((prev) => (prev + 1) % MAIN_MENU_PLAYLIST.length);
    if (!musicEnabled) {
      setMusicEnabled(true);
    }
    if (muted) {
      setMuted(false);
      sound.setMuted(false);
    }
    sound.playClick();
  };

  const toggleTvMode = () => {
    sound.playClick();
    const next = !isTvMode;
    setIsTvMode(next);
    try {
      if (next && document.fullscreenEnabled && !document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (!next && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore fullscreen restrictions inside embedded iframes
    }
  };

  // Lobby Handlers (Moderator / Local)
  const handleAddPlayer = () => {
    if (!canManagePlayers || players.length >= 8) return;
    sound.playClick();
    mutateRoom((current) => {
      if (current.players.length >= 8) return null;
      const nextIdx = current.players.length;
      const avatar = AVATAR_OPTIONS[nextIdx % AVATAR_OPTIONS.length].id;
      const defaultName = DEFAULT_NAMES[nextIdx % DEFAULT_NAMES.length];
      return {
        ...current,
        players: [
          ...current.players,
          {
            id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: defaultName,
            avatarId: avatar,
            score: 0,
          },
        ],
      };
    });
    setLobbyError('');
  };

  const handleRemovePlayer = (id: string) => {
    const minAllowed = screen === 'LOBBY' ? 0 : 2;
    if (!canManagePlayers || players.length <= minAllowed) return;
    sound.playClick();
    setConfirmRemovePlayerId(null);
    setLobbyError('');
    mutateRoom((current) => {
      const minCurrentAllowed = current.screen === 'LOBBY' ? 0 : 2;
      const removedIdx = current.players.findIndex((p) => p.id === id);
      if (removedIdx < 0 || current.players.length <= minCurrentAllowed) return null;

      const nextPlayers = current.players.filter((p) => p.id !== id);
      const oldLen = current.players.length;
      const oldSafeTurn = oldLen > 0 ? ((current.currentTurnIndex % oldLen) + oldLen) % oldLen : 0;

      let nextTurnIndex = 0;
      if (nextPlayers.length > 0) {
        nextTurnIndex = oldSafeTurn;
        if (removedIdx < oldSafeTurn) {
          nextTurnIndex = oldSafeTurn - 1;
        } else if (removedIdx === oldSafeTurn) {
          nextTurnIndex = oldSafeTurn % nextPlayers.length;
        }
      }

      let nextActiveModal = current.activeModal;
      let nextLandedSliceId = current.landedSliceId;
      let nextIsSpinning = current.isSpinning;
      let nextSpinState = current.spinState;

      if (removedIdx === oldSafeTurn) {
        nextIsSpinning = false;
        nextSpinState = null;
        if (!nextActiveModal) {
          nextLandedSliceId = null;
        }
      }

      if (nextActiveModal) {
        if (nextActiveModal.type === 'trivia') {
          const nextPassed = nextActiveModal.passedPlayerIds.filter((pid) => pid !== id);
          const stuckOnRemoved =
            nextActiveModal.answeringPlayerId === id ||
            (nextActiveModal.originalPlayerId === id && nextActiveModal.phase !== 'RESULT') ||
            (nextActiveModal.phase === 'STEAL_PICK' &&
              nextPlayers.every((p) => nextPassed.includes(p.id)));
          if (stuckOnRemoved) {
            nextActiveModal = null;
            nextLandedSliceId = null;
            nextIsSpinning = false;
          } else {
            nextActiveModal = {
              ...nextActiveModal,
              passedPlayerIds: nextPassed,
            };
          }
        } else if (
          nextActiveModal.type === 'duel' ||
          nextActiveModal.type === 'dice' ||
          nextActiveModal.type === 'lines'
        ) {
          if (nextActiveModal.activePlayerId === id || nextActiveModal.opponentId === id) {
            nextActiveModal = null;
            nextLandedSliceId = null;
            nextIsSpinning = false;
          }
        } else if (nextActiveModal.type === 'mutti') {
          if (nextActiveModal.activePlayerId === id) {
            nextActiveModal = null;
            nextLandedSliceId = null;
            nextIsSpinning = false;
          }
        }
      }

      return {
        ...current,
        players: nextPlayers,
        currentTurnIndex: nextTurnIndex,
        isSpinning: nextIsSpinning,
        spinState: nextSpinState,
        landedSliceId: nextLandedSliceId,
        activeModal: nextActiveModal,
      };
    });
  };

  const handleUpdatePlayerName = (id: string, name: string) => {
    if (!canManagePlayers) return;
    mutateRoom((current) => ({
      ...current,
      players: current.players.map((p) => (p.id === id ? { ...p, name } : p)),
    }));
    if (lobbyError) setLobbyError('');
  };

  const handleUpdatePlayerAvatar = (id: string, avatarId: AvatarId) => {
    if (!canManagePlayers) return;
    sound.playClick();
    mutateRoom((current) => ({
      ...current,
      players: current.players.map((p) => (p.id === id ? { ...p, avatarId } : p)),
    }));
  };

  const handleStartGame = () => {
    if (!isModerator) return;
    if (players.length < 2) {
      setLobbyError('අවම වශයෙන් ක්‍රීඩකයන් 2 දෙනෙකු අවශ්‍යයි.');
      return;
    }
    sound.playFanfare();
    setShowPlayerDrawer(false);
    mutateRoom((current) => {
      const trimmed = current.players.map((p, idx) => ({
        ...p,
        name: p.name.trim() || `ක්‍රීඩක ${idx + 1}`,
        score: 0,
      }));
      if (trimmed.length < 2) return null;
      return {
        ...current,
        players: trimmed,
        currentTurnIndex: 0,
        roundNumber: 1,
        roundPopup: 1,
        isSpinning: false,
        spinState: null,
        landedSliceId: null,
        activeModal: null,
        usedQuestionIds: [],
        usedPromptIds: [],
        screen: 'GAME',
      };
    });
  };

  const handleBackToLobby = () => {
    if (!isModerator) return;
    sound.playClick();
    mutateRoom((current) => ({
      ...current,
      screen: 'LOBBY',
      roundNumber: 1,
      roundPopup: null,
      isSpinning: false,
      spinState: null,
      landedSliceId: null,
      activeModal: null,
      players: current.players.map((p) => ({ ...p, score: 0 })),
    }));
  };

  // Wheel Spin Synchronization
  const spinLaunchTimerRef = useRef<number | null>(null);
  const spinStateRef = useRef(spinState);
  spinStateRef.current = spinState;

  useEffect(() => {
    return () => {
      if (spinLaunchTimerRef.current !== null) {
        window.clearTimeout(spinLaunchTimerRef.current);
      }
    };
  }, []);

  const commitModalForSpin = (completedSpinId: string, slice: WheelSlice) => {
    mutateRoom((current) => {
      if (current.activeModal !== null || current.spinState?.spinId !== completedSpinId) {
        return null;
      }
      const turnPlayer =
        current.players[current.currentTurnIndex % Math.max(1, current.players.length)] ??
        current.players[0];
      if (!turnPlayer) return null;

      if (slice.kind === 'trivia') {
        const { question, nextUsedQuestionIds } = pickRandomTriviaQuestion(
          current.usedQuestionIds
        );
        return {
          ...current,
          isSpinning: false,
          landedSliceId: slice.id,
          usedQuestionIds: nextUsedQuestionIds,
          activeModal: {
            type: 'trivia',
            question,
            originalPlayerId: turnPlayer.id,
            phase: 'ANSWERING',
            answeringPlayerId: turnPlayer.id,
            passedPlayerIds: [],
            timeLeft: 60,
            selectedOption: null,
            resultKind: null,
            penalizedPlayerId: null,
          },
        };
      }

      if (slice.kind === 'duel') {
        const { prompt, nextUsedPromptIds } = pickDuelPromptFromList(current.usedPromptIds);
        return {
          ...current,
          isSpinning: false,
          landedSliceId: slice.id,
          usedPromptIds: nextUsedPromptIds,
          activeModal: {
            type: 'duel',
            prompt,
            activePlayerId: turnPlayer.id,
            isDemo: false,
            step: 'PICK_OPPONENT',
            opponentId: null,
            currentBid: 0,
            highestBidderId: null,
            respondingPlayerId: null,
            timeLeft: 60,
            timerRunning: false,
            count: 0,
            winnerId: null,
            bidderSucceeded: false,
          },
        };
      }

      if (slice.kind === 'lines') {
        return {
          ...current,
          isSpinning: false,
          landedSliceId: slice.id,
          activeModal: {
            type: 'lines',
            activePlayerId: turnPlayer.id,
            step: 'PICK_OPPONENT',
            opponentId: null,
            markedLine: null,
            guessedLine: null,
          },
        };
      }

      if (slice.kind === 'mutti') {
        return {
          ...current,
          isSpinning: false,
          landedSliceId: slice.id,
          activeModal: {
            type: 'mutti',
            activePlayerId: turnPlayer.id,
            step: 'PICK_POT',
            pots: createMuttiPots(),
            selectedIndex: null,
          },
        };
      }

      return {
        ...current,
        isSpinning: false,
        landedSliceId: slice.id,
        activeModal: {
          type: 'dice',
          activePlayerId: turnPlayer.id,
          step: 'PICK_OPPONENT',
          opponentId: null,
          mode: 'high',
          p1Dice: null,
          p2Dice: null,
          rollingWho: null,
          isTie: false,
          winnerId: null,
        },
      };
    });
  };

  const commitModalForSpinRef = useRef(commitModalForSpin);
  commitModalForSpinRef.current = commitModalForSpin;

  const handleSpinStart = () => {
    if (!canSpinWheel || isSpinning || activeModal !== null || roundPopup !== null) return;
    const sliceIndex = Math.floor(Math.random() * WHEEL_SLICES.length);
    const insideRatio = 0.2 + Math.random() * 0.6;
    const extraTurns = 6 + Math.floor(Math.random() * 4);
    const spinId = `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    mutateRoom((current) => {
      if (current.isSpinning || current.activeModal !== null || current.roundPopup !== null) {
        return null;
      }
      return {
        ...current,
        isSpinning: true,
        landedSliceId: null,
        spinState: {
          spinId,
          sliceIndex,
          insideRatio,
          extraTurns,
          startedAt: Date.now(),
          initiatorId: clientId,
        },
      };
    });
  };

  const handleSpinEnd = (slice: WheelSlice) => {
    sound.playStealChime();
    const currentSpin = spinStateRef.current;
    const completedSpinId = currentSpin?.spinId ?? null;
    const shouldCommit = isModerator || currentSpin?.initiatorId === clientId;
    if (!shouldCommit || !completedSpinId) return;

    mutateRoom((current) => {
      if (!current.isSpinning || current.spinState?.spinId !== completedSpinId) return null;
      return {
        ...current,
        isSpinning: false,
        landedSliceId: slice.id,
      };
    });

    if (spinLaunchTimerRef.current !== null) {
      window.clearTimeout(spinLaunchTimerRef.current);
    }

    spinLaunchTimerRef.current = window.setTimeout(() => {
      spinLaunchTimerRef.current = null;
      commitModalForSpinRef.current(completedSpinId, slice);
    }, 520);
  };

  // Watchdog: recovers automatically if requestAnimationFrame or launch timer was throttled on mobile
  const activeSpinWatchId =
    (isSpinning || landedSliceId !== null) && activeModal === null
      ? spinState?.spinId ?? null
      : null;
  useEffect(() => {
    if (!activeSpinWatchId) return;
    const spin = spinStateRef.current;
    if (!spin || spin.spinId !== activeSpinWatchId) return;
    if (!isModerator && spin.initiatorId !== clientId) return;

    const watchdogId = window.setTimeout(() => {
      const latestSpin = spinStateRef.current;
      if (!latestSpin || latestSpin.spinId !== activeSpinWatchId) return;
      const slice = WHEEL_SLICES[latestSpin.sliceIndex] ?? WHEEL_SLICES[0];
      commitModalForSpinRef.current(activeSpinWatchId, slice);
    }, 6500);

    return () => window.clearTimeout(watchdogId);
  }, [activeSpinWatchId, isModerator, clientId]);

  // Trivia Handlers
  const handleTriviaSelectOption = (index: number) => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'trivia' || current.activeModal.phase !== 'ANSWERING') {
        return null;
      }
      const m = current.activeModal;
      const isRight = index === m.question.correctIndex;
      if (isRight) {
        return {
          ...current,
          players: awardPlayerPoints(current.players, m.answeringPlayerId, 1),
          confettiCount: current.confettiCount + 1,
          activeModal: {
            ...m,
            phase: 'RESULT',
            selectedOption: index,
            resultKind: 'correct',
          },
        };
      }
      return {
        ...current,
        players: awardPlayerPoints(current.players, m.answeringPlayerId, -1),
        activeModal: {
          ...m,
          phase: 'RESULT',
          selectedOption: index,
          resultKind: 'wrong',
          penalizedPlayerId: m.answeringPlayerId,
        },
      };
    });
  };

  const handleTriviaPass = () => {
    sound.playClick();
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'trivia' || current.activeModal.phase !== 'ANSWERING') {
        return null;
      }
      const m = current.activeModal;
      return {
        ...current,
        activeModal: {
          ...m,
          phase: 'STEAL_PICK',
          passedPlayerIds: m.passedPlayerIds.includes(m.answeringPlayerId)
            ? m.passedPlayerIds
            : [...m.passedPlayerIds, m.answeringPlayerId],
        },
      };
    });
  };

  const handleTriviaPickStealer = (playerId: string) => {
    sound.playClick();
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'trivia' || current.activeModal.phase !== 'STEAL_PICK') {
        return null;
      }
      return {
        ...current,
        activeModal: {
          ...current.activeModal,
          answeringPlayerId: playerId,
          timeLeft: 60,
          selectedOption: null,
          phase: 'ANSWERING',
        },
      };
    });
  };

  const handleTriviaNobodyKnows = () => {
    sound.playClick();
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'trivia' || current.activeModal.phase !== 'STEAL_PICK') {
        return null;
      }
      return {
        ...current,
        activeModal: {
          ...current.activeModal,
          resultKind: 'skipped',
          phase: 'RESULT',
        },
      };
    });
  };

  const handleTriviaTick = () => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'trivia' || current.activeModal.phase !== 'ANSWERING') {
        return null;
      }
      const m = current.activeModal;
      const next = Math.max(0, m.timeLeft - 1);
      if (next === 0) {
        return {
          ...current,
          players: awardPlayerPoints(current.players, m.answeringPlayerId, -1),
          activeModal: {
            ...m,
            timeLeft: 0,
            phase: 'RESULT',
            resultKind: 'timeout',
            penalizedPlayerId: m.answeringPlayerId,
          },
        };
      }
      return {
        ...current,
        activeModal: {
          ...m,
          timeLeft: next,
        },
      };
    });
  };

  // Shared Duel Updater (reused by both Live/Local room and local Demo Duel)
  const reduceDuelState = (
    m: SyncedDuelState,
    action:
      | { kind: 'pickOpponent'; id: string }
      | { kind: 'raiseBid'; increment: number }
      | { kind: 'callBluff' }
      | { kind: 'toggleTimer'; running: boolean }
      | { kind: 'tick' }
      | { kind: 'adjustCount'; delta: 1 | -1 }
      | { kind: 'failChallenge' }
  ): { nextDuel: SyncedDuelState; awardPlayerId: string | null; triggerWinConfetti: boolean } | null => {
    switch (action.kind) {
      case 'pickOpponent': {
        if (m.step !== 'PICK_OPPONENT') return null;
        return {
          nextDuel: {
            ...m,
            opponentId: action.id,
            currentBid: 0,
            highestBidderId: null,
            respondingPlayerId: m.activePlayerId,
            step: 'BIDDING',
          },
          awardPlayerId: null,
          triggerWinConfetti: false,
        };
      }
      case 'raiseBid': {
        if (m.step !== 'BIDDING' || !m.respondingPlayerId || !m.opponentId) return null;
        const nextBid = m.currentBid + action.increment;
        const nextResponder =
          m.respondingPlayerId === m.activePlayerId ? m.opponentId : m.activePlayerId;
        return {
          nextDuel: {
            ...m,
            currentBid: nextBid,
            highestBidderId: m.respondingPlayerId,
            respondingPlayerId: nextResponder,
          },
          awardPlayerId: null,
          triggerWinConfetti: false,
        };
      }
      case 'callBluff': {
        if (m.step !== 'BIDDING' || m.currentBid <= 0) return null;
        return {
          nextDuel: {
            ...m,
            timeLeft: 60,
            count: 0,
            timerRunning: false,
            step: 'CHALLENGE_TIMER',
          },
          awardPlayerId: null,
          triggerWinConfetti: false,
        };
      }
      case 'toggleTimer': {
        if (m.step !== 'CHALLENGE_TIMER') return null;
        return {
          nextDuel: {
            ...m,
            timerRunning: action.running,
          },
          awardPlayerId: null,
          triggerWinConfetti: false,
        };
      }
      case 'tick': {
        if (m.step !== 'CHALLENGE_TIMER' || !m.timerRunning) return null;
        const next = Math.max(0, m.timeLeft - 1);
        if (next === 0) {
          const challengerId =
            m.highestBidderId === m.activePlayerId
              ? m.opponentId ?? m.activePlayerId
              : m.activePlayerId;
          return {
            nextDuel: {
              ...m,
              timeLeft: 0,
              timerRunning: false,
              winnerId: challengerId,
              bidderSucceeded: false,
              step: 'RESULT',
            },
            awardPlayerId: challengerId,
            triggerWinConfetti: false,
          };
        }
        return {
          nextDuel: {
            ...m,
            timeLeft: next,
          },
          awardPlayerId: null,
          triggerWinConfetti: false,
        };
      }
      case 'adjustCount': {
        if (m.step !== 'CHALLENGE_TIMER') return null;
        const nextCount = Math.max(0, m.count + action.delta);
        if (action.delta > 0 && nextCount >= m.currentBid) {
          const bidderId = m.highestBidderId ?? m.activePlayerId;
          return {
            nextDuel: {
              ...m,
              count: nextCount,
              timerRunning: false,
              winnerId: bidderId,
              bidderSucceeded: true,
              step: 'RESULT',
            },
            awardPlayerId: bidderId,
            triggerWinConfetti: true,
          };
        }
        return {
          nextDuel: {
            ...m,
            count: nextCount,
          },
          awardPlayerId: null,
          triggerWinConfetti: false,
        };
      }
      case 'failChallenge': {
        if (m.step !== 'CHALLENGE_TIMER') return null;
        const challengerId =
          m.highestBidderId === m.activePlayerId
            ? m.opponentId ?? m.activePlayerId
            : m.activePlayerId;
        return {
          nextDuel: {
            ...m,
            timerRunning: false,
            winnerId: challengerId,
            bidderSucceeded: false,
            step: 'RESULT',
          },
          awardPlayerId: challengerId,
          triggerWinConfetti: false,
        };
      }
    }
  };

  const dispatchDuelAction = (
    action: Parameters<typeof reduceDuelState>[1],
    isDemoInstance = false
  ) => {
    if (isDemoInstance) {
      setDemoDuelState((prev) => {
        if (!prev) return prev;
        const res = reduceDuelState(prev, action);
        if (!res) return prev;
        if (res.triggerWinConfetti) {
          setConfettiTrigger((c) => c + 1);
        }
        return res.nextDuel;
      });
      return;
    }

    mutateRoom((current) => {
      if (current.activeModal?.type !== 'duel') return null;
      const res = reduceDuelState(current.activeModal, action);
      if (!res) return null;
      return {
        ...current,
        players: res.awardPlayerId
          ? awardPlayerPoints(current.players, res.awardPlayerId, 2)
          : current.players,
        confettiCount: res.triggerWinConfetti ? current.confettiCount + 1 : current.confettiCount,
        activeModal: res.nextDuel,
      };
    });
  };

  // Dice Duel Handlers
  const handleDicePickOpponent = (id: string) => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'dice' || current.activeModal.step !== 'PICK_OPPONENT') {
        return null;
      }
      return {
        ...current,
        activeModal: {
          ...current.activeModal,
          opponentId: id,
          step: 'PICK_MODE',
        },
      };
    });
  };

  const handleDicePickMode = (mode: 'high' | 'low') => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'dice' || current.activeModal.step !== 'PICK_MODE') {
        return null;
      }
      return {
        ...current,
        activeModal: {
          ...current.activeModal,
          mode,
          p1Dice: null,
          p2Dice: null,
          rollingWho: null,
          isTie: false,
          winnerId: null,
          step: 'ROLLING',
        },
      };
    });
  };

  const handleDiceStartRoll = (who: 'p1' | 'p2') => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'dice' || current.activeModal.step !== 'ROLLING') {
        return null;
      }
      if (current.activeModal.rollingWho !== null) return null;
      return {
        ...current,
        activeModal: {
          ...current.activeModal,
          rollingWho: who,
        },
      };
    });
  };

  const handleDiceCommitRoll = (who: 'p1' | 'p2', dice: [number, number]) => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'dice' || current.activeModal.step !== 'ROLLING') {
        return null;
      }
      const m = current.activeModal;
      if (who === 'p1') {
        return {
          ...current,
          activeModal: {
            ...m,
            rollingWho: null,
            p1Dice: dice,
          },
        };
      }

      const p1Sum = (m.p1Dice?.[0] ?? 0) + (m.p1Dice?.[1] ?? 0);
      const p2Sum = dice[0] + dice[1];

      if (p1Sum === p2Sum || !m.opponentId) {
        return {
          ...current,
          activeModal: {
            ...m,
            rollingWho: null,
            p2Dice: dice,
            isTie: true,
          },
        };
      }

      const p1Wins = m.mode === 'high' ? p1Sum > p2Sum : p1Sum < p2Sum;
      const winId = p1Wins ? m.activePlayerId : m.opponentId;
      return {
        ...current,
        players: awardPlayerPoints(current.players, winId, 2),
        confettiCount: current.confettiCount + 1,
        activeModal: {
          ...m,
          rollingWho: null,
          p2Dice: dice,
          isTie: false,
          winnerId: winId,
          step: 'RESULT',
        },
      };
    });
  };

  const handleDiceRerollTie = () => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'dice' || current.activeModal.step !== 'ROLLING') {
        return null;
      }
      return {
        ...current,
        activeModal: {
          ...current.activeModal,
          p1Dice: null,
          p2Dice: null,
          rollingWho: null,
          isTie: false,
        },
      };
    });
  };

  // Iri Allanna Handlers
  const handleLinesPickOpponent = (id: string) => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'lines' || current.activeModal.step !== 'PICK_OPPONENT') {
        return null;
      }
      return {
        ...current,
        activeModal: {
          ...current.activeModal,
          opponentId: id,
          markedLine: null,
          guessedLine: null,
          step: 'MARK_LINE',
        },
      };
    });
  };

  const handleLinesMark = (lineNumber: number) => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'lines' || current.activeModal.step !== 'MARK_LINE') {
        return null;
      }
      return {
        ...current,
        activeModal: {
          ...current.activeModal,
          markedLine: lineNumber,
          guessedLine: null,
          step: 'GUESS_LINE',
        },
      };
    });
  };

  const handleLinesGuess = (lineNumber: number) => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'lines' || current.activeModal.step !== 'GUESS_LINE') {
        return null;
      }
      const m = current.activeModal;
      const isMatch = m.markedLine !== null && m.markedLine === lineNumber;
      let nextPlayers = awardPlayerPoints(current.players, m.activePlayerId, 1);
      if (isMatch && m.opponentId) {
        nextPlayers = awardPlayerPoints(nextPlayers, m.opponentId, 1);
      }
      return {
        ...current,
        players: nextPlayers,
        confettiCount: isMatch ? current.confettiCount + 1 : current.confettiCount,
        activeModal: {
          ...m,
          guessedLine: lineNumber,
          step: 'RESULT',
        },
      };
    });
  };

  // Kana Mutti Handler
  const handleMuttiSelectPot = (potIndex: number) => {
    mutateRoom((current) => {
      if (current.activeModal?.type !== 'mutti' || current.activeModal.step !== 'PICK_POT') {
        return null;
      }
      const m = current.activeModal;
      const content = m.pots[potIndex];
      if (!content) return null;

      let nextPlayers = current.players;
      let confettiDelta = 0;

      if (content === 'water') {
        nextPlayers = awardPlayerPoints(current.players, m.activePlayerId, 2);
        confettiDelta = 1;
      } else if (
        content === 'kewum' ||
        content === 'kokis' ||
        content === 'kiri_topi'
      ) {
        nextPlayers = current.players.map((p) =>
          p.id !== m.activePlayerId ? { ...p, score: p.score + 1 } : p
        );
        confettiDelta = 1;
      }

      return {
        ...current,
        players: nextPlayers,
        confettiCount: current.confettiCount + confettiDelta,
        activeModal: {
          ...m,
          selectedIndex: potIndex,
          step: 'RESULT',
        },
      };
    });
  };

  // Demo Duel & Turn Advance
  const handleStartDemoDuel = () => {
    sound.playStealChime();
    setShowQuickInfo(false);
    const demoCandidates = DUEL_PROMPTS.filter((p) => p.id === 'dp-1' || p.id === 'dp-2');
    const prompt =
      demoCandidates[Math.floor(Math.random() * demoCandidates.length)] ?? DUEL_PROMPTS[0];
    setDemoDuelState({
      type: 'duel',
      prompt,
      activePlayerId: activePlayer?.id ?? 'p-1',
      isDemo: true,
      step: 'PICK_OPPONENT',
      opponentId: null,
      currentBid: 0,
      highestBidderId: null,
      respondingPlayerId: null,
      timeLeft: 60,
      timerRunning: false,
      count: 0,
      winnerId: null,
      bidderSucceeded: false,
    });
  };

  const handleStartDemoMutti = () => {
    sound.playStealChime();
    setShowQuickInfo(false);
    setDemoMuttiState({
      type: 'mutti',
      activePlayerId: activePlayer?.id ?? 'p-1',
      isDemo: true,
      step: 'PICK_POT',
      pots: createMuttiPots(),
      selectedIndex: null,
    });
  };

  const handleDemoMuttiSelectPot = (potIndex: number) => {
    setDemoMuttiState((prev) => {
      if (!prev || prev.step !== 'PICK_POT') return prev;
      const content = prev.pots[potIndex];
      if (!content) return prev;
      if (content === 'water' || content === 'kewum' || content === 'kokis' || content === 'kiri_topi') {
        setConfettiTrigger((c) => c + 1);
      }
      return {
        ...prev,
        selectedIndex: potIndex,
        step: 'RESULT',
      };
    });
  };

  const handleCompleteTurn = () => {
    mutateRoom((current) => {
      if (current.activeModal === null) return null;
      const len = Math.max(1, current.players.length);
      const nextTurnIndex = (current.currentTurnIndex + 1) % len;
      const cycleCompleted = nextTurnIndex === 0;
      const nextRoundNumber = cycleCompleted
        ? current.roundNumber + 1
        : current.roundNumber;
      return {
        ...current,
        activeModal: null,
        landedSliceId: null,
        isSpinning: false,
        currentTurnIndex: nextTurnIndex,
        roundNumber: nextRoundNumber,
        roundPopup: cycleCompleted ? nextRoundNumber : null,
      };
    });
  };

  const handleDismissRoundPopup = () => {
    sound.playClick();
    mutateRoom((current) => {
      if (current.roundPopup === null) return null;
      return {
        ...current,
        roundPopup: null,
      };
    });
  };

  const activeWaterModal =
    activeModal?.type === 'mutti'
      ? activeModal
      : demoMuttiState;

  const isBlueWaterSplashed =
    activeWaterModal !== null &&
    activeWaterModal.step === 'RESULT' &&
    activeWaterModal.selectedIndex !== null &&
    activeWaterModal.pots[activeWaterModal.selectedIndex] === 'water';

  return (
    <div
      className={`veranda-pattern relative flex flex-col ${
        isTvMode ? 'min-h-screen lg:min-h-0 lg:h-dvh lg:overflow-hidden' : 'min-h-screen'
      }`}
    >
      <VerandaBackdrop />
      <BackgroundMusic
        enabled={musicEnabled && role !== 'player' && screen === 'LOBBY'}
        muted={muted}
        ducked={
          showQuickInfo ||
          showLiveRoomModal ||
          showPlayerDrawer ||
          demoDuelState !== null ||
          demoMuttiState !== null
        }
        trackIndex={musicTrackIndex}
        onNextTrack={handleNextTrackAuto}
      />
      <ConfettiOverlay trigger={confettiTrigger} />
      <BlueWaterSplashOverlay active={isBlueWaterSplashed} />

      {/* Top Navigation Bar */}
      <header
        className={`relative z-10 w-full mx-auto px-3 sm:px-6 flex flex-wrap items-center justify-between gap-2.5 shrink-0 ${
          isTvMode ? 'max-w-[1680px] pt-3 pb-1.5' : 'max-w-6xl pt-4 sm:pt-8 pb-3'
        }`}
      >
        <div className="flex items-center gap-3 max-w-full min-w-0 bg-[#FFF9EE]/95 px-3.5 py-1.5 rounded-2xl border-2 border-[#3B261D] shadow-[0_3px_0_#3B261D]">
          <span
            className={`font-display font-bold text-[#3B261D] tracking-tight whitespace-nowrap truncate ${
              isTvMode ? 'text-xl sm:text-3xl' : 'text-base sm:text-2xl'
            }`}
          >
            DANNE NA BAN <span className="text-[#C85A32] font-sinhala">(දන්නේ නෑ බං)</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-start sm:justify-end gap-2 w-full sm:w-auto min-w-0">
          {role !== 'player' && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setLiveRoomError('');
                setLiveRoomInitialTab(role === 'tv' ? 'tv' : 'host');
                setShowLiveRoomModal(true);
              }}
              aria-label="සජීවී කාමරය"
              className={`retro-btn px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                role !== 'local' && roomCode
                  ? 'bg-[#6B8E4E] hover:bg-[#5e7f43] text-[#FFF9EE]'
                  : 'bg-[#FFF9EE] hover:bg-[#3E8E8C]/20 text-[#3B261D]'
              }`}
            >
              <Radio className={`w-4 h-4 ${role !== 'local' && roomCode ? 'text-[#FFF9EE]' : 'text-[#C85A32]'}`} />
              {role !== 'local' && roomCode ? (
                <span className="font-display tracking-wider">LIVE · {roomCode}</span>
              ) : (
                <span className="font-sinhala">සජීවී කාමරය</span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowQuickInfo(true);
            }}
            aria-label="ක්‍රීඩා කරන හැටි"
            className="retro-btn bg-[#FFF9EE] hover:bg-[#E6B33D]/30 text-[#3B261D] px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[#C85A32]" />
            <span className="font-sinhala">ක්‍රීඩා නීති</span>
          </button>

          {role !== 'player' && (
            <button
              type="button"
              onClick={toggleTvMode}
              aria-pressed={isTvMode}
              aria-label={isTvMode ? 'සාමාන්‍ය පෙනුමට මාරු වන්න' : 'ටීවී පෙනුමට මාරු වන්න'}
              className={`retro-btn px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                isTvMode
                  ? 'bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE]'
                  : 'bg-[#FFF9EE] hover:bg-[#3E8E8C]/20 text-[#3B261D]'
              }`}
            >
              {isTvMode ? <Monitor className="w-4 h-4" /> : <Tv className="w-4 h-4 text-[#3E8E8C]" />}
              <span className="font-display">{isTvMode ? 'Exit TV' : 'TV View'}</span>
            </button>
          )}

          {role !== 'player' && screen === 'LOBBY' && (
            <>
              <button
                type="button"
                onClick={toggleMusic}
                aria-pressed={musicEnabled && !muted}
                aria-label={musicEnabled ? 'පසුබිම් සංගීතය නවත්වන්න' : 'පසුබිම් සංගීතය වාදනය කරන්න'}
                className={`retro-btn px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  musicEnabled && !muted
                    ? 'bg-[#E6B33D]/45 hover:bg-[#E6B33D]/65 text-[#3B261D]'
                    : 'bg-[#FFF9EE] hover:bg-[#E6B33D]/30 text-[#3B261D]'
                }`}
              >
                <Music
                  className={`w-4 h-4 ${
                    musicEnabled && !muted ? 'text-[#C85A32]' : 'text-[#3B261D]/45'
                  }`}
                />
                <span className="font-display">
                  {musicEnabled && !muted ? 'Music On' : 'Music Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSkipMusicTrack}
                aria-label={`ඊළඟ ගීතය (${musicTrackIndex + 1}/${MAIN_MENU_PLAYLIST.length})`}
                title={`ඊළඟ ගීතය (${musicTrackIndex + 1}/${MAIN_MENU_PLAYLIST.length})`}
                className="retro-btn bg-[#FFF9EE] hover:bg-[#E6B33D]/30 text-[#3B261D] px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <SkipForward className="w-4 h-4 text-[#C85A32]" />
                <span className="font-display tabular-nums">
                  {musicTrackIndex + 1}/{MAIN_MENU_PLAYLIST.length}
                </span>
              </button>
            </>
          )}

          {role !== 'player' && (
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'ශබ්දය සක්‍රීය කරන්න' : 'ශබ්දය නිහඬ කරන්න'}
              className="retro-btn bg-[#FFF9EE] hover:bg-[#E6B33D]/30 text-[#3B261D] px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 text-[#C85A32]" /> : <Volume2 className="w-4 h-4 text-[#3E8E8C]" />}
              <span className="font-display">{muted ? 'Unmute' : 'Mute'}</span>
            </button>
          )}

          {role === 'player' && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                handleLeaveRoom();
              }}
              className="retro-btn bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-display">Exit Game</span>
            </button>
          )}

          {screen === 'GAME' && isModerator && (
            <button
              type="button"
              onClick={handleBackToLobby}
              className="retro-btn bg-[#E6B33D] hover:bg-[#d9a62e] text-[#3B261D] px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="font-sinhala">නව තරගයක්</span>
            </button>
          )}
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main
        className={`relative z-10 flex-1 w-full mx-auto px-3 sm:px-6 ${
          isTvMode
            ? 'max-w-[1680px] lg:min-h-0 flex flex-col lg:overflow-hidden pb-3'
            : 'max-w-6xl pb-10'
        }`}
      >
        {role === 'player' ? (
          /* DEDICATED JOINED PLAYER VIEW: Turn Banner + Wheel Only (No Scoreboard) */
          <div className="mt-2 space-y-5 max-w-2xl mx-auto">
            {(() => {
              const me = players.find((p) => p.id === myPlayerId) ?? activePlayer;
              const isMyTurn = screen === 'GAME' && myPlayerId !== null && activePlayer?.id === myPlayerId;
              const bannerPlayer = screen === 'LOBBY' ? me : activePlayer;

              return (
                <section
                  className={`retro-card rounded-3xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 ${
                    isMyTurn ? 'bg-[#E6B33D]/35' : ''
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    {bannerPlayer && (
                      <CartoonAvatar avatarId={bannerPlayer.avatarId} size={56} className="shrink-0" />
                    )}
                    <div>
                      <p className="font-bold text-[#C85A32] font-sinhala text-xs sm:text-sm">
                        {screen === 'LOBBY'
                          ? `කාමරය · ${roomCode ?? ''}`
                          : `${getSinhalaRoundLabel(roundNumber)} · ${
                              isMyTurn ? 'ඔබේ වාරයයි!' : 'දැන් රෝදය කරකවන්නේ'
                            }`}
                      </p>
                      <h1 className="font-extrabold text-[#3B261D] leading-tight text-2xl sm:text-3xl">
                        {bannerPlayer?.name}
                      </h1>
                    </div>
                  </div>

                  {screen === 'LOBBY' ? (
                    <p className="font-bold text-[#3B261D]/80 font-sinhala text-sm sm:text-base">
                      පාලක විසින් තරගය අරඹන තෙක් රැඳී සිටින්න...
                    </p>
                  ) : landedSlice ? (
                    <div
                      className="rounded-2xl border-2 border-[#3B261D] font-sinhala font-extrabold flex items-center gap-2 px-4 py-2 text-base sm:text-lg"
                      style={{ backgroundColor: landedSlice.color, color: landedSlice.textColor }}
                    >
                      <Sparkles className="w-5 h-5" />
                      <span>{landedSlice.label}</span>
                    </div>
                  ) : (
                    <p className="font-bold text-[#3B261D]/80 font-sinhala text-sm sm:text-base">
                      {isSpinning
                        ? 'රෝදය කැරකෙමින් පවතී...'
                        : canSpinWheel
                        ? 'රෝදය කරකවන්න SPIN ඔබන්න!'
                        : `${activePlayer?.name ?? ''} රෝදය කරකවන තෙක් රැඳී සිටින්න...`}
                    </p>
                  )}
                </section>
              );
            })()}

            <section className="retro-card rounded-3xl p-5 sm:p-8 flex flex-col items-center justify-center">
              <SpinningWheel
                isSpinning={isSpinning}
                disabled={screen !== 'GAME' || activeModal !== null || roundPopup !== null}
                canSpin={screen === 'GAME' && canSpinWheel}
                tvMode={false}
                remoteSpin={spinState}
                onSpinStart={handleSpinStart}
                onSpinEnd={handleSpinEnd}
              />
            </section>
          </div>
        ) : screen === 'LOBBY' ? (
          isTvMode ? (
            /* TV LOBBY: Top = Veranda + Title/Desc/Players/Start tucked cleanly together; Bottom = Full-width Giant QR Band */
            <div className="lg:flex-1 lg:min-h-0 flex flex-col lg:overflow-hidden">
              <section className="retro-card rounded-3xl p-4 sm:p-5 lg:p-5 lg:flex-1 lg:min-h-0 flex flex-col gap-3 lg:overflow-hidden">
                {/* Top Split: Veranda Artwork (Left) + Title, Description, Player Strip & Start CTA (Right, tucked upward) */}
                <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-4 lg:gap-5 items-stretch">
                  <div className="rounded-2xl overflow-hidden border-[3.5px] border-[#3B261D] shadow-[0_5px_0_#3B261D] bg-[#FBF3E4] min-h-[190px] h-full">
                    <img
                      src="/assets/veranda_scene.png"
                      alt="Sri Lankan friends playing a party wheel game on a sunny tropical veranda"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  {/* Right Column: Title/Description with Player Details & Start CTA grouped tightly up near description */}
                  <div className="flex flex-col justify-start min-h-0 gap-2 lg:gap-2.5">
                    <div className="text-center lg:text-left">
                      <div className="hidden [@media(min-height:800px)]:flex justify-center lg:justify-start items-center gap-2 mb-1">
                        <CartoonAvatar avatarId="01-sunil" size={32} />
                        <CartoonAvatar avatarId="02-ruwani" size={32} />
                        <CartoonAvatar avatarId="03-kasun" size={32} />
                        <CartoonAvatar avatarId="04-nilmini" size={32} />
                      </div>

                      <h1 className="font-display text-3xl sm:text-4xl [@media(min-height:840px)]:text-5xl font-bold text-[#3B261D] tracking-tight leading-none">
                        DANNE NA BAN
                        <span className="block text-[#C85A32] font-sinhala text-2xl sm:text-3xl [@media(min-height:840px)]:text-4xl mt-0.5">
                          දන්නේ නෑ බං
                        </span>
                      </h1>

                      <p className="mt-1 text-xs sm:text-sm font-semibold text-[#3B261D]/85 font-sinhala leading-snug">
                        ක්‍රිකට්, කාටූන්, සිංහල ගීත, වෙළෙඳ නාම ඇතුළු තවත් ගොඩක් දේ ගැන මරු ප්‍රශ්න එක්ක,{' '}
                        <strong className="text-[#C85A32]">වරෙන් වලියට</strong> ලංසු සටන්,{' '}
                        <strong className="text-[#8C4256]">වැඩි අඩු</strong>, <strong className="text-[#2E6F6D]">ඉරි අල්ලන්න</strong> සහ{' '}
                        <strong className="text-[#2D6A9F]">කණා මුට්ටි</strong> සමඟ සුපිරි සිංහල සාද ක්‍රීඩාව!
                      </p>
                    </div>

                    {/* Player Strip placed right near Description */}
                    <div className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-2.5 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-extrabold text-[#3B261D] font-sinhala">
                          ක්‍රීඩකයන් ({players.length}/8)
                        </span>
                        {canManagePlayers && (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setShowPlayerDrawer(true);
                            }}
                            className="retro-btn bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] px-3 py-1 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Users className="w-4 h-4" />
                            <span className="font-sinhala">ක්‍රීඩකයන් තෝරන්න</span>
                          </button>
                        )}
                      </div>

                      {players.length === 0 ? (
                        <p className="text-xs sm:text-sm font-bold text-[#3B261D]/70 font-sinhala py-1">
                          තවම ක්‍රීඩකයන් නැත — ක්‍රීඩකයන් එක් කරන්න හෝ දුරකථනයෙන් එක්වන්න.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {players.map((p) => (
                            <div
                              key={p.id}
                              className={`border-2 border-[#3B261D] rounded-xl px-2 py-0.5 flex items-center gap-1.5 ${
                                p.id === myPlayerId ? 'bg-[#E6B33D]/50' : 'bg-[#FFF9EE]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  if (!canManagePlayers) return;
                                  sound.playClick();
                                  setShowPlayerDrawer(true);
                                }}
                                className={`flex items-center gap-1.5 ${
                                  canManagePlayers ? 'cursor-pointer' : 'cursor-default'
                                }`}
                              >
                                <CartoonAvatar avatarId={p.avatarId} size={22} />
                                <span className="text-xs font-bold text-[#3B261D] truncate max-w-[84px]">
                                  {p.name}
                                </span>
                              </button>

                              {canManagePlayers && (
                                confirmRemovePlayerId === p.id ? (
                                  <div className="flex items-center gap-1 ml-0.5">
                                    <button
                                      type="button"
                                      onClick={() => handleRemovePlayer(p.id)}
                                      aria-label={`${p.name} ඉවත් කිරීම තහවුරු කරන්න`}
                                      className="bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] rounded-md px-1.5 py-0.5 text-[10px] font-extrabold font-sinhala cursor-pointer"
                                    >
                                      ඉවත්
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        sound.playClick();
                                        setConfirmRemovePlayerId(null);
                                      }}
                                      aria-label="අවලංගු කරන්න"
                                      className="bg-[#FBF3E4] hover:bg-[#E6B33D]/40 text-[#3B261D] rounded-md p-0.5 cursor-pointer"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      sound.playClick();
                                      setConfirmRemovePlayerId(p.id);
                                    }}
                                    aria-label={`${p.name} ඉවත් කරන්න`}
                                    title={`${p.name} ඉවත් කරන්න`}
                                    className="text-[#C85A32]/75 hover:text-[#C85A32] p-0.5 rounded-md hover:bg-[#C85A32]/15 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {lobbyError && (
                      <p className="text-xs sm:text-sm font-bold text-[#C85A32] font-sinhala text-center">
                        {lobbyError}
                      </p>
                    )}

                    {/* Primary Start CTA or Waiting Banner */}
                    {isModerator ? (
                      <button
                        type="button"
                        onClick={handleStartGame}
                        className="retro-btn w-full flex-wrap bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] px-5 py-2.5 [@media(min-height:840px)]:py-3.5 rounded-2xl text-base sm:text-xl font-extrabold flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        <Play className="w-5 h-5 fill-current" />
                        <span className="font-display">Start Game</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sinhala">ක්‍රීඩාව අරඹන්න</span>
                      </button>
                    ) : (
                      <div className="bg-[#E6B33D]/30 border-2 border-[#3B261D] rounded-2xl px-4 py-2.5 text-center">
                        <p className="font-extrabold text-sm sm:text-base text-[#3B261D] font-sinhala">
                          පාලක විසින් තරගය අරඹන තෙක් රැඳී සිටින්න...
                        </p>
                        {roomCode && (
                          <p className="text-xs font-bold text-[#C85A32] font-display tracking-wider mt-0.5">
                            ROOM CODE: {roomCode}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Lower Whole Space: Giant QR + Room Code Join Bar */}
                {role !== 'local' && roomCode && (
                  <div
                    data-tv-qr-bar="true"
                    className="shrink-0 bg-[#FFF9EE] border-[3px] border-[#3B261D] shadow-[0_4px_0_#3B261D] rounded-2xl px-5 py-2.5 [@media(min-height:840px)]:py-3.5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm sm:text-lg xl:text-xl font-extrabold text-[#3E8E8C] font-sinhala leading-snug">
                        දුරකථනයෙන් එක්වීමට QR Code එක Scan කරන්න!
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-[#3B261D]/75 font-sinhala">
                        නැත්නම් කාමර අංකය (Room Code) ඇතුළත් කර එක්වන්න
                      </p>
                      <div className="flex flex-wrap items-baseline gap-3 pt-1">
                        <span className="text-xs sm:text-sm font-bold text-[#3B261D]/70 font-display uppercase tracking-wider">
                          ROOM CODE
                        </span>
                        <span className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-widest text-[#C85A32] leading-none">
                          {roomCode}
                        </span>
                      </div>
                    </div>

                    <RoomQrCode
                      roomCode={roomCode}
                      size={220}
                      className="p-2"
                      svgClassName="w-36 h-36 sm:w-40 sm:h-40 lg:w-36 lg:h-36 [@media(min-height:800px)]:w-48 [@media(min-height:800px)]:h-48 [@media(min-height:920px)]:w-64 [@media(min-height:920px)]:h-64"
                    />
                  </div>
                )}
              </section>
            </div>
          ) : (
            <div className="space-y-6 mt-2">
              {/* Standard Lobby Hero Showcase */}
              <section className="retro-card rounded-3xl p-5 sm:p-7 overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  <div className="rounded-2xl overflow-hidden border-[3px] border-[#3B261D] shadow-[0_4px_0_#3B261D] bg-[#FBF3E4] min-h-[210px]">
                    <img
                      src="/assets/veranda_scene.png"
                      alt="Sri Lankan friends playing a party wheel game on a sunny tropical veranda"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col justify-center text-center lg:text-left">
                    <div className="flex justify-center lg:justify-start items-center gap-3 mb-3">
                      <CartoonAvatar avatarId="01-sunil" size={52} />
                      <CartoonAvatar avatarId="02-ruwani" size={52} />
                      <CartoonAvatar avatarId="03-kasun" size={52} />
                      <CartoonAvatar avatarId="04-nilmini" size={52} />
                    </div>

                    <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#3B261D] tracking-tight text-balance">
                      DANNE NA BAN
                      <span className="block text-[#C85A32] font-sinhala text-2xl sm:text-4xl mt-1">
                        දන්නේ නෑ බං
                      </span>
                    </h1>

                    <p className="mt-3 text-base sm:text-lg font-semibold text-[#3B261D]/85 font-sinhala leading-relaxed">
                      ක්‍රිකට්, කාටූන්, සිංහල ගීත, වෙළෙඳ නාම ඇතුළු තවත් ගොඩක් දේ ගැන මරු ප්‍රශ්න එක්ක,{' '}
                      <strong className="text-[#C85A32]">වරෙන් වලියට</strong> ලංසු සටන්,{' '}
                      <strong className="text-[#8C4256]">වැඩි අඩු</strong>, <strong className="text-[#2E6F6D]">ඉරි අල්ලන්න</strong> සහ{' '}
                      <strong className="text-[#2D6A9F]">කණා මුට්ටි</strong> සමඟ සුපිරි සිංහල සාද ක්‍රීඩාව!
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1 text-sm font-bold text-[#3B261D]/80 font-sinhala">
                      <span>ප්‍රශ්න! ප්‍රශ්න! ප්‍රශ්න!</span>
                      <span aria-hidden="true">·</span>
                      <span>වරෙන් වලියට</span>
                      <span aria-hidden="true">·</span>
                      <span>වැඩි අඩු</span>
                      <span aria-hidden="true">·</span>
                      <span>ඉරි අල්ලන්න</span>
                      <span aria-hidden="true">·</span>
                      <span>කණා මුට්ටි</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Player Setup Section (Moderator/Local/TV) OR Live Room Waiting Panel (Joined Player) */}
              {canManagePlayers ? (
                <section className="retro-card rounded-3xl p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-[#3B261D] font-sinhala">
                        ක්‍රීඩකයන් එක් කරන්න ({players.length}/8)
                      </h2>
                      <p className="text-sm font-medium text-[#3B261D]/75 font-sinhala">
                        නම් ලියා ඔබ කැමති කාටූන් චරිතය තෝරන්න
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddPlayer}
                      disabled={players.length >= 8}
                      className="retro-btn bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] px-4 py-2.5 rounded-2xl font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="font-sinhala">ක්‍රීඩකයෙක් එක් කරන්න</span>
                    </button>
                  </div>

                  {role !== 'local' && roomCode && (
                    <div className="mb-5 bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <RoomQrCode roomCode={roomCode} size={92} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#3B261D]/70 font-sinhala">
                            ක්‍රීඩකයන්ට දුරකථනයෙන් එක්වීමට QR Scan කරන්න
                          </p>
                          <div className="flex items-baseline gap-2.5 mt-0.5">
                            <span className="text-xs font-bold text-[#3E8E8C] font-display uppercase tracking-wider">
                              ROOM CODE
                            </span>
                            <span className="font-display text-3xl font-bold tracking-widest text-[#C85A32]">
                              {roomCode}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setShowLiveRoomModal(true);
                        }}
                        className="retro-btn bg-[#FFF9EE] hover:bg-[#E6B33D]/25 text-[#3B261D] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm font-sinhala cursor-pointer"
                      >
                        Links &amp; සැකසුම්
                      </button>
                    </div>
                  )}

                  {lobbyError && (
                    <p className="mb-3 text-sm font-bold text-[#C85A32] font-sinhala">
                      {lobbyError}
                    </p>
                  )}

                  {players.length === 0 ? (
                    <div className="bg-[#FBF3E4] border-2 border-dashed border-[#3B261D]/45 rounded-2xl p-6 text-center">
                      <p className="text-sm sm:text-base font-bold text-[#3B261D]/75 font-sinhala">
                        තවම ක්‍රීඩකයන් නැත. ඉහත &ldquo;ක්‍රීඩකයෙක් එක් කරන්න&rdquo; ඔබන්න හෝ ක්‍රීඩකයන්ට Room Code එකෙන් එක්වීමට දෙන්න.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {players.map((player, index) => (
                        <div
                          key={player.id}
                          className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-4 flex flex-col gap-3.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <CartoonAvatar avatarId={player.avatarId} size={58} className="shrink-0" />

                            <div className="flex-1 min-w-0">
                              <label
                                htmlFor={`player-name-${player.id}`}
                                className="block text-xs font-bold text-[#3B261D]/70 font-sinhala mb-1"
                              >
                                ක්‍රීඩක {index + 1}
                              </label>
                              <input
                                id={`player-name-${player.id}`}
                                type="text"
                                value={player.name}
                                maxLength={20}
                                onChange={(e) => handleUpdatePlayerName(player.id, e.target.value)}
                                placeholder={`ක්‍රීඩක ${index + 1}`}
                                className="w-full bg-[#FFF9EE] border-2 border-[#3B261D] rounded-xl px-3 py-2 font-bold text-[#3B261D] focus:outline-none focus:ring-2 focus:ring-[#C85A32]"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemovePlayer(player.id)}
                              aria-label={`${player.name} ඉවත් කරන්න`}
                              className="retro-btn bg-[#FFF9EE] hover:bg-[#C85A32]/15 text-[#C85A32] w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* 10-Character Selector Grid (5x2) */}
                          <div>
                            <p className="text-xs font-bold text-[#3B261D]/70 font-sinhala mb-2">
                              චරිතය තෝරන්න:
                            </p>
                            <div className="grid grid-cols-5 gap-1.5">
                              {AVATAR_OPTIONS.map((av) => {
                                const selected = player.avatarId === av.id;
                                return (
                                  <button
                                    key={av.id}
                                    type="button"
                                    onClick={() => handleUpdatePlayerAvatar(player.id, av.id)}
                                    title={av.label}
                                    aria-label={av.label}
                                    className={`p-1 gap-0.5 rounded-xl border-2 transition-transform cursor-pointer flex flex-col items-center ${
                                      selected
                                        ? 'bg-[#E6B33D] border-[#3B261D] scale-105 shadow-[0_2px_0_#3B261D]'
                                        : 'bg-[#FFF9EE] border-[#3B261D]/25 hover:border-[#3B261D]'
                                    }`}
                                  >
                                    <CartoonAvatar avatarId={av.id} size={44} className="w-8 h-8 sm:w-11 sm:h-11" />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {isModerator ? (
                    <div className="mt-7 flex justify-center">
                      <button
                        type="button"
                        onClick={handleStartGame}
                        className="retro-btn w-full sm:w-auto justify-center flex-wrap bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] px-5 sm:px-10 py-3.5 sm:py-4 rounded-2xl text-lg sm:text-2xl font-extrabold flex items-center gap-2.5 sm:gap-3 cursor-pointer"
                      >
                        <Play className="w-6 h-6 fill-current" />
                        <span className="font-display">Start Game</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sinhala">ක්‍රීඩාව අරඹන්න</span>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-6 bg-[#E6B33D]/30 border-2 border-[#3B261D] rounded-2xl px-5 py-4 text-center">
                      <p className="font-extrabold text-base sm:text-lg text-[#3B261D] font-sinhala">
                        පාලක විසින් තරගය අරඹන තෙක් රැඳී සිටින්න...
                      </p>
                      {roomCode && (
                        <p className="text-xs font-bold text-[#C85A32] font-display tracking-wider mt-1">
                          ROOM CODE: {roomCode}
                        </p>
                      )}
                    </div>
                  )}
                </section>
              ) : (
                <section className="retro-card rounded-3xl p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-[#3B261D] font-sinhala">
                        සජීවී ක්‍රීඩා කාමරය · {roomCode}
                      </h2>
                      <p className="text-sm font-bold text-[#C85A32] font-sinhala">
                        පාලක විසින් තරගය අරඹන තෙක් රැඳී සිටින්න...
                      </p>
                    </div>
                    <span className="bg-[#6B8E4E] text-[#FFF9EE] border-2 border-[#3B261D] px-3.5 py-1.5 rounded-xl font-bold text-xs font-sinhala">
                      {role === 'tv' ? 'TV තිරය' : 'ක්‍රීඩක දුරකථනය'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {players.map((p) => (
                      <div
                        key={p.id}
                        className={`border-2 border-[#3B261D] rounded-2xl p-3 flex items-center gap-3 ${
                          p.id === myPlayerId ? 'bg-[#E6B33D]/35' : 'bg-[#FBF3E4]'
                        }`}
                      >
                        <CartoonAvatar avatarId={p.avatarId} size={46} />
                        <div className="min-w-0">
                          <p className="font-bold text-[#3B261D] truncate">{p.name}</p>
                          {p.id === myPlayerId && (
                            <span className="text-[11px] font-bold text-[#C85A32] font-sinhala">
                              ඔබ
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )
        ) : (
          /* MAIN GAME SCREEN */
          <div
            className={
              isTvMode
                ? 'lg:flex-1 lg:min-h-0 flex flex-col gap-2.5 lg:overflow-hidden'
                : 'mt-2 space-y-5'
            }
          >
            {/* Active Turn Banner */}
            <section
              className={`retro-card rounded-3xl flex flex-wrap items-center justify-between gap-3 shrink-0 ${
                isTvMode ? 'px-5 py-2.5' : 'px-5 py-4'
              }`}
            >
              <div className="flex items-center gap-3.5">
                {activePlayer && (
                  <CartoonAvatar
                    avatarId={activePlayer.avatarId}
                    size={isTvMode ? 52 : 60}
                    className="shrink-0"
                  />
                )}
                <div>
                  <p className="font-bold text-[#C85A32] font-sinhala text-xs sm:text-sm">
                    {getSinhalaRoundLabel(roundNumber)} · දැන් රෝදය කරකවන්නේ
                  </p>
                  <h1 className="font-extrabold text-[#3B261D] leading-tight text-2xl sm:text-3xl">
                    {activePlayer?.name}
                  </h1>
                </div>
              </div>

              {landedSlice ? (
                <div
                  className={`rounded-2xl border-2 border-[#3B261D] font-sinhala font-extrabold flex items-center gap-2 ${
                    isTvMode ? 'px-5 py-2 text-lg sm:text-2xl' : 'px-4 py-2 text-base sm:text-lg'
                  }`}
                  style={{ backgroundColor: landedSlice.color, color: landedSlice.textColor }}
                >
                  <Sparkles className={isTvMode ? 'w-6 h-6' : 'w-5 h-5'} />
                  <span>{landedSlice.label}</span>
                </div>
              ) : (
                <p
                  className={`font-bold text-[#3B261D]/75 font-sinhala ${
                    isTvMode ? 'text-base sm:text-xl' : 'text-sm sm:text-base'
                  }`}
                >
                  {isSpinning
                    ? 'රෝදය කැරකෙමින් පවතී...'
                    : canSpinWheel
                    ? 'රෝදය කරකවන්න SPIN ඔබන්න!'
                    : `${activePlayer?.name ?? ''} රෝදය කරකවන තෙක් රැඳී සිටින්න...`}
                </p>
              )}
            </section>

            {/* 2-Column Game Stage: Wheel + Live Leaderboard */}
            <div
              className={`grid grid-cols-1 ${
                isTvMode
                  ? 'lg:flex-1 lg:min-h-0 lg:grid-cols-[1.1fr_0.9fr] gap-4 items-stretch lg:overflow-hidden'
                  : 'lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start'
              }`}
            >
              {/* Wheel Stage */}
              <section
                className={`retro-card rounded-3xl flex flex-col items-center justify-center ${
                  isTvMode ? 'p-3 sm:p-4 lg:h-full lg:min-h-0 lg:overflow-hidden' : 'p-5 sm:p-8'
                }`}
              >
                <SpinningWheel
                  isSpinning={isSpinning}
                  disabled={activeModal !== null || roundPopup !== null}
                  canSpin={canSpinWheel}
                  tvMode={isTvMode}
                  remoteSpin={spinState}
                  onSpinStart={handleSpinStart}
                  onSpinEnd={handleSpinEnd}
                />
              </section>

              {/* Live Scoreboard / Leaderboard */}
                <aside
                  className={`retro-card rounded-3xl ${
                    isTvMode ? 'p-4 sm:p-5 lg:h-full lg:min-h-0 flex flex-col lg:overflow-hidden' : 'p-5 sm:p-6'
                  }`}
                >
                  <div className={`flex items-center justify-between gap-2 border-b-2 border-[#3B261D]/15 shrink-0 ${isTvMode ? 'pb-2.5' : 'pb-3.5'}`}>
                    <div className="flex items-center gap-2.5">
                      <Trophy className={`${isTvMode ? 'w-7 h-7' : 'w-6 h-6'} text-[#C85A32]`} />
                      <h2
                        className={`font-extrabold text-[#3B261D] font-sinhala ${
                          isTvMode ? 'text-xl sm:text-2xl' : 'text-xl'
                        }`}
                      >
                        ලකුණු පුවරුව
                      </h2>
                    </div>
                    <span
                      className={`font-bold text-[#3B261D]/70 font-sinhala ${
                        isTvMode ? 'text-xs sm:text-sm' : 'text-xs'
                      }`}
                    >
                      සජීවී ශ්‍රේණිගත කිරීම
                    </span>
                  </div>

                  <div
                    className={
                      isTvMode
                        ? players.length > 4
                          ? 'mt-3 flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-center lg:overflow-hidden'
                          : 'mt-3 flex-1 min-h-0 flex flex-col justify-center gap-2.5 lg:overflow-hidden'
                        : 'mt-4 space-y-2.5'
                    }
                  >
                    {sortedLeaderboard.map((player, rankIdx) => {
                      const isTurn = activePlayer && player.id === activePlayer.id;
                      const isNegative = player.score < 0;
                      const compactTvGrid = isTvMode && players.length > 4;
                      const canRemove = canManagePlayers && players.length > 2;
                      const confirmingRemove = canRemove && confirmRemovePlayerId === player.id;

                      return (
                        <div
                          key={player.id}
                          className={`rounded-2xl border-2 border-[#3B261D] flex flex-wrap items-center justify-between gap-2 transition-colors ${
                            compactTvGrid
                              ? 'px-3 py-2'
                              : isTvMode
                              ? 'px-4 py-2.5'
                              : 'px-3.5 py-2.5'
                          } ${isTurn ? 'bg-[#E6B33D]/35' : 'bg-[#FBF3E4]'}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`shrink-0 rounded-xl bg-[#3B261D] text-[#FFF9EE] font-display font-bold flex items-center justify-center tabular-nums ${
                                compactTvGrid
                                  ? 'w-7 h-7 text-sm'
                                  : isTvMode
                                  ? 'w-8 h-8 text-base'
                                  : 'w-7 h-7 text-sm'
                              }`}
                            >
                              {rankIdx + 1}
                            </span>
                            <CartoonAvatar
                              avatarId={player.avatarId}
                              size={compactTvGrid ? 38 : isTvMode ? 48 : 44}
                              className="shrink-0"
                            />
                            <div className="min-w-0">
                              <p
                                className={`font-bold text-[#3B261D] truncate ${
                                  compactTvGrid
                                    ? 'text-base sm:text-lg'
                                    : isTvMode
                                    ? 'text-lg sm:text-2xl'
                                    : 'text-base'
                                }`}
                              >
                                {player.name}
                              </p>
                              {isTurn && (
                                <p className="font-bold text-[#C85A32] font-sinhala text-xs">
                                  දැන් වාරය
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {confirmingRemove ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleRemovePlayer(player.id)}
                                  aria-label={`${player.name} ඉවත් කිරීම තහවුරු කරන්න`}
                                  className="retro-btn bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] px-2.5 py-1 rounded-xl font-sinhala font-bold text-xs flex items-center gap-1 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>ඉවත්</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    sound.playClick();
                                    setConfirmRemovePlayerId(null);
                                  }}
                                  aria-label="අවලංගු කරන්න"
                                  className="retro-btn bg-[#FFF9EE] hover:bg-[#E6B33D]/30 text-[#3B261D] w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <div
                                  className={`font-display font-bold tabular-nums rounded-xl border-2 border-[#3B261D] ${
                                    compactTvGrid
                                      ? 'text-xl sm:text-2xl px-2.5 py-0.5'
                                      : isTvMode
                                      ? 'text-2xl sm:text-3xl px-3.5 py-1'
                                      : 'text-xl sm:text-2xl px-3 py-1'
                                  } ${
                                    isNegative
                                      ? 'bg-[#C85A32] text-[#FFF9EE]'
                                      : player.score > 0
                                      ? 'bg-[#6B8E4E] text-[#FFF9EE]'
                                      : 'bg-[#FFF9EE] text-[#3B261D]'
                                  }`}
                                >
                                  {player.score}
                                </div>

                                {canRemove && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      sound.playClick();
                                      setConfirmRemovePlayerId(player.id);
                                    }}
                                    aria-label={`${player.name} ඉවත් කරන්න`}
                                    title={`${player.name} ඉවත් කරන්න`}
                                    className={`retro-btn bg-[#FFF9EE] hover:bg-[#C85A32]/15 text-[#C85A32] rounded-xl flex items-center justify-center cursor-pointer ${
                                      compactTvGrid ? 'w-7 h-7' : 'w-8 h-8'
                                    }`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Turn Order Reminder */}
                  <div className={`border-t-2 border-[#3B261D]/15 shrink-0 ${isTvMode ? 'mt-2.5 pt-2.5' : 'mt-5 pt-4'}`}>
                    <p className="font-bold text-[#3B261D]/70 font-sinhala mb-1.5 text-xs">
                      ඊළඟ වාර පිළිවෙළ
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {players.map((p, idx) => {
                        const active = idx === safeTurnIndex;
                        return (
                          <div
                            key={p.id}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border-2 border-[#3B261D] font-bold ${
                              isTvMode ? 'text-sm' : 'text-xs'
                            } ${
                              active
                                ? 'bg-[#C85A32] text-[#FFF9EE]'
                                : 'bg-[#FFF9EE] text-[#3B261D]'
                            }`}
                          >
                            <span className="tabular-nums">{idx + 1}.</span>
                            <span className="truncate max-w-[110px]">{p.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </aside>
            </div>
          </div>
        )}
      </main>

      {/* LIVE ROOM MODAL */}
      <LiveRoomModal
        isOpen={showLiveRoomModal}
        tvMode={isTvMode}
        role={role}
        roomCode={roomCode}
        players={players}
        minPlayers={screen === 'LOBBY' ? 0 : 2}
        myPlayerId={myPlayerId}
        allowPlayerDeviceActions={allowPlayerDeviceActions}
        initialJoinCode={liveRoomInitialCode}
        initialTab={liveRoomInitialTab}
        isBusy={liveRoomBusy}
        errorMessage={liveRoomError}
        onClose={() => setShowLiveRoomModal(false)}
        onHostRoom={handleHostRoom}
        onJoinAsPlayer={handleJoinAsPlayer}
        onJoinAsTv={handleJoinAsTv}
        onToggleAllowPlayerActions={handleToggleAllowPlayerActions}
        onRemovePlayer={canManagePlayers ? handleRemovePlayer : undefined}
        onLeaveRoom={handleLeaveRoom}
      />

      {/* QUICK INFO MODAL */}
      <QuickInfoModal
        isOpen={showQuickInfo}
        tvMode={isTvMode}
        onClose={() => setShowQuickInfo(false)}
        onDemoDuel={role === 'player' ? undefined : handleStartDemoDuel}
        onDemoMutti={role === 'player' ? undefined : handleStartDemoMutti}
      />

      {/* SIDE PLAYER SETUP DRAWER */}
      <PlayerDrawerModal
        isOpen={showPlayerDrawer}
        players={players}
        minPlayers={screen === 'LOBBY' ? 0 : 2}
        canStart={isModerator}
        errorMessage={lobbyError}
        onClose={() => setShowPlayerDrawer(false)}
        onAddPlayer={handleAddPlayer}
        onRemovePlayer={handleRemovePlayer}
        onUpdateName={handleUpdatePlayerName}
        onUpdateAvatar={handleUpdatePlayerAvatar}
        onStartGame={handleStartGame}
      />

      {/* ACTIVE GAME MODALS */}
      {activeModal?.type === 'trivia' && (
        <TriviaModal
          state={activeModal}
          players={players}
          tvMode={isTvMode}
          isModerator={isModerator}
          canPlayerInteract={canPlayerInteract}
          myPlayerId={myPlayerId}
          onSelectOption={handleTriviaSelectOption}
          onPass={handleTriviaPass}
          onPickStealer={handleTriviaPickStealer}
          onNobodyKnows={handleTriviaNobodyKnows}
          onTick={handleTriviaTick}
          onComplete={handleCompleteTurn}
        />
      )}

      {activeModal?.type === 'duel' && (
        <DuelModal
          state={activeModal}
          players={players}
          tvMode={isTvMode}
          isModerator={isModerator}
          canPlayerInteract={canPlayerInteract}
          myPlayerId={myPlayerId}
          onPickOpponent={(id) => dispatchDuelAction({ kind: 'pickOpponent', id })}
          onRaiseBid={(increment) => dispatchDuelAction({ kind: 'raiseBid', increment })}
          onCallBluff={() => dispatchDuelAction({ kind: 'callBluff' })}
          onToggleTimer={(running) => dispatchDuelAction({ kind: 'toggleTimer', running })}
          onTick={() => dispatchDuelAction({ kind: 'tick' })}
          onAdjustCount={(delta) => dispatchDuelAction({ kind: 'adjustCount', delta })}
          onFailChallenge={() => dispatchDuelAction({ kind: 'failChallenge' })}
          onComplete={handleCompleteTurn}
        />
      )}

      {activeModal?.type === 'dice' && (
        <DiceDuelModal
          state={activeModal}
          players={players}
          tvMode={isTvMode}
          isModerator={isModerator}
          canPlayerInteract={canPlayerInteract}
          myPlayerId={myPlayerId}
          onPickOpponent={handleDicePickOpponent}
          onPickMode={handleDicePickMode}
          onStartRoll={handleDiceStartRoll}
          onCommitRoll={handleDiceCommitRoll}
          onRerollTie={handleDiceRerollTie}
          onComplete={handleCompleteTurn}
        />
      )}

      {activeModal?.type === 'lines' && (
        <IriAllannaModal
          state={activeModal}
          players={players}
          tvMode={isTvMode}
          isModerator={isModerator}
          canPlayerInteract={canPlayerInteract}
          myPlayerId={myPlayerId}
          onPickOpponent={handleLinesPickOpponent}
          onMarkLine={handleLinesMark}
          onGuessLine={handleLinesGuess}
          onComplete={handleCompleteTurn}
        />
      )}

      {activeModal?.type === 'mutti' && (
        <KanaMuttiModal
          state={activeModal}
          players={players}
          tvMode={isTvMode}
          isModerator={isModerator}
          canPlayerInteract={canPlayerInteract}
          myPlayerId={myPlayerId}
          onSelectPot={handleMuttiSelectPot}
          onComplete={handleCompleteTurn}
        />
      )}

      {/* INDEPENDENT LOCAL DEMO DUEL OVERLAY */}
      {demoDuelState && (
        <DuelModal
          state={demoDuelState}
          players={
            players.length > 0
              ? players
              : [{ id: 'p-1', name: 'ක්‍රීඩක 1', avatarId: '01-sunil', score: 0 }]
          }
          tvMode={isTvMode}
          isModerator={true}
          canPlayerInteract={true}
          myPlayerId={null}
          onPickOpponent={(id) => dispatchDuelAction({ kind: 'pickOpponent', id }, true)}
          onRaiseBid={(increment) => dispatchDuelAction({ kind: 'raiseBid', increment }, true)}
          onCallBluff={() => dispatchDuelAction({ kind: 'callBluff' }, true)}
          onToggleTimer={(running) => dispatchDuelAction({ kind: 'toggleTimer', running }, true)}
          onTick={() => dispatchDuelAction({ kind: 'tick' }, true)}
          onAdjustCount={(delta) => dispatchDuelAction({ kind: 'adjustCount', delta }, true)}
          onFailChallenge={() => dispatchDuelAction({ kind: 'failChallenge' }, true)}
          onComplete={() => setDemoDuelState(null)}
        />
      )}

      {/* INDEPENDENT LOCAL DEMO KANA MUTTI OVERLAY */}
      {demoMuttiState && (
        <KanaMuttiModal
          state={demoMuttiState}
          players={
            players.length > 0
              ? players
              : [{ id: 'p-1', name: 'ක්‍රීඩක 1', avatarId: '01-sunil', score: 0 }]
          }
          tvMode={isTvMode}
          isModerator={true}
          canPlayerInteract={true}
          myPlayerId={null}
          onSelectPot={handleDemoMuttiSelectPot}
          onResetDemo={handleStartDemoMutti}
          onComplete={() => setDemoMuttiState(null)}
        />
      )}

      {/* ROUND ANNOUNCEMENT POPUP */}
      {screen === 'GAME' && roundPopup !== null && activeModal === null && (
        <RoundAnnouncementModal
          roundNumber={roundPopup}
          nextPlayer={activePlayer}
          tvMode={isTvMode}
          canDismiss={canSpinWheel}
          onDismiss={handleDismissRoundPopup}
        />
      )}
    </div>
  );
}
