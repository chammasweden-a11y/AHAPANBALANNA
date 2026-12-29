import { useEffect, useRef } from 'react';
import { Swords, Play, Pause, RotateCcw, Plus, Minus, Trophy, XCircle, ArrowRight, X } from 'lucide-react';
import type { Player } from '../data/gameData';
import type { SyncedDuelState } from '../lib/roomSync';
import { CartoonAvatar } from './CartoonAvatars';
import { sound } from '../utils/sound';

interface DuelModalProps {
  state: SyncedDuelState;
  players: Player[];
  tvMode?: boolean;
  isModerator: boolean;
  canPlayerInteract: boolean;
  myPlayerId: string | null;
  onPickOpponent: (id: string) => void;
  onRaiseBid: (increment: number) => void;
  onCallBluff: () => void;
  onToggleTimer: (running: boolean) => void;
  onTick: () => void;
  onAdjustCount: (delta: 1 | -1) => void;
  onFailChallenge: () => void;
  onComplete: () => void;
}

export function DuelModal({
  state,
  players,
  tvMode = false,
  isModerator,
  canPlayerInteract,
  myPlayerId,
  onPickOpponent,
  onRaiseBid,
  onCallBluff,
  onToggleTimer,
  onTick,
  onAdjustCount,
  onFailChallenge,
  onComplete,
}: DuelModalProps) {
  const {
    prompt,
    activePlayerId,
    isDemo = false,
    step,
    opponentId,
    currentBid,
    highestBidderId,
    respondingPlayerId,
    timeLeft,
    timerRunning,
    count,
    winnerId,
    bidderSucceeded,
  } = state;

  const activePlayer = players.find((p) => p.id === activePlayerId) ?? players[0];
  const opponent = players.find((p) => p.id === opponentId) ?? null;
  const finalBidder = players.find((p) => p.id === highestBidderId) ?? activePlayer;
  const respondingPlayer = players.find((p) => p.id === respondingPlayerId) ?? null;
  const winnerPlayer = players.find((p) => p.id === winnerId) ?? null;

  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  // Authoritative host/moderator (or local demo) drives the 1-second timer tick
  useEffect(() => {
    if ((!isModerator && !isDemo) || step !== 'CHALLENGE_TIMER' || !timerRunning) return;

    const interval = window.setInterval(() => {
      onTickRef.current();
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isModerator, isDemo, step, timerRunning]);

  // Synchronized audio cues across all connected devices
  const prevRef = useRef({ step, bidderSucceeded, timeLeft });
  useEffect(() => {
    const prev = prevRef.current;
    if (step === 'CHALLENGE_TIMER' && prev.step === 'BIDDING') {
      sound.playStealChime();
    }
    if (step === 'CHALLENGE_TIMER' && timeLeft !== prev.timeLeft && timeLeft > 0 && timeLeft <= 10) {
      sound.playCountdownTick(timeLeft <= 5);
    }
    if (step === 'RESULT' && prev.step !== 'RESULT') {
      if (bidderSucceeded) sound.playFanfare();
      else sound.playBuzzer();
    }
    prevRef.current = { step, bidderSucceeded, timeLeft };
  }, [step, bidderSucceeded, timeLeft]);

  const canPickOpponent =
    isDemo || isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);
  const canBid =
    isDemo || isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === respondingPlayerId);
  const canControlChallenge =
    isDemo ||
    isModerator ||
    (canPlayerInteract &&
      myPlayerId !== null &&
      (myPlayerId === activePlayer.id || myPlayerId === opponentId));
  const canAdvance =
    isDemo || isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);

  const otherPlayers = players.filter((p) => p.id !== activePlayer.id);
  const progressPct = Math.max(0, Math.min(100, (timeLeft / 60) * 100));
  const timerUrgent = timeLeft <= 10;
  const timerWarning = timeLeft > 10 && timeLeft <= 20;
  const barColor = timerUrgent
    ? 'bg-[#C85A32]'
    : timerWarning
    ? 'bg-[#E6B33D]'
    : 'bg-[#3E8E8C]';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B261D]/70 backdrop-blur-[2px] ${
        tvMode ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="duel-heading"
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
              className={`rounded-2xl bg-[#E07A5F] border-2 border-[#3B261D] flex items-center justify-center text-[#3B261D] ${
                tvMode ? 'w-14 h-14' : 'w-11 h-11'
              }`}
            >
              <Swords className={tvMode ? 'w-8 h-8' : 'w-6 h-6'} />
            </div>
            <div>
              <p className={`font-semibold text-[#C85A32] font-sinhala ${tvMode ? 'text-sm sm:text-base' : 'text-xs'}`}>
                {isDemo ? 'පෙරහුරුව (Demo) · ලකුණු වෙනස් නොවේ' : 'ලංසු තැබීමේ අභියෝගය'}
              </p>
              <h2
                id="duel-heading"
                className={`font-extrabold text-[#3B261D] font-sinhala ${
                  tvMode ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
                }`}
              >
                වරෙන් වලියට {isDemo ? '(Demo)' : ''}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className={`font-semibold text-[#3B261D]/70 font-sinhala ${tvMode ? 'text-xs sm:text-sm' : 'text-[11px]'}`}>
                ජයග්‍රහණයට
              </p>
              <p className={`font-display font-bold text-[#3E8E8C] tabular-nums ${tvMode ? 'text-xl sm:text-2xl' : 'text-base'}`}>
                +2 POINTS
              </p>
            </div>
            {isDemo && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onComplete();
                }}
                aria-label="පෙරහුරුව වසන්න"
                className="retro-btn bg-[#FFF9EE] hover:bg-[#C85A32]/15 text-[#3B261D] w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Prompt Banner */}
        <div className={`bg-[#E6B33D]/25 border-2 border-[#3B261D] rounded-2xl text-center ${tvMode ? 'mt-3 p-3.5 sm:p-4' : 'mt-4 p-4'}`}>
          <p className={`font-bold text-[#3B261D]/75 font-sinhala mb-0.5 ${tvMode ? 'text-xs sm:text-sm' : 'text-xs'}`}>
            මාතෘකාව
          </p>
          <p
            className={`font-extrabold text-[#3B261D] font-sinhala leading-snug ${
              tvMode ? 'text-xl sm:text-3xl' : 'text-lg sm:text-2xl'
            }`}
          >
            “{prompt.text}”
          </p>
        </div>

        {/* STEP 1: PICK OPPONENT */}
        {step === 'PICK_OPPONENT' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-center gap-3">
              <CartoonAvatar avatarId={activePlayer.avatarId} size={46} />
              <p className="text-base sm:text-lg font-bold text-[#3B261D] font-sinhala">
                {activePlayer.name}, ඔබේ ප්‍රතිවාදියා තෝරන්න:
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
                  className={`retro-btn bg-[#FBF3E4] hover:bg-[#E07A5F]/25 rounded-2xl px-4 py-3 flex items-center gap-3 ${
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
            {!canPickOpponent && (
              <p className="text-center text-xs sm:text-sm font-bold text-[#3B261D]/70 font-sinhala">
                {activePlayer.name} ප්‍රතිවාදියා තෝරන තෙක් රැඳී සිටින්න...
              </p>
            )}
          </div>
        )}

        {/* STEP 2: BIDDING PHASE */}
        {step === 'BIDDING' && opponent && respondingPlayer && (
          <div className="mt-5 space-y-5">
            {/* Duelists Face-off */}
            <div className="grid grid-cols-3 items-center gap-2 bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3 sm:p-4">
              <div className="flex flex-col items-center text-center">
                <CartoonAvatar avatarId={activePlayer.avatarId} size={tvMode ? 62 : 52} />
                <p className={`mt-1 font-bold text-[#3B261D] truncate max-w-full ${tvMode ? 'text-base sm:text-lg' : 'text-sm'}`}>
                  {activePlayer.name}
                </p>
                {highestBidderId === activePlayer.id && (
                  <span className="text-[11px] font-bold text-[#C85A32] font-sinhala">
                    ඉහළම ලංසුව
                  </span>
                )}
              </div>

              <div className="flex flex-col items-center justify-center">
                <p className="text-xs font-bold text-[#3B261D]/70 font-sinhala">උදාහරණ ගණන</p>
                <div
                  className={`mt-1 rounded-2xl bg-[#E6B33D] border-2 border-[#3B261D] flex items-center justify-center font-display font-bold text-[#3B261D] tabular-nums ${
                    tvMode ? 'w-16 h-16 text-4xl' : 'w-14 h-14 text-3xl'
                  }`}
                >
                  {currentBid}
                </div>
              </div>

              <div className="flex flex-col items-center text-center">
                <CartoonAvatar avatarId={opponent.avatarId} size={tvMode ? 62 : 52} />
                <p className={`mt-1 font-bold text-[#3B261D] truncate max-w-full ${tvMode ? 'text-base sm:text-lg' : 'text-sm'}`}>
                  {opponent.name}
                </p>
                {highestBidderId === opponent.id && (
                  <span className="text-[11px] font-bold text-[#C85A32] font-sinhala">
                    ඉහළම ලංසුව
                  </span>
                )}
              </div>
            </div>

            {currentBid === 0 ? (
              <div className="text-center">
                <p className={`font-bold text-[#3B261D] font-sinhala ${tvMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}>
                  <span className="text-[#C85A32]">{respondingPlayer.name}</span>, ඔබට මේ මාතෘකාවෙන් උදාහරණ කීයක් කියන්න පුළුවන්ද?
                </p>
                <p className={`text-[#3B261D]/75 font-sinhala mt-0.5 ${tvMode ? 'text-base' : 'text-xs sm:text-sm'}`}>
                  පළමු ලංසුව තබන්න — ඉන්පසු ප්‍රතිවාදියා එය වැඩි කරයි හෝ අභියෝග කරයි!
                </p>
              </div>
            ) : (
              <div className="text-center">
                <p className={`font-bold text-[#3B261D] font-sinhala ${tvMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}>
                  දැන් තීරණය ගන්නේ: <span className="text-[#C85A32]">{respondingPlayer.name}</span>
                </p>
                <p className={`text-[#3B261D]/75 font-sinhala mt-0.5 ${tvMode ? 'text-base' : 'text-xs sm:text-sm'}`}>
                  {finalBidder.name} කියන උදාහරණ {currentBid}ට වඩා වැඩි ගණනක් ඔබට කියන්න පුළුවන්ද? නැත්නම් අභියෝග කරන්න!
                </p>
              </div>
            )}

            {canBid ? (
              <>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onRaiseBid(1);
                    }}
                    className={`retro-btn bg-[#3E8E8C] hover:bg-[#357c7a] text-[#FFF9EE] rounded-2xl font-bold font-display tabular-nums cursor-pointer ${
                      tvMode ? 'py-4 text-xl sm:text-2xl' : 'py-3 text-lg'
                    }`}
                  >
                    {currentBid === 0 ? '1ක්' : `+1 (${currentBid + 1})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onRaiseBid(2);
                    }}
                    className={`retro-btn bg-[#3E8E8C] hover:bg-[#357c7a] text-[#FFF9EE] rounded-2xl font-bold font-display tabular-nums cursor-pointer ${
                      tvMode ? 'py-4 text-xl sm:text-2xl' : 'py-3 text-lg'
                    }`}
                  >
                    {currentBid === 0 ? '2ක්' : `+2 (${currentBid + 2})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onRaiseBid(3);
                    }}
                    className={`retro-btn bg-[#4A588A] hover:bg-[#3e4a76] text-[#FFF9EE] rounded-2xl font-bold font-display tabular-nums cursor-pointer ${
                      tvMode ? 'py-4 text-xl sm:text-2xl' : 'py-3 text-lg'
                    }`}
                  >
                    {currentBid === 0 ? '3ක්' : `+3 (${currentBid + 3})`}
                  </button>
                </div>

                {currentBid > 0 && (
                  <button
                    type="button"
                    onClick={onCallBluff}
                    className={`retro-btn w-full bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] rounded-2xl px-6 font-extrabold font-sinhala cursor-pointer ${
                      tvMode ? 'py-5 text-xl sm:text-2xl' : 'py-4 text-lg sm:text-xl'
                    }`}
                  >
                    හරි එහෙනම් කියහන් බලන්න!
                  </button>
                )}
              </>
            ) : (
              <p className="text-center text-sm font-bold text-[#3B261D]/70 font-sinhala py-2">
                {respondingPlayer.name} තීරණයක් ගන්නා තෙක් රැඳී සිටින්න...
              </p>
            )}
          </div>
        )}

        {/* STEP 3: 60-SECOND TIMER & COUNTER */}
        {step === 'CHALLENGE_TIMER' && (
          <div className="mt-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3.5">
              <div className="flex items-center gap-3">
                <CartoonAvatar avatarId={finalBidder.avatarId} size={tvMode ? 56 : 48} />
                <div>
                  <p className="text-xs font-semibold text-[#C85A32] font-sinhala">
                    තත්පර 60න් උදාහරණ කිව යුත්තේ
                  </p>
                  <p className={`font-extrabold text-[#3B261D] ${tvMode ? 'text-xl sm:text-2xl' : 'text-lg'}`}>
                    {finalBidder.name}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-[#3B261D]/70 font-sinhala">ඉලක්කය</p>
                <p className={`font-display font-bold text-[#3B261D] tabular-nums ${tvMode ? 'text-3xl' : 'text-2xl'}`}>
                  {count} / {currentBid}
                </p>
              </div>
            </div>

            {/* Timer */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-bold text-[#3B261D] font-sinhala">තත්පර 60 කාලය</span>
                <span
                  className={`font-display text-2xl font-bold tabular-nums px-3 py-0.5 rounded-xl border-2 border-[#3B261D] ${
                    timerUrgent
                      ? 'bg-[#C85A32] text-[#FFF9EE] animate-timer-urgent'
                      : timerWarning
                      ? 'bg-[#E6B33D] text-[#3B261D]'
                      : 'bg-[#FBF3E4] text-[#3B261D]'
                  }`}
                >
                  {timeLeft}s
                </span>
              </div>
              <div className="w-full h-3.5 bg-[#3B261D]/15 rounded-full overflow-hidden border-2 border-[#3B261D]">
                <div
                  className={`h-full transition-all duration-500 ease-linear ${barColor}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Start / Pause / Fail + Counter Controls */}
            {canControlChallenge ? (
              <>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {!timerRunning ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onToggleTimer(true);
                      }}
                      className="retro-btn bg-[#6B8E4E] hover:bg-[#5c7c42] text-[#FFF9EE] rounded-2xl px-6 py-3 font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Play className="w-5 h-5" />
                      <span className="font-sinhala">
                        {timeLeft < 60 ? 'දිගටම කරන්න' : 'වේලාව අරඹන්න'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onToggleTimer(false);
                      }}
                      className="retro-btn bg-[#E6B33D] hover:bg-[#d9a62e] text-[#3B261D] rounded-2xl px-6 py-3 font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Pause className="w-5 h-5" />
                      <span className="font-sinhala">වේලාව නවත්වන්න</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onFailChallenge}
                    className="retro-btn bg-[#FFF9EE] hover:bg-[#C85A32]/15 text-[#C85A32] rounded-2xl px-4 py-3 font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="font-sinhala">අසමත් වුණා</span>
                  </button>
                </div>

                {/* Big +1 / -1 Counter Controls */}
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onAdjustCount(-1);
                    }}
                    disabled={count <= 0}
                    aria-label="අඩු කරන්න (-1)"
                    className="retro-btn bg-[#FFF9EE] hover:bg-[#E07A5F]/20 text-[#3B261D] w-16 h-16 rounded-2xl flex items-center justify-center font-display font-bold text-xl cursor-pointer"
                  >
                    <Minus className="w-6 h-6" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onAdjustCount(1);
                    }}
                    className="retro-btn flex-1 max-w-xs bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] h-20 rounded-2xl font-display font-bold text-3xl flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <Plus className="w-8 h-8" />
                    <span>1</span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-center text-sm font-bold text-[#3B261D]/70 font-sinhala py-2">
                {finalBidder.name} උදාහරණ කියමින් සිටී — පාලක විසින් ගණන් කරනු ලැබේ...
              </p>
            )}
          </div>
        )}

        {/* STEP 4: RESULT */}
        {step === 'RESULT' && winnerPlayer && (
          <div className="mt-5 space-y-4">
            {bidderSucceeded ? (
              <div className="bg-[#6B8E4E]/20 border-2 border-[#3B261D] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Trophy className="w-9 h-9 text-[#4c6b34] shrink-0" />
                  <div>
                    <p className="text-xl font-extrabold text-[#3B261D] font-sinhala">
                      සුපිරි! අභියෝගය ජයගත්තා!
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D]/80 font-sinhala">
                      {winnerPlayer.name} විසින් {currentBid}ම සම්පූර්ණ කළා
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-lg bg-[#6B8E4E] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  +2 POINTS
                </span>
              </div>
            ) : (
              <div className="bg-[#C85A32]/20 border-2 border-[#3B261D] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <XCircle className="w-9 h-9 text-[#C85A32] shrink-0" />
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold text-[#C85A32] font-sinhala">
                      කෙළියා නේද තාප්පෙට!
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D] font-sinhala">
                      {finalBidder.name} අසමත්! ප්‍රතිවාදී {winnerPlayer.name} ජයගත්තා
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-lg bg-[#3E8E8C] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  +2 POINTS
                </span>
              </div>
            )}

            {canAdvance ? (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onComplete();
                }}
                className="retro-btn w-full bg-[#3B261D] hover:bg-[#4e3429] text-[#FFF9EE] rounded-2xl px-6 py-3.5 font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="font-sinhala">
                  {isDemo ? 'පෙරහුරුව අවසන් කරන්න' : 'ඊළඟ වාරයට යන්න'}
                </span>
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
    </div>
  );
}
