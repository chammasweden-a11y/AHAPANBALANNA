import { useEffect, useRef, useState } from 'react';
import { Dices, ArrowUp, ArrowDown, Trophy, RefreshCw, ArrowRight } from 'lucide-react';
import type { Player } from '../data/gameData';
import type { SyncedDiceState } from '../lib/roomSync';
import { CartoonAvatar } from './CartoonAvatars';
import { sound } from '../utils/sound';

interface DiceDuelModalProps {
  state: SyncedDiceState;
  players: Player[];
  tvMode?: boolean;
  isModerator: boolean;
  canPlayerInteract: boolean;
  myPlayerId: string | null;
  onPickOpponent: (id: string) => void;
  onPickMode: (mode: 'high' | 'low') => void;
  onStartRoll: (who: 'p1' | 'p2') => void;
  onCommitRoll: (who: 'p1' | 'p2', dice: [number, number]) => void;
  onRerollTie: () => void;
  onComplete: () => void;
}

function DiceFace({ value, rolling, tvMode = false }: { value: number; rolling: boolean; tvMode?: boolean }) {
  const pips: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [
      [28, 28],
      [72, 72],
    ],
    3: [
      [28, 28],
      [50, 50],
      [72, 72],
    ],
    4: [
      [28, 28],
      [72, 28],
      [28, 72],
      [72, 72],
    ],
    5: [
      [28, 28],
      [72, 28],
      [50, 50],
      [28, 72],
      [72, 72],
    ],
    6: [
      [28, 25],
      [72, 25],
      [28, 50],
      [72, 50],
      [28, 75],
      [72, 75],
    ],
  };

  const dots = pips[value] ?? pips[1];

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${tvMode ? 'w-24 h-24 sm:w-28 sm:h-28' : 'w-16 h-16 sm:w-20 sm:h-20'} ${
        rolling ? 'animate-dice-tumble' : ''
      }`}
      aria-label={`දාදු කැට අගය ${value}`}
    >
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="18"
        fill="#FFF9EE"
        stroke="#3B261D"
        strokeWidth="6"
      />
      <rect
        x="12"
        y="12"
        width="76"
        height="76"
        rx="13"
        fill="none"
        stroke="#E6B33D"
        strokeWidth="2.5"
        opacity="0.6"
      />
      {dots.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={value === 1 ? 11 : 8}
          fill={value === 1 ? '#C85A32' : '#3B261D'}
        />
      ))}
    </svg>
  );
}

export function DiceDuelModal({
  state,
  players,
  tvMode = false,
  isModerator,
  canPlayerInteract,
  myPlayerId,
  onPickOpponent,
  onPickMode,
  onStartRoll,
  onCommitRoll,
  onRerollTie,
  onComplete,
}: DiceDuelModalProps) {
  const { activePlayerId, step, opponentId, mode, p1Dice, p2Dice, rollingWho, isTie, winnerId } =
    state;

  const [tumbleFaces, setTumbleFaces] = useState<[number, number]>([1, 6]);
  const commitTimeoutRef = useRef<number | null>(null);
  const onCommitRollRef = useRef(onCommitRoll);
  onCommitRollRef.current = onCommitRoll;

  const activePlayer = players.find((p) => p.id === activePlayerId) ?? players[0];
  const opponent = players.find((p) => p.id === opponentId) ?? null;
  const otherPlayers = players.filter((p) => p.id !== activePlayer.id);

  // Local tumble animation + sound on all clients whenever rollingWho is active
  const prevRollRef = useRef({ rollingWho, isTie, step });
  useEffect(() => {
    const prev = prevRollRef.current;
    if (rollingWho && rollingWho !== prev.rollingWho) {
      sound.playDiceRattle();
    }
    if (!rollingWho && prev.rollingWho) {
      sound.playDiceClack();
    }
    if (isTie && !prev.isTie) {
      sound.playStealChime();
    }
    if (step === 'RESULT' && prev.step !== 'RESULT') {
      sound.playFanfare();
    }
    prevRollRef.current = { rollingWho, isTie, step };
  }, [rollingWho, isTie, step]);

  useEffect(() => {
    if (!rollingWho) return;
    const interval = window.setInterval(() => {
      setTumbleFaces([
        1 + Math.floor(Math.random() * 6),
        1 + Math.floor(Math.random() * 6),
      ]);
    }, 95);
    return () => window.clearInterval(interval);
  }, [rollingWho]);

  useEffect(() => {
    return () => {
      if (commitTimeoutRef.current !== null) {
        window.clearTimeout(commitTimeoutRef.current);
      }
    };
  }, []);

  const triggerRoll = (who: 'p1' | 'p2') => {
    if (rollingWho !== null || step === 'RESULT') return;
    onStartRoll(who);
    if (commitTimeoutRef.current !== null) {
      window.clearTimeout(commitTimeoutRef.current);
    }
    commitTimeoutRef.current = window.setTimeout(() => {
      commitTimeoutRef.current = null;
      const final1 = 1 + Math.floor(Math.random() * 6);
      const final2 = 1 + Math.floor(Math.random() * 6);
      onCommitRollRef.current(who, [final1, final2]);
    }, 680);
  };

  const canPickOpponent =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);
  const canPickMode =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);
  const canRollP1 =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);
  const canRollP2 =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === opponentId);
  const canRerollTie =
    isModerator ||
    (canPlayerInteract &&
      myPlayerId !== null &&
      (myPlayerId === activePlayer.id || myPlayerId === opponentId));
  const canAdvance =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);

  const displayedP1 = rollingWho === 'p1' ? tumbleFaces : p1Dice;
  const displayedP2 = rollingWho === 'p2' ? tumbleFaces : p2Dice;

  const p1Sum = p1Dice ? p1Dice[0] + p1Dice[1] : null;
  const p2Sum = p2Dice ? p2Dice[0] + p2Dice[1] : null;
  const winnerPlayer = players.find((p) => p.id === winnerId) ?? null;
  const loserPlayer =
    winnerPlayer && opponent
      ? winnerPlayer.id === activePlayer.id
        ? opponent
        : activePlayer
      : null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B261D]/70 backdrop-blur-[2px] ${
        tvMode ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dice-duel-heading"
    >
      <div
        className={`retro-card w-full rounded-3xl my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto ${
          tvMode
            ? 'max-w-6xl p-4 sm:p-6 lg:overflow-hidden lg:flex lg:flex-col lg:justify-between'
            : 'max-w-2xl p-4 sm:p-7'
        }`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#3B261D]/15">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-2xl bg-[#8C4256] border-2 border-[#3B261D] flex items-center justify-center text-[#FFF9EE] ${
                tvMode ? 'w-14 h-14' : 'w-11 h-11'
              }`}
            >
              <Dices className={tvMode ? 'w-8 h-8' : 'w-6 h-6'} />
            </div>
            <div>
              <p className={`font-semibold text-[#C85A32] font-sinhala ${tvMode ? 'text-sm sm:text-base' : 'text-xs'}`}>
                දාදු කැට සටන
              </p>
              <h2
                id="dice-duel-heading"
                className={`font-extrabold text-[#3B261D] font-sinhala ${
                  tvMode ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
                }`}
              >
                වැඩි අඩු
              </h2>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-semibold text-[#3B261D]/70 font-sinhala ${tvMode ? 'text-xs sm:text-sm' : 'text-[11px]'}`}>
              ජයග්‍රහණයට
            </p>
            <p className={`font-display font-bold text-[#3E8E8C] tabular-nums ${tvMode ? 'text-xl sm:text-2xl' : 'text-base'}`}>
              +2 POINTS
            </p>
          </div>
        </div>

        {/* STEP 1: PICK OPPONENT */}
        {step === 'PICK_OPPONENT' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-center gap-3">
              <CartoonAvatar avatarId={activePlayer.avatarId} size={46} />
              <p className="text-base sm:text-lg font-bold text-[#3B261D] font-sinhala">
                {activePlayer.name}, දාදු සටනට ප්‍රතිවාදියා තෝරන්න:
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {otherPlayers.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={!canPickOpponent}
                  onClick={() => {
                    sound.playClick();
                    onPickOpponent(p.id);
                  }}
                  className={`retro-btn bg-[#FBF3E4] hover:bg-[#8C4256]/15 rounded-2xl px-4 py-3 flex items-center gap-3 ${
                    canPickOpponent ? 'cursor-pointer' : 'cursor-default opacity-80'
                  }`}
                >
                  <CartoonAvatar avatarId={p.avatarId} size={44} />
                  <div className="text-left min-w-0">
                    <p className="font-bold text-[#3B261D] truncate">{p.name}</p>
                    <p className="text-xs font-semibold text-[#3B261D]/70 tabular-nums font-sinhala">
                      ලකුණු: {p.score}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: PICK HIGH OR LOW */}
        {step === 'PICK_MODE' && opponent && (
          <div className="mt-5 space-y-5">
            <p className="text-center text-base sm:text-lg font-bold text-[#3B261D] font-sinhala">
              {activePlayer.name}, මේ වටයේ ජයග්‍රහණය තීරණය වෙන්නේ කොහොමද?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                disabled={!canPickMode}
                onClick={() => {
                  sound.playClick();
                  onPickMode('high');
                }}
                className={`retro-btn bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] rounded-2xl p-5 flex flex-col items-center gap-2 ${
                  canPickMode ? 'cursor-pointer' : 'cursor-default opacity-85'
                }`}
              >
                <ArrowUp className="w-9 h-9" />
                <span className="text-2xl font-extrabold font-sinhala">වැඩි</span>
                <span className="text-sm font-sinhala opacity-90">වැඩිම දාදු එකතුව දිනයි</span>
              </button>

              <button
                type="button"
                disabled={!canPickMode}
                onClick={() => {
                  sound.playClick();
                  onPickMode('low');
                }}
                className={`retro-btn bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] rounded-2xl p-5 flex flex-col items-center gap-2 ${
                  canPickMode ? 'cursor-pointer' : 'cursor-default opacity-85'
                }`}
              >
                <ArrowDown className="w-9 h-9" />
                <span className="text-2xl font-extrabold font-sinhala">අඩු</span>
                <span className="text-sm font-sinhala opacity-90">අඩුම දාදු එකතුව දිනයි</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 & 4: ROLLING & RESULT */}
        {(step === 'ROLLING' || step === 'RESULT') && opponent && (
          <div className="mt-5 space-y-5">
            <div className="bg-[#E6B33D]/25 border-2 border-[#3B261D] rounded-2xl px-4 py-2.5 text-center">
              <p className="font-bold text-[#3B261D] font-sinhala text-sm sm:text-base">
                නීතිය:{' '}
                <span className="text-[#C85A32] font-extrabold">
                  {mode === 'high' ? 'වැඩිම අගය ගන්නා කෙනා දිනයි!' : 'අඩුම අගය ගන්නා කෙනා දිනයි!'}
                </span>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Active Player Dice Box */}
              <div
                className={`rounded-2xl border-2 border-[#3B261D] p-4 flex flex-col items-center gap-3 ${
                  winnerId === activePlayer.id ? 'bg-[#6B8E4E]/20' : 'bg-[#FBF3E4]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CartoonAvatar avatarId={activePlayer.avatarId} size={42} />
                  <span className="font-bold text-base text-[#3B261D]">{activePlayer.name}</span>
                </div>

                <div className="flex items-center gap-3 py-2">
                  <DiceFace value={displayedP1?.[0] ?? 1} rolling={rollingWho === 'p1'} tvMode={tvMode} />
                  <DiceFace value={displayedP1?.[1] ?? 6} rolling={rollingWho === 'p1'} tvMode={tvMode} />
                </div>

                {p1Sum !== null && rollingWho !== 'p1' ? (
                  <p className="font-display font-bold text-xl text-[#3B261D] tabular-nums">
                    <span className="font-sinhala text-sm font-semibold mr-1.5">එකතුව:</span>
                    {p1Sum}
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={rollingWho !== null || step === 'RESULT' || !canRollP1}
                    onClick={() => triggerRoll('p1')}
                    className={`retro-btn bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] rounded-xl px-5 py-2.5 font-bold font-sinhala ${
                      canRollP1 && rollingWho === null ? 'cursor-pointer' : 'cursor-default opacity-80'
                    }`}
                  >
                    {rollingWho === 'p1'
                      ? 'දාදු කැට කැරකේ...'
                      : canRollP1
                      ? 'දාදු කැට දමන්න'
                      : `${activePlayer.name} දමන තෙක් රැඳෙන්න`}
                  </button>
                )}
              </div>

              {/* Opponent Dice Box */}
              <div
                className={`rounded-2xl border-2 border-[#3B261D] p-4 flex flex-col items-center gap-3 ${
                  winnerId === opponent.id ? 'bg-[#6B8E4E]/20' : 'bg-[#FBF3E4]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CartoonAvatar avatarId={opponent.avatarId} size={42} />
                  <span className="font-bold text-base text-[#3B261D]">{opponent.name}</span>
                </div>

                <div className="flex items-center gap-3 py-2">
                  <DiceFace value={displayedP2?.[0] ?? 2} rolling={rollingWho === 'p2'} tvMode={tvMode} />
                  <DiceFace value={displayedP2?.[1] ?? 5} rolling={rollingWho === 'p2'} tvMode={tvMode} />
                </div>

                {p2Sum !== null && rollingWho !== 'p2' ? (
                  <p className="font-display font-bold text-xl text-[#3B261D] tabular-nums">
                    <span className="font-sinhala text-sm font-semibold mr-1.5">එකතුව:</span>
                    {p2Sum}
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={p1Dice === null || rollingWho !== null || step === 'RESULT' || !canRollP2}
                    onClick={() => triggerRoll('p2')}
                    className={`retro-btn bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] rounded-xl px-5 py-2.5 font-bold font-sinhala ${
                      p1Dice !== null && canRollP2 && rollingWho === null
                        ? 'cursor-pointer'
                        : 'cursor-default opacity-80'
                    }`}
                  >
                    {rollingWho === 'p2'
                      ? 'දාදු කැට කැරකේ...'
                      : p1Dice === null
                      ? 'පළමුව අනෙක් කෙනා දමන්න'
                      : canRollP2
                      ? 'දාදු කැට දමන්න'
                      : `${opponent.name} දමන තෙක් රැඳෙන්න`}
                  </button>
                )}
              </div>
            </div>

            {isTie && (
              <div className="bg-[#E6B33D]/30 border-2 border-[#3B261D] rounded-2xl p-4 text-center space-y-3">
                <p className="text-lg font-extrabold text-[#3B261D] font-sinhala">
                  දෙන්නම සමයි! ආයෙත් දාමු!
                </p>
                {canRerollTie && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onRerollTie();
                    }}
                    className="retro-btn bg-[#E6B33D] hover:bg-[#d9a62e] text-[#3B261D] rounded-xl px-5 py-2.5 font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span className="font-sinhala">නැවත දමන්න</span>
                  </button>
                )}
              </div>
            )}

            {step === 'RESULT' && winnerPlayer && (
              <div className="space-y-4">
                <div className="bg-[#6B8E4E]/20 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Trophy className="w-9 h-9 text-[#4c6b34] shrink-0" />
                    <div>
                      <p className="text-xl font-extrabold text-[#3B261D] font-sinhala">
                        {winnerPlayer.name} දාදු සටන දිනුවා!
                      </p>
                      {loserPlayer && (
                        <p className="text-sm font-bold text-[#C85A32] font-sinhala">
                          {loserPlayer.name}ට කෙළියා නේද තාප්පෙට!
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="font-display font-bold text-lg bg-[#6B8E4E] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                    +2 POINTS
                  </span>
                </div>

                {canAdvance ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onComplete();
                    }}
                    className="retro-btn w-full bg-[#3B261D] hover:bg-[#4e3429] text-[#FFF9EE] rounded-2xl px-6 py-3.5 font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="font-sinhala">ඊළඟ වාරයට යන්න</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                ) : (
                  <p className="text-center text-sm font-bold text-[#3B261D]/70 font-sinhala">
                    ඊළඟ වාරයට යාමට රැඳී සිටින්න...
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
