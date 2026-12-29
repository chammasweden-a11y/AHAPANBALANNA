import {
  get,
  goOffline,
  goOnline,
  onValue,
  ref,
  runTransaction,
  set,
  type Unsubscribe,
} from 'firebase/database';
import { app, db } from './firebase';
import type { AvatarId } from '../components/CartoonAvatars';
import type {
  DuelPrompt,
  Player,
  TriviaQuestion,
  WheelSliceType,
} from '../data/gameData';

export type ClientRole = 'local' | 'moderator' | 'player' | 'tv';

export interface SpinState {
  spinId: string;
  sliceIndex: number;
  insideRatio: number;
  extraTurns: number;
  startedAt: number;
  initiatorId: string;
}

export interface SyncedTriviaState {
  type: 'trivia';
  question: TriviaQuestion;
  originalPlayerId: string;
  phase: 'ANSWERING' | 'STEAL_PICK' | 'RESULT';
  answeringPlayerId: string;
  passedPlayerIds: string[];
  timeLeft: number;
  selectedOption: number | null;
  resultKind: 'correct' | 'wrong' | 'timeout' | 'skipped' | null;
  penalizedPlayerId: string | null;
}

export interface SyncedDuelState {
  type: 'duel';
  prompt: DuelPrompt;
  activePlayerId: string;
  isDemo?: boolean;
  step: 'PICK_OPPONENT' | 'BIDDING' | 'CHALLENGE_TIMER' | 'RESULT';
  opponentId: string | null;
  currentBid: number;
  highestBidderId: string | null;
  respondingPlayerId: string | null;
  timeLeft: number;
  timerRunning: boolean;
  count: number;
  winnerId: string | null;
  bidderSucceeded: boolean;
}

export interface SyncedDiceState {
  type: 'dice';
  activePlayerId: string;
  step: 'PICK_OPPONENT' | 'PICK_MODE' | 'ROLLING' | 'RESULT';
  opponentId: string | null;
  mode: 'high' | 'low';
  p1Dice: [number, number] | null;
  p2Dice: [number, number] | null;
  rollingWho: 'p1' | 'p2' | null;
  isTie: boolean;
  winnerId: string | null;
}

export interface SyncedLinesState {
  type: 'lines';
  activePlayerId: string;
  step: 'PICK_OPPONENT' | 'MARK_LINE' | 'GUESS_LINE' | 'RESULT';
  opponentId: string | null;
  markedLine: number | null;
  guessedLine: number | null;
}

export type MuttiPotContent = 'water' | 'kewum' | 'kokis' | 'kiri_topi' | 'empty';

export interface SyncedMuttiState {
  type: 'mutti';
  activePlayerId: string;
  isDemo?: boolean;
  step: 'PICK_POT' | 'RESULT';
  pots: MuttiPotContent[];
  selectedIndex: number | null;
}

export type SyncedModalState =
  | SyncedTriviaState
  | SyncedDuelState
  | SyncedDiceState
  | SyncedLinesState
  | SyncedMuttiState
  | null;

export interface SyncedRoomState {
  roomCode: string;
  hostId: string;
  screen: 'LOBBY' | 'GAME';
  players: Player[];
  currentTurnIndex: number;
  roundNumber: number;
  roundPopup: number | null;
  isSpinning: boolean;
  spinState: SpinState | null;
  landedSliceId: WheelSliceType | null;
  activeModal: SyncedModalState;
  usedQuestionIds: string[];
  usedPromptIds: string[];
  confettiCount: number;
  allowPlayerDeviceActions: boolean;
  createdAt: number;
  updatedAt: number;
}

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(length = 4): string {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
  }
  return code;
}

export function normalizeRoomCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

export function getOrCreateClientId(): string {
  const key = 'dnb_client_id';
  try {
    const existing = window.sessionStorage.getItem(key);
    if (existing) return existing;
    const next = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    window.sessionStorage.setItem(key, next);
    return next;
  } catch {
    return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }
}

/**
 * Firebase RTDB strips empty arrays and undefined fields.
 * Normalize read snapshots back into strongly-typed defaults.
 */
export function normalizeRoomState(raw: Partial<SyncedRoomState> | null | undefined): SyncedRoomState | null {
  if (!raw || !raw.roomCode) return null;

  let activeModal: SyncedModalState = null;
  if (raw.activeModal) {
    if (raw.activeModal.type === 'trivia') {
      activeModal = {
        ...raw.activeModal,
        passedPlayerIds: Array.isArray(raw.activeModal.passedPlayerIds)
          ? raw.activeModal.passedPlayerIds
          : [],
        selectedOption: raw.activeModal.selectedOption ?? null,
        resultKind: raw.activeModal.resultKind ?? null,
        penalizedPlayerId: raw.activeModal.penalizedPlayerId ?? null,
      };
    } else if (raw.activeModal.type === 'duel') {
      activeModal = {
        ...raw.activeModal,
        opponentId: raw.activeModal.opponentId ?? null,
        highestBidderId: raw.activeModal.highestBidderId ?? null,
        respondingPlayerId: raw.activeModal.respondingPlayerId ?? null,
        winnerId: raw.activeModal.winnerId ?? null,
        isDemo: Boolean(raw.activeModal.isDemo),
      };
    } else if (raw.activeModal.type === 'dice') {
      activeModal = {
        ...raw.activeModal,
        opponentId: raw.activeModal.opponentId ?? null,
        p1Dice: raw.activeModal.p1Dice ?? null,
        p2Dice: raw.activeModal.p2Dice ?? null,
        rollingWho: raw.activeModal.rollingWho ?? null,
        winnerId: raw.activeModal.winnerId ?? null,
      };
    } else if (raw.activeModal.type === 'lines') {
      activeModal = {
        ...raw.activeModal,
        opponentId: raw.activeModal.opponentId ?? null,
        markedLine: raw.activeModal.markedLine ?? null,
        guessedLine: raw.activeModal.guessedLine ?? null,
      };
    } else if (raw.activeModal.type === 'mutti') {
      const normalizedPots: MuttiPotContent[] = Array.isArray(raw.activeModal.pots)
        ? raw.activeModal.pots.map((p) =>
            (p as string) === 'kevili' ? 'kewum' : p
          )
        : [];
      activeModal = {
        ...raw.activeModal,
        isDemo: Boolean(raw.activeModal.isDemo),
        pots: normalizedPots,
        selectedIndex:
          typeof raw.activeModal.selectedIndex === 'number'
            ? raw.activeModal.selectedIndex
            : null,
      };
    }
  }

  return {
    roomCode: raw.roomCode,
    hostId: raw.hostId ?? '',
    screen: raw.screen === 'GAME' ? 'GAME' : 'LOBBY',
    players: Array.isArray(raw.players) ? raw.players : [],
    currentTurnIndex: typeof raw.currentTurnIndex === 'number' ? raw.currentTurnIndex : 0,
    roundNumber:
      typeof raw.roundNumber === 'number' && raw.roundNumber >= 1 ? raw.roundNumber : 1,
    roundPopup:
      typeof raw.roundPopup === 'number' && raw.roundPopup >= 1 ? raw.roundPopup : null,
    isSpinning: Boolean(raw.isSpinning),
    spinState: raw.spinState ?? null,
    landedSliceId: raw.landedSliceId ?? null,
    activeModal,
    usedQuestionIds: Array.isArray(raw.usedQuestionIds) ? raw.usedQuestionIds : [],
    usedPromptIds: Array.isArray(raw.usedPromptIds) ? raw.usedPromptIds : [],
    confettiCount: typeof raw.confettiCount === 'number' ? raw.confettiCount : 0,
    allowPlayerDeviceActions: raw.allowPlayerDeviceActions ?? true,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}

export async function createLiveRoom(
  initialState: Omit<SyncedRoomState, 'roomCode' | 'createdAt' | 'updatedAt'>
): Promise<SyncedRoomState> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRoomCode(4);
    const roomRef = ref(db, `rooms/${code}`);
    const existing = await get(roomRef);
    if (!existing.exists()) {
      const now = Date.now();
      const payload: SyncedRoomState = {
        ...initialState,
        roomCode: code,
        createdAt: now,
        updatedAt: now,
      };
      await set(roomRef, payload);
      return payload;
    }
  }
  throw new Error('Could not allocate a unique room code. Please try again.');
}

export async function fetchLiveRoom(roomCode: string): Promise<SyncedRoomState | null> {
  const code = normalizeRoomCode(roomCode);
  if (!code) return null;
  const snap = await get(ref(db, `rooms/${code}`));
  if (!snap.exists()) return null;
  return normalizeRoomState(snap.val() as Partial<SyncedRoomState>);
}

export type FreshRoomFetchResult =
  | { status: 'ok'; room: SyncedRoomState }
  | { status: 'not_found' }
  | { status: 'error' };

/**
 * Fetches directly over HTTPS (bypassing any stalled RTDB WebSocket on mobile browsers)
 * to recover if a phone missed an onValue update while locked or on shaky Wi-Fi.
 */
export async function fetchLiveRoomFresh(roomCode: string): Promise<FreshRoomFetchResult> {
  const code = normalizeRoomCode(roomCode);
  if (!code) return { status: 'not_found' };

  const dbUrl = typeof app.options.databaseURL === 'string'
    ? app.options.databaseURL.replace(/\/+$/, '')
    : '';

  if (dbUrl && typeof fetch !== 'undefined') {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId =
      controller && typeof window !== 'undefined'
        ? window.setTimeout(() => controller.abort(), 4500)
        : null;
    try {
      const res = await fetch(`${dbUrl}/rooms/${encodeURIComponent(code)}.json`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller?.signal,
      });
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      if (res.ok) {
        const raw = (await res.json()) as Partial<SyncedRoomState> | null;
        if (!raw) return { status: 'not_found' };
        const normalized = normalizeRoomState(raw);
        return normalized ? { status: 'ok', room: normalized } : { status: 'not_found' };
      }
    } catch {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      // Fall through to SDK get() or report network error
    }
  }

  try {
    const room = await fetchLiveRoom(code);
    return room ? { status: 'ok', room } : { status: 'not_found' };
  } catch {
    return { status: 'error' };
  }
}

export function resumeRealtimeDb(): void {
  try {
    goOnline(db);
  } catch {
    // Ignore
  }
}

export function reconnectRealtimeDb(): void {
  try {
    goOffline(db);
    goOnline(db);
  } catch {
    // Ignore
  }
}

export function subscribeToRoom(
  roomCode: string,
  onData: (state: SyncedRoomState | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const code = normalizeRoomCode(roomCode);
  const roomRef = ref(db, `rooms/${code}`);
  return onValue(
    roomRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      onData(normalizeRoomState(snapshot.val() as Partial<SyncedRoomState>));
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function updateRoomTransaction(
  roomCode: string,
  updater: (current: SyncedRoomState) => SyncedRoomState | null
): Promise<SyncedRoomState | null> {
  const code = normalizeRoomCode(roomCode);
  if (!code) return null;
  const roomRef = ref(db, `rooms/${code}`);
  try {
    const result = await runTransaction(roomRef, (raw) => {
      const current = normalizeRoomState(raw as Partial<SyncedRoomState> | null);
      if (!current) return raw;
      const next = updater(current);
      if (!next) return; // Abort transaction
      return {
        ...next,
        updatedAt: Math.max(Date.now(), current.updatedAt + 1),
      };
    });

    if (!result.committed) return null;
    return normalizeRoomState(result.snapshot.val() as Partial<SyncedRoomState>);
  } catch {
    return null;
  }
}

export async function joinRoomAsPlayer(
  roomCode: string,
  playerId: string,
  playerName: string,
  avatarId: AvatarId
): Promise<{ room: SyncedRoomState; player: Player }> {
  const code = normalizeRoomCode(roomCode);
  const cleanName = playerName.trim() || 'ක්‍රීඩකයෙක්';

  const existing = await fetchLiveRoom(code);
  if (!existing) {
    throw new Error('මෙම කාමර අංකය (Room Code) හමු නොවීය.');
  }

  let joinedPlayer: Player = {
    id: playerId,
    name: cleanName,
    avatarId,
    score: 0,
  };

  const updated = await updateRoomTransaction(code, (current) => {
    const alreadyIdx = current.players.findIndex((p) => p.id === playerId);
    if (alreadyIdx >= 0) {
      const nextPlayers = current.players.map((p) =>
        p.id === playerId ? { ...p, name: cleanName, avatarId } : p
      );
      joinedPlayer = nextPlayers[alreadyIdx];
      return { ...current, players: nextPlayers };
    }

    if (current.players.length >= 8) {
      return null; // Room full
    }

    return {
      ...current,
      players: [...current.players, joinedPlayer],
    };
  });

  if (!updated) {
    throw new Error('කාමරයට ක්‍රීඩකයන් 8 දෙනෙකු දැනටමත් එක්වී ඇත.');
  }

  return { room: updated, player: joinedPlayer };
}
