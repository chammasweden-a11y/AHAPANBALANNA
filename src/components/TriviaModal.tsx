import { useEffect, useRef } from 'react';
import { Clock, Hand, SkipForward, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import type { Player } from '../data/gameData';
import type { SyncedTriviaState } from '../lib/roomSync';
import { CartoonAvatar } from './CartoonAvatars';
import { sound } from '../utils/sound';

interface TriviaModalProps {
  state: SyncedTriviaState;
  players: Player[];
  tvMode?: boolean;
  isModerator: boolean;
  canPlayerInteract: boolean;
  myPlayerId: string | null;
  onSelectOption: (index: number) => void;
  onPass: () => void;
  onPickStealer: (playerId: string) => void;
  onNobodyKnows: () => void;
  onTick: () => void;
  onComplete: () => void;
}

const OPTION_PREFIXES = ['අ', 'ආ', 'ඇ', 'ඈ'];

export function TriviaModal({
  state,
  players,
  tvMode = false,
  isModerator,
  canPlayerInteract,
  myPlayerId,
  onSelectOption,
  onPass,
  onPickStealer,
  onNobodyKnows,
  onTick,
  onComplete,
}: TriviaModalProps) {
  const {
    question,
    originalPlayerId,
    phase,
    answeringPlayerId,
    passedPlayerIds,
    timeLeft,
    selectedOption,
    resultKind,
    penalizedPlayerId,
  } = state;

  const originalPlayer = players.find((p) => p.id === originalPlayerId) ?? players[0];
  const answeringPlayer = players.find((p) => p.id === answeringPlayerId) ?? originalPlayer;

  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  // Only the authoritative host/moderator drives the 1-second timer tick
  useEffect(() => {
    if (!isModerator || phase !== 'ANSWERING') return;

    const interval = window.setInterval(() => {
      onTickRef.current();
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isModerator, phase, answeringPlayerId]);

  // Synchronized audio cues across all connected devices
  const prevStateRef = useRef({ phase, resultKind, timeLeft });
  useEffect(() => {
    const prev = prevStateRef.current;
    if (phase === 'ANSWERING' && timeLeft !== prev.timeLeft && timeLeft > 0 && timeLeft <= 10) {
      sound.playCountdownTick(timeLeft <= 5);
    }
    if (phase === 'STEAL_PICK' && prev.phase === 'ANSWERING') {
      sound.playStealChime();
    }
    if (resultKind && resultKind !== prev.resultKind) {
      if (resultKind === 'correct') {
        sound.playFanfare();
      } else if (resultKind === 'wrong' || resultKind === 'timeout') {
        sound.playBuzzer();
      }
    }
    prevStateRef.current = { phase, resultKind, timeLeft };
  }, [phase, resultKind, timeLeft]);

  const canAnswer =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === answeringPlayerId);
  const canPickStealer =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === answeringPlayerId);
  const canAdvance =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === originalPlayerId);

  const availableStealers = players.filter(
    (p) => p.id !== answeringPlayerId && !passedPlayerIds.includes(p.id)
  );

  const progressPct = Math.max(0, Math.min(100, (timeLeft / 60) * 100));
  const timerUrgent = timeLeft <= 10;
  const timerWarning = timeLeft > 10 && timeLeft <= 20;

  const barColor = timerUrgent
    ? 'bg-[#C85A32]'
    : timerWarning
    ? 'bg-[#E6B33D]'
    : 'bg-[#3E8E8C]';

  const penalizedPlayer = players.find((p) => p.id === penalizedPlayerId);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B261D]/70 backdrop-blur-[2px] ${
        tvMode ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="trivia-question-heading"
    >
      <div
        className={`retro-card w-full rounded-3xl my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto ${
          tvMode
            ? 'max-w-6xl p-4 sm:p-6 lg:overflow-hidden lg:flex lg:flex-col lg:justify-between'
            : 'max-w-2xl p-4 sm:p-7'
        }`}
      >
        {/* Top Row: Category & Answering Player */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#3B261D]/15">
          <div className="flex items-center gap-3 bg-[#E6B33D]/35 px-4 py-2 rounded-2xl border-2 border-[#3B261D] shadow-[0_2px_0_#3B261D]">
            <div>
              <p className={`font-extrabold text-[#C85A32] font-sinhala ${tvMode ? 'text-xs sm:text-sm' : 'text-[11px] sm:text-xs'}`}>
                ප්‍රශ්න කාණ්ඩය
              </p>
              <h2 className={`font-extrabold text-[#3B261D] font-sinhala leading-tight ${tvMode ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl'}`}>
                {question.category}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#FBF3E4] px-3.5 py-2 rounded-2xl border-2 border-[#3B261D]">
            <CartoonAvatar avatarId={answeringPlayer.avatarId} size={tvMode ? 54 : 42} />
            <div className="text-left">
              <p className={`font-semibold text-[#3B261D]/70 font-sinhala ${tvMode ? 'text-xs sm:text-sm' : 'text-[11px]'}`}>
                {answeringPlayer.id === originalPlayer.id ? 'පිළිතුරු දෙන්නේ' : 'අවස්ථාව ගත්තේ'}
              </p>
              <p className={`font-bold text-[#3B261D] truncate ${tvMode ? 'text-lg sm:text-xl max-w-[220px]' : 'text-sm sm:text-base max-w-[140px]'}`}>
                {answeringPlayer.name}
              </p>
            </div>
          </div>
        </div>

        {/* 60-Second Timer Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <div className={`flex items-center gap-1.5 font-bold text-[#3B261D] font-sinhala ${tvMode ? 'text-base sm:text-lg' : 'text-sm'}`}>
              <Clock className={`${tvMode ? 'w-5 h-5' : 'w-4 h-4'} text-[#C85A32]`} />
              <span>ඉතිරි කාලය</span>
            </div>
            <div
              className={`font-display font-bold tabular-nums px-3 py-0.5 rounded-xl border-2 border-[#3B261D] ${
                tvMode ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl'
              } ${
                timerUrgent
                  ? 'bg-[#C85A32] text-[#FFF9EE] animate-timer-urgent'
                  : timerWarning
                  ? 'bg-[#E6B33D] text-[#3B261D]'
                  : 'bg-[#FBF3E4] text-[#3B261D]'
              }`}
            >
              {timeLeft}s
            </div>
          </div>
          <div className={`w-full bg-[#3B261D]/15 rounded-full overflow-hidden border-2 border-[#3B261D] ${tvMode ? 'h-5' : 'h-3.5'}`}>
            <div
              className={`h-full transition-all duration-500 ease-linear ${barColor}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className={`bg-[#FBF3E4] rounded-2xl border-2 border-[#3B261D] ${tvMode ? 'mt-3 p-4 sm:p-5' : 'mt-5 p-4 sm:p-5'}`}>
          <h3
            id="trivia-question-heading"
            className={`font-bold text-[#3B261D] leading-snug font-sinhala ${
              tvMode ? 'text-xl sm:text-3xl' : 'text-lg sm:text-2xl'
            }`}
          >
            {question.question}
          </h3>
        </div>

        {/* Phase: ANSWERING or RESULT */}
        {phase !== 'STEAL_PICK' && (
          <div className={`${tvMode ? 'mt-3 space-y-2.5' : 'mt-5 space-y-3'}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {question.options.map((opt, idx) => {
                const isCorrect = idx === question.correctIndex;
                const isSelected = idx === selectedOption;

                let btnStyle = 'bg-[#FFF9EE] hover:bg-[#E6B33D]/30 text-[#3B261D]';
                if (phase === 'RESULT') {
                  if (isCorrect) {
                    btnStyle = 'bg-[#6B8E4E] text-[#FFF9EE]';
                  } else if (isSelected && !isCorrect) {
                    btnStyle = 'bg-[#C85A32] text-[#FFF9EE]';
                  } else {
                    btnStyle = 'bg-[#FFF9EE]/60 text-[#3B261D]/60';
                  }
                } else if (!canAnswer) {
                  btnStyle = 'bg-[#FFF9EE]/90 text-[#3B261D]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={phase === 'RESULT' || !canAnswer}
                    onClick={() => onSelectOption(idx)}
                    className={`retro-btn rounded-2xl text-left flex items-center gap-3 ${
                      phase === 'RESULT' || !canAnswer ? 'cursor-default' : 'cursor-pointer'
                    } ${tvMode ? 'px-4 py-3.5 min-h-[60px]' : 'px-4 py-3.5 min-h-[54px]'} ${btnStyle}`}
                  >
                    <span
                      className={`shrink-0 rounded-xl bg-[#3B261D] text-[#FFF9EE] font-sinhala font-bold flex items-center justify-center ${
                        tvMode ? 'w-10 h-10 text-base' : 'w-8 h-8 text-sm'
                      }`}
                    >
                      {OPTION_PREFIXES[idx]}
                    </span>
                    <span
                      className={`font-sinhala font-semibold leading-snug ${
                        tvMode ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                      }`}
                    >
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 5th Option: දන්නේ නෑ බං */}
            {phase === 'ANSWERING' && canAnswer && (
              <button
                type="button"
                onClick={onPass}
                className={`retro-btn w-full bg-[#E6B33D] hover:bg-[#dba72e] text-[#3B261D] rounded-2xl px-5 font-bold flex items-center justify-center gap-2.5 cursor-pointer ${
                  tvMode ? 'py-3 text-lg sm:text-xl' : 'py-3.5 text-base sm:text-lg'
                }`}
              >
                <Hand className="w-5 h-5" />
                <span className="font-sinhala">දන්නේ නෑ බං</span>
              </button>
            )}

            {phase === 'ANSWERING' && !canAnswer && (
              <p className="text-center text-xs sm:text-sm font-bold text-[#3B261D]/70 font-sinhala pt-1">
                {answeringPlayer.name} පිළිතුරු තෝරන තෙක් රැඳී සිටින්න...
              </p>
            )}
          </div>
        )}

        {/* Phase: STEAL_PICK */}
        {phase === 'STEAL_PICK' && (
          <div className="mt-5 bg-[#FBF3E4] rounded-2xl border-2 border-[#3B261D] p-4 sm:p-5 space-y-4">
            <div className="text-center">
              <p className="text-lg font-bold text-[#3B261D] font-sinhala">
                වෙන කාටහරි උත්තරේ දන්නවද?
              </p>
              <p className="text-sm text-[#3B261D]/75 font-sinhala mt-0.5">
                උත්තරය සොරකම් කිරීමට ක්‍රීඩකයෙක් තෝරන්න (නව තත්පර 60ක් ලැබේ)
              </p>
            </div>

            {availableStealers.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableStealers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!canPickStealer}
                    onClick={() => onPickStealer(p.id)}
                    className={`retro-btn bg-[#FFF9EE] hover:bg-[#3E8E8C]/20 rounded-2xl px-4 py-2.5 flex items-center gap-3 ${
                      canPickStealer ? 'cursor-pointer' : 'cursor-default opacity-80'
                    }`}
                  >
                    <CartoonAvatar avatarId={p.avatarId} size={40} />
                    <span className="font-bold text-[#3B261D] truncate">{p.name}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm font-semibold text-[#C85A32] font-sinhala">
                වෙන කිසිවෙකු ඉතිරිව නැත!
              </p>
            )}

            {canPickStealer && (
              <button
                type="button"
                onClick={onNobodyKnows}
                className="retro-btn w-full bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] rounded-2xl px-5 py-3 font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <SkipForward className="w-5 h-5" />
                <span className="font-sinhala">කවුරුත් දන්නේ නෑ · නිවැරදි පිළිතුර බලන්න</span>
              </button>
            )}
          </div>
        )}

        {/* Phase: RESULT */}
        {phase === 'RESULT' && (
          <div className="mt-5 space-y-4">
            {resultKind === 'correct' && (
              <div className="bg-[#6B8E4E]/20 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-8 h-8 text-[#4c6b34] shrink-0" />
                  <div>
                    <p className="text-lg sm:text-xl font-extrabold text-[#3B261D] font-sinhala">
                      නියමයි! හරියටම හරි!
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D]/80 font-sinhala">
                      {answeringPlayer.name} හට ලකුණක් හිමිවිය
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-lg bg-[#6B8E4E] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  +1 POINT
                </span>
              </div>
            )}

            {(resultKind === 'wrong' || resultKind === 'timeout') && (
              <div className="bg-[#C85A32]/20 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <XCircle className="w-8 h-8 text-[#C85A32] shrink-0" />
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold text-[#C85A32] font-sinhala">
                      කෙළියා නේද තාප්පෙට!
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D] font-sinhala">
                      {resultKind === 'timeout' ? 'කාලය අවසන්!' : 'වැරදි පිළිතුරක්!'}{' '}
                      {penalizedPlayer ? `(${penalizedPlayer.name})` : ''}
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-lg bg-[#C85A32] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  -1 POINT
                </span>
              </div>
            )}

            {resultKind === 'skipped' && (
              <div className="bg-[#E6B33D]/25 border-2 border-[#3B261D] rounded-2xl p-4 text-center">
                <p className="text-lg font-bold text-[#3B261D] font-sinhala">
                  කවුරුත් දන්නේ නෑ බං! කාටවත් ලකුණු අඩු නැත.
                </p>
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
                ඊළඟ වාරයට යාමට පාලක හෝ {originalPlayer.name} බලා සිටී...
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
