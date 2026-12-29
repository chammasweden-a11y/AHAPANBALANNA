import { useEffect, useRef } from 'react';
import { GripHorizontal, CheckCircle2, Sparkles, ArrowRight, EyeOff } from 'lucide-react';
import type { Player } from '../data/gameData';
import type { SyncedLinesState } from '../lib/roomSync';
import { CartoonAvatar } from './CartoonAvatars';
import { sound } from '../utils/sound';

interface IriAllannaModalProps {
  state: SyncedLinesState;
  players: Player[];
  tvMode?: boolean;
  isModerator: boolean;
  canPlayerInteract: boolean;
  myPlayerId: string | null;
  onPickOpponent: (id: string) => void;
  onMarkLine: (lineNumber: number) => void;
  onGuessLine: (lineNumber: number) => void;
  onComplete: () => void;
}

const LINE_NUMBERS = [1, 2, 3, 4, 5] as const;

export function IriAllannaModal({
  state,
  players,
  tvMode = false,
  isModerator,
  canPlayerInteract,
  myPlayerId,
  onPickOpponent,
  onMarkLine,
  onGuessLine,
  onComplete,
}: IriAllannaModalProps) {
  const { activePlayerId, step, opponentId, markedLine, guessedLine } = state;

  const activePlayer = players.find((p) => p.id === activePlayerId) ?? players[0];
  const opponent = players.find((p) => p.id === opponentId) ?? null;
  const otherPlayers = players.filter((p) => p.id !== activePlayer.id);

  const matched =
    markedLine !== null && guessedLine !== null && markedLine === guessedLine;

  const prevStepRef = useRef(step);
  useEffect(() => {
    if (step === 'RESULT' && prevStepRef.current !== 'RESULT') {
      if (matched) sound.playFanfare();
      else sound.playStealChime();
    }
    prevStepRef.current = step;
  }, [step, matched]);

  const canPickOpponent =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);
  const canMark =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);
  const canGuess =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === opponentId);
  const canAdvance =
    isModerator || (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B261D]/70 backdrop-blur-[2px] ${
        tvMode ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="iri-allanna-heading"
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
              className={`rounded-2xl bg-[#2E6F6D] border-2 border-[#3B261D] flex items-center justify-center text-[#FFF9EE] ${
                tvMode ? 'w-14 h-14' : 'w-11 h-11'
              }`}
            >
              <GripHorizontal className={tvMode ? 'w-8 h-8' : 'w-6 h-6'} />
            </div>
            <div>
              <p className={`font-semibold text-[#C85A32] font-sinhala ${tvMode ? 'text-sm sm:text-base' : 'text-xs'}`}>
                ඉරි 5න් හරි ඉර අනුමාන කරන්න
              </p>
              <h2
                id="iri-allanna-heading"
                className={`font-extrabold text-[#3B261D] font-sinhala ${
                  tvMode ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
                }`}
              >
                ඉරි අල්ලන්න
              </h2>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-semibold text-[#3B261D]/70 font-sinhala ${tvMode ? 'text-xs sm:text-sm' : 'text-[11px]'}`}>
              ලකුණු අඩු නොවේ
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
                {activePlayer.name}, ඔබේ ඉර අනුමාන කිරීමට ප්‍රතිවාදියෙක් තෝරන්න:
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

        {/* STEP 2, 3, 4: FACE-OFF + 5 LINES BOARD + RESULT */}
        {step !== 'PICK_OPPONENT' && opponent && (
          <div className={tvMode ? 'mt-3 space-y-3' : 'mt-5 space-y-4'}>
            {/* Players Banner */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3 sm:p-3.5">
              <div className="flex flex-col items-center text-center">
                <CartoonAvatar avatarId={activePlayer.avatarId} size={tvMode ? 52 : 48} />
                <p className="mt-1 font-bold text-sm sm:text-base text-[#3B261D] truncate max-w-full">
                  {activePlayer.name}
                </p>
                <span className="text-[11px] font-bold text-[#C85A32] font-sinhala">
                  ඉර ලකුණු කරන්නේ
                </span>
              </div>

              <div className="font-display font-bold text-lg sm:text-xl text-[#2E6F6D]">
                VS
              </div>

              <div className="flex flex-col items-center text-center">
                <CartoonAvatar avatarId={opponent.avatarId} size={tvMode ? 52 : 48} />
                <p className="mt-1 font-bold text-sm sm:text-base text-[#3B261D] truncate max-w-full">
                  {opponent.name}
                </p>
                <span className="text-[11px] font-bold text-[#2E6F6D] font-sinhala">
                  අනුමාන කරන්නේ
                </span>
              </div>
            </div>

            {/* Step Instruction */}
            {step === 'MARK_LINE' && (
              <div className="bg-[#E6B33D]/25 border-2 border-[#3B261D] rounded-2xl p-3 text-center">
                {canMark ? (
                  <p className={`font-extrabold text-[#3B261D] font-sinhala ${tvMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}>
                    {activePlayer.name}, අන් අයට නොපෙනෙන්න පහත ඉරි 5න් 1ක් තෝරන්න!
                  </p>
                ) : (
                  <p className={`font-extrabold text-[#3B261D] font-sinhala flex items-center justify-center gap-2 ${tvMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}>
                    <EyeOff className="w-5 h-5 text-[#C85A32] shrink-0" />
                    <span>{activePlayer.name} රහසිගතව ඉරක් ලකුණු කරමින් සිටී...</span>
                  </p>
                )}
              </div>
            )}

            {step === 'GUESS_LINE' && (
              <div className="bg-[#3E8E8C]/20 border-2 border-[#3B261D] rounded-2xl p-3 text-center">
                <p className={`font-extrabold text-[#3B261D] font-sinhala ${tvMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}>
                  {opponent.name}, {activePlayer.name} ලකුණු කළ ඉර මොකක්දැයි තෝරන්න!
                </p>
              </div>
            )}

            {/* 5 Interactive Lines */}
            <div className={tvMode ? 'space-y-2' : 'space-y-2.5'}>
              {LINE_NUMBERS.map((num) => {
                const isMarked = step === 'RESULT' && markedLine === num;
                const isGuessed = step === 'RESULT' && guessedLine === num;
                const isMatch = isMarked && isGuessed;

                const canTap =
                  (step === 'MARK_LINE' && canMark) || (step === 'GUESS_LINE' && canGuess);

                let rowBg = 'bg-[#FFF9EE] hover:bg-[#E6B33D]/25';
                let lineStroke = 'bg-[#3B261D]';
                if (step === 'RESULT') {
                  if (isMatch) {
                    rowBg = 'bg-[#6B8E4E] text-[#FFF9EE]';
                    lineStroke = 'bg-[#FFF9EE]';
                  } else if (isMarked) {
                    rowBg = 'bg-[#E6B33D] text-[#3B261D]';
                    lineStroke = 'bg-[#3B261D]';
                  } else if (isGuessed) {
                    rowBg = 'bg-[#C85A32] text-[#FFF9EE]';
                    lineStroke = 'bg-[#FFF9EE]';
                  } else {
                    rowBg = 'bg-[#FFF9EE]/65 opacity-70';
                  }
                } else if (!canTap) {
                  rowBg = 'bg-[#FFF9EE]/90';
                }

                return (
                  <button
                    key={num}
                    type="button"
                    disabled={!canTap}
                    onClick={() => {
                      sound.playClick();
                      if (step === 'MARK_LINE') onMarkLine(num);
                      else if (step === 'GUESS_LINE') onGuessLine(num);
                    }}
                    className={`retro-btn w-full rounded-2xl px-4 flex items-center gap-3.5 transition-colors ${
                      tvMode ? 'py-2.5' : 'py-3'
                    } ${canTap ? 'cursor-pointer' : 'cursor-default'} ${rowBg}`}
                  >
                    <span className="w-9 h-9 shrink-0 rounded-xl bg-[#3B261D] text-[#FFF9EE] font-display font-bold text-lg flex items-center justify-center">
                      {num}
                    </span>

                    {/* Bold Hand-Drawn Style Line */}
                    <span className="flex-1 flex items-center">
                      <span className={`block w-full h-2.5 rounded-full ${lineStroke}`} />
                    </span>

                    {step === 'RESULT' && isMatch && (
                      <span className="shrink-0 text-xs sm:text-sm font-extrabold font-sinhala bg-[#FFF9EE] text-[#4c6b34] px-2.5 py-1 rounded-xl border-2 border-[#3B261D]">
                        හරියටම ගැලපුණා!
                      </span>
                    )}
                    {step === 'RESULT' && !isMatch && isMarked && (
                      <span className="shrink-0 text-xs sm:text-sm font-extrabold font-sinhala bg-[#FFF9EE] text-[#3B261D] px-2.5 py-1 rounded-xl border-2 border-[#3B261D]">
                        ලකුණු කළ ඉර
                      </span>
                    )}
                    {step === 'RESULT' && !isMatch && isGuessed && (
                      <span className="shrink-0 text-xs sm:text-sm font-extrabold font-sinhala bg-[#FFF9EE] text-[#C85A32] px-2.5 py-1 rounded-xl border-2 border-[#3B261D]">
                        අනුමාන කළ ඉර
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {step === 'GUESS_LINE' && !canGuess && (
              <p className="text-center text-sm font-bold text-[#3B261D]/70 font-sinhala">
                {opponent.name} ඉරක් අනුමාන කරන තෙක් රැඳී සිටින්න...
              </p>
            )}

            {/* STEP 4: RESULT */}
            {step === 'RESULT' && (
              <div className="space-y-3 pt-1">
                {matched ? (
                  <div className="bg-[#6B8E4E]/20 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-8 h-8 text-[#4c6b34] shrink-0" />
                      <div>
                        <p className="text-lg sm:text-xl font-extrabold text-[#3B261D] font-sinhala">
                          නියමයි! හරියටම ඉර ඇල්ලුවා!
                        </p>
                        <p className="text-sm font-semibold text-[#3B261D]/80 font-sinhala">
                          {activePlayer.name} සහ {opponent.name} දෙදෙනාටම +1 බැගින් හිමිවිය!
                        </p>
                      </div>
                    </div>
                    <span className="font-display font-bold text-base sm:text-lg bg-[#6B8E4E] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                      BOTH +1 PT
                    </span>
                  </div>
                ) : (
                  <div className="bg-[#E6B33D]/25 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-8 h-8 text-[#C85A32] shrink-0" />
                      <div>
                        <p className="text-lg sm:text-xl font-extrabold text-[#3B261D] font-sinhala">
                          අහෝ! වෙන ඉරක් තෝරලා!
                        </p>
                        <p className="text-sm font-semibold text-[#3B261D] font-sinhala">
                          {activePlayer.name} හට +1 ලකුණක්! (කාටවත් ලකුණු අඩු නැත)
                        </p>
                      </div>
                    </div>
                    <span className="font-display font-bold text-base sm:text-lg bg-[#3E8E8C] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                      {activePlayer.name} +1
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
        )}
      </div>
    </div>
  );
}
