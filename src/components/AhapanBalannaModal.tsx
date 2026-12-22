import { useEffect, useRef } from 'react';
import { MessageCircleQuestion, Play, Pause, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import type { Player } from '../data/gameData';
import type { SyncedAskState } from '../lib/roomSync';
import { CartoonAvatar } from './CartoonAvatars';
import { sound } from '../utils/sound';

interface AhapanBalannaModalProps {
  state: SyncedAskState;
  players: Player[];
  tvMode?: boolean;
  isModerator: boolean;
  canPlayerInteract: boolean;
  myPlayerId: string | null;
  onPickOpponent: (id: string) => void;
  onToggleTimer: (running: boolean) => void;
  onTick: () => void;
  onJudge: (correct: boolean) => void;
  onComplete: () => void;
}

export function AhapanBalannaModal({
  state,
  players,
  tvMode = false,
  isModerator,
  canPlayerInteract,
  myPlayerId,
  onPickOpponent,
  onToggleTimer,
  onTick,
  onJudge,
  onComplete,
}: AhapanBalannaModalProps) {
  const { activePlayerId, step, opponentId, timeLeft, timerRunning, answeredRight } = state;

  const activePlayer = players.find((p) => p.id === activePlayerId) ?? players[0];
  const opponent = players.find((p) => p.id === opponentId) ?? null;
  const otherPlayers = players.filter((p) => p.id !== activePlayer.id);

  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  useEffect(() => {
    if (!isModerator || step !== 'ASKING' || !timerRunning) return;

    const interval = window.setInterval(() => {
      onTickRef.current();
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isModerator, step, timerRunning]);

  const prevRef = useRef({ step, answeredRight, timeLeft });
  useEffect(() => {
    const prev = prevRef.current;
    if (step === 'ASKING' && timeLeft !== prev.timeLeft && timeLeft > 0 && timeLeft <= 10) {
      sound.playCountdownTick(timeLeft <= 5);
    }
    if (step === 'RESULT' && prev.step !== 'RESULT') {
      if (answeredRight) sound.playFanfare();
      else sound.playBuzzer();
    }
    prevRef.current = { step, answeredRight, timeLeft };
  }, [step, answeredRight, timeLeft]);

  const canPickOpponent =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);
  const canJudge =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === opponentId);
  const canAdvance =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);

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
        tvMode ? 'overflow-hidden' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ahapan-heading"
    >
      <div
        className={`retro-card w-full rounded-3xl my-auto ${
          tvMode
            ? 'max-w-6xl p-4 sm:p-6 max-h-[calc(100dvh-1.5rem)] overflow-hidden flex flex-col justify-between'
            : 'max-w-2xl p-5 sm:p-7'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b-2 border-[#3B261D]/15">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-2xl bg-[#2E6F6D] border-2 border-[#3B261D] flex items-center justify-center text-[#FFF9EE] ${
                tvMode ? 'w-14 h-14' : 'w-11 h-11'
              }`}
            >
              <MessageCircleQuestion className={tvMode ? 'w-8 h-8' : 'w-6 h-6'} />
            </div>
            <div>
              <p className={`font-semibold text-[#C85A32] font-sinhala ${tvMode ? 'text-sm sm:text-base' : 'text-xs'}`}>
                ප්‍රතිවාදියාගේ ප්‍රශ්නය
              </p>
              <h2
                id="ahapan-heading"
                className={`font-extrabold text-[#3B261D] font-sinhala ${
                  tvMode ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
                }`}
              >
                අහපන් බලන්න
              </h2>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-semibold text-[#3B261D]/70 font-sinhala ${tvMode ? 'text-xs sm:text-sm' : 'text-[11px]'}`}>
              නිවැරදි පිළිතුරට
            </p>
            <p className={`font-display font-bold text-[#3E8E8C] tabular-nums ${tvMode ? 'text-xl sm:text-2xl' : 'text-base'}`}>
              +1 POINT
            </p>
          </div>
        </div>

        {/* STEP 1: PICK OPPONENT */}
        {step === 'PICK_OPPONENT' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-center gap-3">
              <CartoonAvatar avatarId={activePlayer.avatarId} size={46} />
              <p className="text-base sm:text-lg font-bold text-[#3B261D] font-sinhala">
                {activePlayer.name}, ඔබෙන් ප්‍රශ්නය අහන්න ප්‍රතිවාදියෙක් තෝරන්න:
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
                  className={`retro-btn bg-[#FBF3E4] hover:bg-[#3E8E8C]/20 rounded-2xl px-4 py-3 flex items-center gap-3 ${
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

        {/* STEP 2: OPPONENT ASKS QUESTION */}
        {step === 'ASKING' && opponent && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-4">
              <div className="flex flex-col items-center text-center">
                <CartoonAvatar avatarId={opponent.avatarId} size={56} />
                <p className="mt-1.5 font-bold text-sm sm:text-base text-[#3B261D] truncate max-w-full">
                  {opponent.name}
                </p>
                <span className="text-[11px] font-bold text-[#2E6F6D] font-sinhala">
                  ප්‍රශ්නය අහනවා
                </span>
              </div>

              <div className="font-display font-bold text-lg sm:text-xl text-[#C85A32]">
                →
              </div>

              <div className="flex flex-col items-center text-center">
                <CartoonAvatar avatarId={activePlayer.avatarId} size={56} />
                <p className="mt-1.5 font-bold text-sm sm:text-base text-[#3B261D] truncate max-w-full">
                  {activePlayer.name}
                </p>
                <span className="text-[11px] font-bold text-[#C85A32] font-sinhala">
                  උත්තර දෙනවා
                </span>
              </div>
            </div>

            <div className={`bg-[#E6B33D]/25 border-2 border-[#3B261D] rounded-2xl text-center ${tvMode ? 'p-6' : 'p-4'}`}>
              <p className={`font-extrabold text-[#3B261D] font-sinhala ${tvMode ? 'text-xl sm:text-3xl' : 'text-base sm:text-lg'}`}>
                {opponent.name}, ඔබ කැමති ඕනෑම ප්‍රශ්නයක් {activePlayer.name}ගෙන් කටින් අහන්න!
              </p>
              <p className={`font-medium text-[#3B261D]/75 font-sinhala mt-1 ${tvMode ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'}`}>
                නිවැරදිව උත්තර දුන්නොත් {activePlayer.name}ට +1 ලකුණක් හිමිවේ.
              </p>
            </div>

            {/* Optional 60s Timer */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-bold text-[#3B261D] font-sinhala">
                  විකල්ප කාල ගණකය
                </span>
                <div className="flex items-center gap-2">
                  {canJudge && (!timerRunning ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onToggleTimer(true);
                      }}
                      className="retro-btn bg-[#E6B33D] hover:bg-[#d9a62e] text-[#3B261D] rounded-xl px-3 py-1 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span className="font-sinhala">{timeLeft < 60 ? 'දිගටම' : 'වේලාව අරඹන්න'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onToggleTimer(false);
                      }}
                      className="retro-btn bg-[#FFF9EE] text-[#3B261D] rounded-xl px-3 py-1 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span className="font-sinhala">නවත්වන්න</span>
                    </button>
                  ))}

                  <span
                    className={`font-display text-xl font-bold tabular-nums px-2.5 py-0.5 rounded-xl border-2 border-[#3B261D] ${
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
              </div>
              <div className="w-full h-3 bg-[#3B261D]/15 rounded-full overflow-hidden border-2 border-[#3B261D]">
                <div
                  className={`h-full transition-all duration-500 ease-linear ${barColor}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Judge Outcome Buttons */}
            {canJudge ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onJudge(true)}
                  className="retro-btn bg-[#6B8E4E] hover:bg-[#5d7d43] text-[#FFF9EE] rounded-2xl px-5 py-3.5 font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-sinhala">හරියටම උත්තර දුන්නා! (+1)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onJudge(false)}
                  className="retro-btn bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] rounded-2xl px-5 py-3.5 font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <XCircle className="w-5 h-5" />
                  <span className="font-sinhala">උත්තර දෙන්න බැරි වුණා!</span>
                </button>
              </div>
            ) : (
              <p className="text-center text-sm font-bold text-[#3B261D]/70 font-sinhala">
                {opponent.name} ප්‍රශ්නය අසා තීරණය ලබා දෙන තෙක් රැඳී සිටින්න...
              </p>
            )}
          </div>
        )}

        {/* STEP 3: RESULT */}
        {step === 'RESULT' && (
          <div className="mt-5 space-y-4">
            {answeredRight ? (
              <div className="bg-[#6B8E4E]/20 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-8 h-8 text-[#4c6b34] shrink-0" />
                  <div>
                    <p className="text-xl font-extrabold text-[#3B261D] font-sinhala">
                      නියමයි! හරියටම උත්තර දුන්නා!
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D]/80 font-sinhala">
                      {activePlayer.name} හට ලකුණක් හිමිවිය
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-lg bg-[#6B8E4E] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  +1 POINT
                </span>
              </div>
            ) : (
              <div className="bg-[#C85A32]/20 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <XCircle className="w-8 h-8 text-[#C85A32] shrink-0" />
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold text-[#C85A32] font-sinhala">
                      කෙළියා නේද තාප්පෙට!
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D] font-sinhala">
                      {activePlayer.name} හට මෙවර ලකුණු හිමි නොවීය
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-lg bg-[#FFF9EE] text-[#3B261D] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  0 POINTS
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
    </div>
  );
}
