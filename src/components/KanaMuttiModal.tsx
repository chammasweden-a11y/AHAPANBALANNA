import { useEffect, useRef } from 'react';
import { Droplets, Sparkles, ArrowRight, Gift, RotateCcw } from 'lucide-react';
import type { Player } from '../data/gameData';
import type { MuttiPotContent, SyncedMuttiState } from '../lib/roomSync';
import { CartoonAvatar } from './CartoonAvatars';
import { sound } from '../utils/sound';

interface KanaMuttiModalProps {
  state: SyncedMuttiState;
  players: Player[];
  tvMode?: boolean;
  isModerator: boolean;
  canPlayerInteract: boolean;
  myPlayerId: string | null;
  onSelectPot: (potIndex: number) => void;
  onResetDemo?: () => void;
  onComplete: () => void;
}

const SWEET_META: Record<
  'kewum' | 'kokis' | 'kiri_topi',
  { label: string; headline: string }
> = {
  kewum: {
    label: 'කැවුම්',
    headline: 'කැවුම් මුට්ටියක්! හැමෝටම කැවුම්!',
  },
  kokis: {
    label: 'කොකිස්',
    headline: 'කොකිස් මුට්ටියක්! හැමෝටම කොකිස්!',
  },
  kiri_topi: {
    label: 'කිරි ටොපි',
    headline: 'කිරි ටොපි මුට්ටියක්! හැමෝටම කිරි ටොපි!',
  },
};

function isSweetPot(content: MuttiPotContent | null): content is 'kewum' | 'kokis' | 'kiri_topi' {
  return content === 'kewum' || content === 'kokis' || content === 'kiri_topi';
}

function PotSvg({
  content,
  revealed,
  isSelected,
  compact,
}: {
  content: MuttiPotContent;
  revealed: boolean;
  isSelected: boolean;
  compact: boolean;
}) {
  const size = compact ? 72 : 84;

  if (!revealed) {
    // Intact hanging terracotta clay pot
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 84 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_3px_0_rgba(59,38,29,0.22)]"
      >
        <line x1="42" y1="0" x2="42" y2="18" stroke="#8A5A36" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M31 18 Q42 23 53 18" stroke="#8A5A36" strokeWidth="3" fill="none" />
        <ellipse cx="42" cy="18" rx="14" ry="4.5" fill="#D96B27" stroke="#3B261D" strokeWidth="2.8" />
        <path
          d="M29 20 C27 25 14 34 15 51 C16 66 28 75 42 75 C56 75 68 66 69 51 C70 34 57 25 55 20 Z"
          fill="#C85A32"
          stroke="#3B261D"
          strokeWidth="3"
        />
        <path d="M24 33 Q42 39 60 33" stroke="#E6B33D" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path
          d="M21 38 Q42 44 63 38"
          stroke="#FFF9EE"
          strokeWidth="2"
          strokeDasharray="3 4"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M24 46 C22 54 25 61 31 66" stroke="#F4A582" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }

  if (content === 'water') {
    return (
      <svg width={size} height={size} viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="42" y1="0" x2="42" y2="14" stroke="#8A5A36" strokeWidth="3" strokeDasharray="3 3" />
        <path
          d="M42 12 C48 22 66 26 68 42 C70 55 58 64 42 64 C26 64 14 55 16 42 C18 26 36 22 42 12 Z"
          fill="#38BDF8"
          stroke="#1D4ED8"
          strokeWidth="2.5"
        />
        <circle cx="20" cy="24" r="4" fill="#38BDF8" stroke="#1D4ED8" strokeWidth="1.8" />
        <circle cx="64" cy="22" r="4.5" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.8" />
        <circle cx="14" cy="52" r="3.5" fill="#7DD3FC" stroke="#1D4ED8" strokeWidth="1.5" />
        <path
          d="M20 58 L29 52 L37 61 L46 53 L55 60 L64 56 L58 74 C52 77 32 77 26 74 Z"
          fill="#C85A32"
          stroke="#3B261D"
          strokeWidth="2.6"
        />
        {isSelected && <path d="M35 34 Q42 26 49 34 Q42 48 35 34 Z" fill="#EFF6FF" opacity="0.85" />}
      </svg>
    );
  }

  if (content === 'kewum') {
    // Traditional golden-brown Konda Kewum with signature top knot
    return (
      <svg width={size} height={size} viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="42" y1="0" x2="42" y2="14" stroke="#8A5A36" strokeWidth="3" strokeDasharray="3 3" />
        {/* Left Konda Kewum */}
        <ellipse cx="30" cy="44" rx="13" ry="10.5" fill="#B45309" stroke="#3B261D" strokeWidth="2.5" />
        <path d="M25 35 C25 27 28 22 30 20 C32 22 35 27 35 35 Z" fill="#D97706" stroke="#3B261D" strokeWidth="2.4" />
        <circle cx="30" cy="21" r="3.8" fill="#F59E0B" stroke="#3B261D" strokeWidth="2" />
        {/* Right Konda Kewum */}
        <ellipse cx="53" cy="45" rx="13" ry="10.5" fill="#92400E" stroke="#3B261D" strokeWidth="2.5" />
        <path d="M48 36 C48 28 51 23 53 21 C55 23 58 28 58 36 Z" fill="#B45309" stroke="#3B261D" strokeWidth="2.4" />
        <circle cx="53" cy="22" r="3.8" fill="#D97706" stroke="#3B261D" strokeWidth="2" />
        {/* Broken clay pot base */}
        <path
          d="M19 56 L29 51 L38 59 L47 51 L56 58 L65 55 L59 74 C52 77 32 77 25 74 Z"
          fill="#C85A32"
          stroke="#3B261D"
          strokeWidth="2.6"
        />
      </svg>
    );
  }

  if (content === 'kokis') {
    // Crisp golden rosette Kokis wheels
    return (
      <svg width={size} height={size} viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="42" y1="0" x2="42" y2="14" stroke="#8A5A36" strokeWidth="3" strokeDasharray="3 3" />
        {/* Back Kokis */}
        <circle cx="52" cy="36" r="13" fill="#F59E0B" stroke="#3B261D" strokeWidth="2.4" />
        <circle cx="52" cy="36" r="5" fill="#FFF9EE" stroke="#3B261D" strokeWidth="1.8" />
        <line x1="39" y1="36" x2="65" y2="36" stroke="#3B261D" strokeWidth="2" />
        <line x1="52" y1="23" x2="52" y2="49" stroke="#3B261D" strokeWidth="2" />
        {/* Front Kokis */}
        <circle cx="33" cy="41" r="14" fill="#FBBF24" stroke="#3B261D" strokeWidth="2.6" />
        <circle cx="33" cy="41" r="5.5" fill="#FFF9EE" stroke="#3B261D" strokeWidth="2" />
        <line x1="19" y1="41" x2="47" y2="41" stroke="#3B261D" strokeWidth="2" />
        <line x1="33" y1="27" x2="33" y2="55" stroke="#3B261D" strokeWidth="2" />
        <line x1="23" y1="31" x2="43" y2="51" stroke="#3B261D" strokeWidth="1.8" />
        <line x1="43" y1="31" x2="23" y2="51" stroke="#3B261D" strokeWidth="1.8" />
        {/* Broken clay pot base */}
        <path
          d="M19 56 L29 51 L38 59 L47 51 L56 58 L65 55 L59 74 C52 77 32 77 25 74 Z"
          fill="#C85A32"
          stroke="#3B261D"
          strokeWidth="2.6"
        />
      </svg>
    );
  }

  if (content === 'kiri_topi') {
    // Creamy diamond-cut Kiri Topi (Milk Toffee) stack with cashew specks
    return (
      <svg width={size} height={size} viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="42" y1="0" x2="42" y2="14" stroke="#8A5A36" strokeWidth="3" strokeDasharray="3 3" />
        {/* Back diamond piece */}
        <polygon points="52,22 65,33 52,44 39,33" fill="#D9B382" stroke="#3B261D" strokeWidth="2.4" />
        {/* Left diamond piece */}
        <polygon points="31,28 45,39 31,50 17,39" fill="#F3D9B1" stroke="#3B261D" strokeWidth="2.4" />
        {/* Center front diamond piece */}
        <polygon points="44,34 59,46 44,58 29,46" fill="#E8C28B" stroke="#3B261D" strokeWidth="2.5" />
        {/* Cashew bits on Milk Toffee */}
        <circle cx="44" cy="44" r="1.8" fill="#78350F" />
        <circle cx="39" cy="47" r="1.5" fill="#92400E" />
        <circle cx="31" cy="38" r="1.6" fill="#78350F" />
        <circle cx="52" cy="32" r="1.5" fill="#78350F" />
        {/* Broken clay pot base */}
        <path
          d="M19 56 L29 51 L38 59 L47 51 L56 58 L65 55 L59 74 C52 77 32 77 25 74 Z"
          fill="#C85A32"
          stroke="#3B261D"
          strokeWidth="2.6"
        />
      </svg>
    );
  }

  // Empty broken pot
  return (
    <svg width={size} height={size} viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="42" y1="0" x2="42" y2="14" stroke="#8A5A36" strokeWidth="3" strokeDasharray="3 3" />
      <path d="M26 37 Q32 31 38 37" stroke="#3B261D" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <path d="M46 34 Q52 29 58 35" stroke="#3B261D" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <path
        d="M19 53 L29 46 L37 57 L47 47 L55 56 L65 52 L58 73 C51 76 33 76 26 73 Z"
        fill="#A84420"
        stroke="#3B261D"
        strokeWidth="2.6"
      />
      <polygon points="15,67 24,62 22,74" fill="#C85A32" stroke="#3B261D" strokeWidth="2" />
      <polygon points="62,63 71,68 63,75" fill="#C85A32" stroke="#3B261D" strokeWidth="2" />
    </svg>
  );
}

export function KanaMuttiModal({
  state,
  players,
  tvMode = false,
  isModerator,
  canPlayerInteract,
  myPlayerId,
  onSelectPot,
  onResetDemo,
  onComplete,
}: KanaMuttiModalProps) {
  const { activePlayerId, isDemo = false, step, pots, selectedIndex } = state;

  const activePlayer = players.find((p) => p.id === activePlayerId) ?? players[0];
  const selectedContent: MuttiPotContent | null =
    selectedIndex !== null && pots[selectedIndex] ? pots[selectedIndex] : null;

  const prevStepRef = useRef(step);
  useEffect(() => {
    if (step === 'RESULT' && prevStepRef.current !== 'RESULT') {
      if (selectedContent === 'water') sound.playWaterSplash();
      else if (isSweetPot(selectedContent)) sound.playStealChime();
      else sound.playPotBreakEmpty();
    }
    prevStepRef.current = step;
  }, [step, selectedContent]);

  const canPickPot =
    step === 'PICK_POT' &&
    (isDemo ||
      isModerator ||
      (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id));

  const canAdvance =
    isDemo ||
    isModerator ||
    (canPlayerInteract && myPlayerId !== null && myPlayerId === activePlayer.id);

  const emptyCount = pots.filter((p) => p === 'empty').length;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B261D]/70 backdrop-blur-[2px] ${
        tvMode ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kana-mutti-heading"
    >
      <div
        className={`retro-card w-full rounded-3xl my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto ${
          tvMode
            ? 'max-w-6xl p-4 sm:p-6 lg:overflow-hidden lg:flex lg:flex-col lg:justify-between'
            : 'max-w-3xl p-4 sm:p-7'
        }`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b-2 border-[#3B261D]/15">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-2xl bg-[#2D6A9F] border-2 border-[#3B261D] flex items-center justify-center text-[#FFF9EE] ${
                tvMode ? 'w-14 h-14' : 'w-11 h-11'
              }`}
            >
              <Droplets className={tvMode ? 'w-8 h-8' : 'w-6 h-6'} />
            </div>
            <div>
              <p className={`font-semibold text-[#C85A32] font-sinhala ${tvMode ? 'text-sm sm:text-base' : 'text-xs'}`}>
                {isDemo
                  ? 'පෙරහුරුව (Demo) · ලකුණු වෙනස් නොවේ'
                  : 'මුට්ටි 6න් නිල් වතුර මුට්ටිය බිඳින්න'}
              </p>
              <h2
                id="kana-mutti-heading"
                className={`font-extrabold text-[#3B261D] font-sinhala ${
                  tvMode ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
                }`}
              >
                කණා මුට්ටි {isDemo ? '(Demo)' : ''}
              </h2>
            </div>
          </div>

          <div className="text-right">
            <p className={`font-semibold text-[#3B261D]/70 font-sinhala ${tvMode ? 'text-xs sm:text-sm' : 'text-[11px]'}`}>
              නිල් වතුර +2 · කැවුම්/කොකිස්/කිරි ටොපි +1
            </p>
            <p className={`font-display font-bold text-[#2D6A9F] tabular-nums ${tvMode ? 'text-xl sm:text-2xl' : 'text-base'}`}>
              +2 PTS
            </p>
          </div>
        </div>

        {/* Turn Status Banner */}
        <div className={`${tvMode ? 'mt-3' : 'mt-4'} bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex items-center gap-3 min-w-0">
            <CartoonAvatar avatarId={activePlayer.avatarId} size={tvMode ? 48 : 42} className="shrink-0" />
            <div className="min-w-0">
              <p className={`font-extrabold text-[#3B261D] font-sinhala truncate ${tvMode ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'}`}>
                {step === 'PICK_POT'
                  ? canPickPot
                    ? `${activePlayer.name}, කඹයේ එල්ලෙන මුට්ටි 6න් 1ක් තෝරන්න!`
                    : `${activePlayer.name} මුට්ටියක් තෝරන තෙක් රැඳී සිටින්න...`
                  : `${activePlayer.name} අංක ${(selectedIndex ?? 0) + 1} මුට්ටිය බින්දා!`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold font-sinhala text-[#3B261D]/75">
            <span>නිල් වතුර: 1</span>
            <span aria-hidden="true">·</span>
            <span>කැවුම්</span>
            <span aria-hidden="true">·</span>
            <span>කොකිස්</span>
            <span aria-hidden="true">·</span>
            <span>කිරි ටොපි</span>
            <span aria-hidden="true">·</span>
            <span>හිස්: {emptyCount}</span>
          </div>
        </div>

        {/* 6 Hanging Pots on a String */}
        <div className={`relative ${tvMode ? 'mt-3 pt-4' : 'mt-4 pt-5'}`}>
          {/* Horizontal Braided Coir String */}
          <div className="relative mx-2 sm:mx-4 mb-1">
            <svg
              viewBox="0 0 800 22"
              preserveAspectRatio="none"
              className="w-full h-5 block"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="7" fill="#3B261D" />
              <circle cx="792" cy="8" r="7" fill="#3B261D" />
              <path d="M8,8 Q400,22 792,8" stroke="#3B261D" strokeWidth="7" strokeLinecap="round" fill="none" />
              <path
                d="M8,8 Q400,22 792,8"
                stroke="#C68B4B"
                strokeWidth="3.5"
                strokeDasharray="10 6"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3">
            {pots.map((potContent, idx) => {
              const isSelected = selectedIndex === idx;
              const revealed = step === 'RESULT';

              let cardClasses = 'bg-[#FFF9EE] hover:bg-[#E6B33D]/25';
              let badgeLabel: string | null = null;
              let badgeClasses = '';

              if (revealed) {
                if (potContent === 'water') {
                  cardClasses = isSelected
                    ? 'bg-[#2D6A9F] text-[#FFF9EE] ring-4 ring-[#7DD3FC]'
                    : 'bg-[#E0F2FE] text-[#1E3A8A]';
                  badgeLabel = 'නිල් වතුර';
                  badgeClasses = 'bg-[#EFF6FF] text-[#1D4ED8]';
                } else if (isSweetPot(potContent)) {
                  cardClasses = isSelected
                    ? 'bg-[#E6B33D] text-[#3B261D] ring-4 ring-[#C85A32]'
                    : 'bg-[#FEF3C7] text-[#3B261D]';
                  badgeLabel = SWEET_META[potContent].label;
                  badgeClasses = 'bg-[#FFF9EE] text-[#92400E]';
                } else {
                  cardClasses = isSelected
                    ? 'bg-[#D6C7B5] text-[#3B261D]'
                    : 'bg-[#FBF3E4] text-[#3B261D]';
                  badgeLabel = 'හිස්';
                  badgeClasses = 'bg-[#FFF9EE] text-[#3B261D]/75';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!canPickPot}
                  onClick={() => {
                    sound.playClick();
                    onSelectPot(idx);
                  }}
                  aria-label={`මුට්ටිය ${idx + 1}`}
                  className={`retro-btn rounded-2xl px-2 pb-2.5 pt-1 flex flex-col items-center justify-between transition-transform ${
                    revealed
                      ? '!opacity-100 !cursor-default'
                      : canPickPot
                      ? 'cursor-pointer hover:-translate-y-1'
                      : 'cursor-default'
                  } ${cardClasses}`}
                >
                  <div className="w-full flex items-center justify-between px-1">
                    <span className="w-6 h-6 rounded-lg bg-[#3B261D] text-[#FFF9EE] font-display font-bold text-xs flex items-center justify-center tabular-nums">
                      {idx + 1}
                    </span>
                    {isSelected && revealed && (
                      <span className="text-[10px] font-extrabold font-sinhala bg-[#3B261D] text-[#FFF9EE] px-1.5 py-0.5 rounded-md">
                        තේරූ
                      </span>
                    )}
                  </div>

                  <div className={canPickPot ? 'animate-cartoon-sway' : ''}>
                    <PotSvg
                      content={potContent}
                      revealed={revealed}
                      isSelected={isSelected}
                      compact={tvMode}
                    />
                  </div>

                  {revealed && badgeLabel ? (
                    <span
                      className={`mt-1 text-[11px] font-extrabold font-sinhala px-2 py-0.5 rounded-lg border border-[#3B261D] whitespace-nowrap ${badgeClasses}`}
                    >
                      {badgeLabel}
                    </span>
                  ) : (
                    <span className="mt-1 text-[11px] font-bold font-sinhala text-[#3B261D]/65">
                      මුට්ටිය {idx + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Result & Next Turn */}
        {step === 'RESULT' && selectedContent && (
          <div className={`${tvMode ? 'mt-3 space-y-2.5' : 'mt-5 space-y-3'}`}>
            {selectedContent === 'water' && (
              <div className="bg-[#2D6A9F]/20 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Droplets className="w-8 h-8 text-[#1D4ED8] shrink-0" />
                  <div>
                    <p className="text-lg sm:text-xl font-extrabold text-[#3B261D] font-sinhala">
                      සුපිරි! නිල් වතුර මුට්ටිය හරියටම ඇල්ලුවා!
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D]/85 font-sinhala">
                      {activePlayer.name} හට +2 ලකුණු හිමිවිය! සියලුම තිර නිල් වතුරෙන් තෙමී ගියා!
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-base sm:text-lg bg-[#2D6A9F] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  {activePlayer.name} +2
                </span>
              </div>
            )}

            {isSweetPot(selectedContent) && (
              <div className="bg-[#E6B33D]/30 border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Gift className="w-8 h-8 text-[#C85A32] shrink-0" />
                  <div>
                    <p className="text-lg sm:text-xl font-extrabold text-[#3B261D] font-sinhala">
                      {SWEET_META[selectedContent].headline}
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D]/85 font-sinhala">
                      {activePlayer.name} හැර අනෙක් සියලුම ක්‍රීඩකයන්ට +1 ලකුණ බැගින් හිමිවිය!
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-base sm:text-lg bg-[#6B8E4E] text-[#FFF9EE] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  OTHERS +1
                </span>
              </div>
            )}

            {selectedContent === 'empty' && (
              <div className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-8 h-8 text-[#C85A32] shrink-0" />
                  <div>
                    <p className="text-lg sm:text-xl font-extrabold text-[#3B261D] font-sinhala">
                      අපොයි! මේක හිස් මුට්ටියක්!
                    </p>
                    <p className="text-sm font-semibold text-[#3B261D]/80 font-sinhala">
                      නිල් වතුරත් නැහැ, කැවුම් කොකිස් කිරි ටොපිත් නැහැ — කාටවත් ලකුණු නැත!
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-base sm:text-lg bg-[#FFF9EE] text-[#3B261D] px-3.5 py-1.5 rounded-xl border-2 border-[#3B261D] tabular-nums">
                  0 PTS
                </span>
              </div>
            )}

            {canAdvance ? (
              <div className={`flex flex-col sm:flex-row gap-3`}>
                {isDemo && onResetDemo && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onResetDemo();
                    }}
                    className="retro-btn flex-1 bg-[#2D6A9F] hover:bg-[#245682] text-[#FFF9EE] rounded-2xl px-6 py-3.5 font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span className="font-sinhala">නැවත උත්සාහ කරන්න</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onComplete();
                  }}
                  className="retro-btn flex-1 bg-[#3B261D] hover:bg-[#4e3429] text-[#FFF9EE] rounded-2xl px-6 py-3.5 font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="font-sinhala">
                    {isDemo ? 'පෙරහුරුව අවසන් කරන්න' : 'ඊළඟ වාරයට යන්න'}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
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
