import { useEffect } from 'react';
import { Play, Sparkles } from 'lucide-react';
import type { Player } from '../data/gameData';
import { CartoonAvatar } from './CartoonAvatars';
import { sound } from '../utils/sound';

interface RoundAnnouncementModalProps {
  roundNumber: number;
  nextPlayer: Player | undefined;
  tvMode?: boolean;
  canDismiss: boolean;
  onDismiss: () => void;
}

const SINHALA_ROUND_NAMES: Record<number, string> = {
  1: 'පළවෙනි වටය',
  2: 'දෙවෙනි වටය',
  3: 'තුන්වෙනි වටය',
  4: 'හතරවෙනි වටය',
  5: 'පස්වෙනි වටය',
  6: 'හයවෙනි වටය',
  7: 'හත්වෙනි වටය',
  8: 'අටවෙනි වටය',
  9: 'නවවෙනි වටය',
  10: 'දහවෙනි වටය',
};

const ROUND_TAGLINES: string[] = [
  'දැන් තමයි නියම ගේම පටන් ගන්නේ!',
  'කවුද මේ වටේ ඉස්සරහට එන්නේ?',
  'තවත් උණුසුම් වටයක් අරඹමු!',
  'සුපිරි සටන තවමත් ඉදිරියට!',
];

export function getSinhalaRoundLabel(roundNumber: number): string {
  return SINHALA_ROUND_NAMES[roundNumber] ?? `${roundNumber} වන වටය`;
}

export function RoundAnnouncementModal({
  roundNumber,
  nextPlayer,
  tvMode = false,
  canDismiss,
  onDismiss,
}: RoundAnnouncementModalProps) {
  useEffect(() => {
    if (roundNumber > 1) {
      sound.playFanfare();
    }
  }, [roundNumber]);

  const roundTitle = getSinhalaRoundLabel(roundNumber);
  const subtitle =
    roundNumber === 1
      ? 'මරාගන්න එපා හොඳේ!'
      : ROUND_TAGLINES[(roundNumber - 2) % ROUND_TAGLINES.length];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B261D]/75 backdrop-blur-[2px] ${
        tvMode ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-announcement-heading"
    >
      <div
        className={`retro-card w-full rounded-3xl my-auto text-center max-h-[calc(100dvh-1.5rem)] overflow-y-auto ${
          tvMode
            ? 'max-w-3xl p-5 sm:p-8 lg:overflow-hidden lg:flex lg:flex-col lg:justify-between lg:gap-5 space-y-4 lg:space-y-0'
            : 'max-w-lg p-5 sm:p-8 space-y-5'
        }`}
      >
        {/* Round Badge */}
        <div className="flex justify-center">
          <span
            className={`inline-flex items-center gap-2 bg-[#E6B33D] text-[#3B261D] border-2 border-[#3B261D] shadow-[0_3px_0_#3B261D] rounded-2xl font-display font-bold tracking-wider ${
              tvMode ? 'px-5 py-2 text-lg sm:text-xl' : 'px-4 py-1.5 text-sm'
            }`}
          >
            <Sparkles className={tvMode ? 'w-5 h-5 text-[#C85A32]' : 'w-4 h-4 text-[#C85A32]'} />
            <span>ROUND {roundNumber}</span>
          </span>
        </div>

        {/* Cycle Completion Note for Round 2+ */}
        {roundNumber > 1 && (
          <p
            className={`font-bold text-[#2E6F6D] font-sinhala ${
              tvMode ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
            }`}
          >
            සියලු දෙනාම වටයක් කැරකැව්වා! දැන් ඊළඟ වටයයි
          </p>
        )}

        {/* Main Sinhala Round Title & Fun Subtitle */}
        <div className="bg-[#FBF3E4] border-[3px] border-[#3B261D] rounded-3xl px-5 py-6 shadow-[0_4px_0_#3B261D] space-y-2.5">
          <h2
            id="round-announcement-heading"
            className={`font-extrabold text-[#C85A32] font-sinhala leading-tight ${
              tvMode ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-5xl'
            }`}
          >
            {roundTitle}
          </h2>
          <p
            className={`font-extrabold text-[#3B261D] font-sinhala ${
              tvMode ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {subtitle}
          </p>
        </div>

        {/* First/Next Spinner Highlight */}
        {nextPlayer && (
          <div className="flex items-center justify-center gap-3 bg-[#FFF9EE] border-2 border-[#3B261D] rounded-2xl px-4 py-3 mx-auto">
            <CartoonAvatar avatarId={nextPlayer.avatarId} size={tvMode ? 54 : 44} />
            <div className="text-left">
              <p
                className={`font-bold text-[#3B261D]/70 font-sinhala ${
                  tvMode ? 'text-xs sm:text-sm' : 'text-[11px]'
                }`}
              >
                මෙම වටය අරඹන්නේ
              </p>
              <p
                className={`font-extrabold text-[#3B261D] truncate max-w-[200px] ${
                  tvMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                }`}
              >
                {nextPlayer.name}
              </p>
            </div>
          </div>
        )}

        {/* Action Button or Spectator Notice */}
        {canDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className={`retro-btn w-full bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] rounded-2xl font-extrabold flex items-center justify-center gap-2.5 cursor-pointer ${
              tvMode ? 'py-4 text-xl sm:text-2xl' : 'py-3.5 text-lg sm:text-xl'
            }`}
          >
            <Play className="w-5 h-5 fill-current" />
            <span className="font-sinhala">වටය අරඹමු!</span>
          </button>
        ) : (
          <p className="text-sm font-bold text-[#3B261D]/75 font-sinhala">
            පාලක හෝ {nextPlayer?.name ?? 'ක්‍රීඩකයා'} වටය අරඹන තෙක් රැඳී සිටින්න...
          </p>
        )}
      </div>
    </div>
  );
}
