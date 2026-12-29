import { X, HelpCircle, Sparkles, Swords, Dices, GripHorizontal, Droplets, Tv, Hand, Play } from 'lucide-react';
import { sound } from '../utils/sound';

interface QuickInfoModalProps {
  isOpen: boolean;
  tvMode?: boolean;
  onClose: () => void;
  onDemoDuel?: () => void;
  onDemoMutti?: () => void;
}

export function QuickInfoModal({ isOpen, tvMode = false, onClose, onDemoDuel, onDemoMutti }: QuickInfoModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B261D]/75 backdrop-blur-[2px] ${
        tvMode ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-info-heading"
    >
      <div
        className={`retro-card w-full rounded-3xl my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto ${
          tvMode
            ? 'max-w-6xl p-4 sm:p-6 lg:overflow-hidden lg:flex lg:flex-col lg:justify-between'
            : 'max-w-3xl p-4 sm:p-7'
        }`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#3B261D]/15">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-2xl bg-[#E6B33D] border-2 border-[#3B261D] flex items-center justify-center text-[#3B261D] ${
                tvMode ? 'w-14 h-14' : 'w-11 h-11'
              }`}
            >
              <HelpCircle className={tvMode ? 'w-8 h-8' : 'w-6 h-6'} />
            </div>
            <div>
              <p
                className={`font-semibold text-[#C85A32] font-sinhala ${
                  tvMode ? 'text-sm sm:text-base' : 'text-xs'
                }`}
              >
                තත්පර 10න් ඉගෙනගන්න
              </p>
              <h2
                id="quick-info-heading"
                className={`font-extrabold text-[#3B261D] font-sinhala ${
                  tvMode ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
                }`}
              >
                ක්‍රීඩා කරන හැටි (Quick Info)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            aria-label="වසන්න"
            className="retro-btn bg-[#FFF9EE] hover:bg-[#C85A32]/15 text-[#3B261D] w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 3 Easy Steps */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3 flex items-center gap-3">
            <span className="w-8 h-8 shrink-0 rounded-xl bg-[#C85A32] text-[#FFF9EE] font-display font-bold text-base flex items-center justify-center border-2 border-[#3B261D]">
              1
            </span>
            <p className={`font-bold text-[#3B261D] font-sinhala ${tvMode ? 'text-base sm:text-lg' : 'text-sm'}`}>
              ඔබේ වාරයේදී <span className="font-display text-[#C85A32]">SPIN</span> කරකවන්න
            </p>
          </div>

          <div className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3 flex items-center gap-3">
            <span className="w-8 h-8 shrink-0 rounded-xl bg-[#3E8E8C] text-[#FFF9EE] font-display font-bold text-base flex items-center justify-center border-2 border-[#3B261D]">
              2
            </span>
            <p className={`font-bold text-[#3B261D] font-sinhala ${tvMode ? 'text-base sm:text-lg' : 'text-sm'}`}>
              වැටෙන කොටසේ අභියෝගය කරන්න
            </p>
          </div>

          <div className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3 flex items-center gap-3">
            <span className="w-8 h-8 shrink-0 rounded-xl bg-[#6B8E4E] text-[#FFF9EE] font-display font-bold text-base flex items-center justify-center border-2 border-[#3B261D]">
              3
            </span>
            <p className={`font-bold text-[#3B261D] font-sinhala ${tvMode ? 'text-base sm:text-lg' : 'text-sm'}`}>
              වැඩිම ලකුණු ගත් කෙනා දිනයි!
            </p>
          </div>
        </div>

        {/* 5 Wheel Modes Grid */}
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {/* Trivia */}
          <div className="bg-[#FFF9EE] border-2 border-[#3B261D] rounded-2xl p-3.5 space-y-1.5 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#C85A32] text-[#FFF9EE] border-2 border-[#3B261D] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </span>
                <h3 className={`font-extrabold text-[#3B261D] font-sinhala ${tvMode ? 'text-xl' : 'text-base sm:text-lg'}`}>
                  ප්‍රශ්න! ප්‍රශ්න! ප්‍රශ්න! (60s)
                </h3>
              </div>
              <span className="font-display font-bold text-xs px-2.5 py-1 rounded-lg bg-[#6B8E4E] text-[#FFF9EE] border-2 border-[#3B261D] whitespace-nowrap">
                +1 / -1
              </span>
            </div>
            <p className={`font-sinhala text-[#3B261D]/85 leading-snug ${tvMode ? 'text-base' : 'text-xs sm:text-sm'}`}>
              සියලුම කාණ්ඩ 10න් ප්‍රශ්නයක් ලැබේ! හරි උත්තරයට <strong>+1</strong>. වැරදි හෝ කාලය ඉවර නම් <strong>-1</strong>. නොදන්නවා නම්{' '}
              <span className="inline-flex items-center gap-1 font-bold text-[#3B261D] bg-[#E6B33D]/50 px-1.5 py-0.5 rounded-md">
                <Hand className="w-3.5 h-3.5" /> දන්නේ නෑ බං
              </span>{' '}
              ඔබා දඩ නැතුව වෙන කෙනෙක්ට පාස් කරන්න!
            </p>
          </div>

          {/* Varen Valiyata */}
          <div className="bg-[#FFF9EE] border-2 border-[#3B261D] rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#E07A5F] text-[#3B261D] border-2 border-[#3B261D] flex items-center justify-center shrink-0">
                  <Swords className="w-5 h-5" />
                </span>
                <h3 className={`font-extrabold text-[#3B261D] font-sinhala ${tvMode ? 'text-xl' : 'text-base sm:text-lg'}`}>
                  වරෙන් වලියට
                </h3>
              </div>
              <span className="font-display font-bold text-xs px-2.5 py-1 rounded-lg bg-[#3E8E8C] text-[#FFF9EE] border-2 border-[#3B261D] whitespace-nowrap">
                +2 PTS
              </span>
            </div>
            <p className={`font-sinhala text-[#3B261D]/85 leading-snug ${tvMode ? 'text-base' : 'text-xs sm:text-sm'}`}>
              මාතෘකාවක් ලැබේ → ප්‍රතිවාදියෙක් තෝරන්න → එම මාතෘකාවෙන් කිව හැකි උදාහරණ ගණනට දෙදෙනා ලංසු තබන්න. ප්‍රතිවාදියාට එම ගණන කීමට නොහැකි යැයි සිතුණොත්{' '}
              <strong>“හරි එහෙනම් කියහන් බලන්න!”</strong> කියන්න — එවිට තත්පර 60න් කිව යුතුයි! දිනන කෙනාට <strong>+2</strong>!
            </p>
            {onDemoDuel && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onDemoDuel();
                }}
                className="retro-btn mt-1 bg-[#E07A5F] hover:bg-[#d66c50] text-[#3B261D] px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span className="font-sinhala">වරෙන් වලියට Demo බලන්න</span>
              </button>
            )}
          </div>

          {/* Wadi Adu */}
          <div className="bg-[#FFF9EE] border-2 border-[#3B261D] rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#8C4256] text-[#FFF9EE] border-2 border-[#3B261D] flex items-center justify-center shrink-0">
                  <Dices className="w-5 h-5" />
                </span>
                <h3 className={`font-extrabold text-[#3B261D] font-sinhala ${tvMode ? 'text-xl' : 'text-base sm:text-lg'}`}>
                  වැඩි අඩු
                </h3>
              </div>
              <span className="font-display font-bold text-xs px-2.5 py-1 rounded-lg bg-[#3E8E8C] text-[#FFF9EE] border-2 border-[#3B261D] whitespace-nowrap">
                +2 PTS
              </span>
            </div>
            <p className={`font-sinhala text-[#3B261D]/85 leading-snug ${tvMode ? 'text-base' : 'text-xs sm:text-sm'}`}>
              ප්‍රතිවාදියෙක් තෝරා <strong>වැඩි</strong> හෝ <strong>අඩු</strong> තෝරා දාදු කැට 2 බැගින් දමන්න. දිනන කෙනාට <strong>+2</strong>!
            </p>
          </div>

          {/* Iri Allanna */}
          <div className="bg-[#FFF9EE] border-2 border-[#3B261D] rounded-2xl p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#2E6F6D] text-[#FFF9EE] border-2 border-[#3B261D] flex items-center justify-center shrink-0">
                  <GripHorizontal className="w-5 h-5" />
                </span>
                <h3 className={`font-extrabold text-[#3B261D] font-sinhala ${tvMode ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'}`}>
                  ඉරි අල්ලන්න
                </h3>
              </div>
              <span className="font-display font-bold text-xs px-2.5 py-1 rounded-lg bg-[#6B8E4E] text-[#FFF9EE] border-2 border-[#3B261D] whitespace-nowrap">
                +1 PT
              </span>
            </div>
            <p className={`font-sinhala text-[#3B261D]/85 leading-snug ${tvMode ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'}`}>
              ප්‍රතිවාදියෙක් තෝරා ඉරි 5න් 1ක් ලකුණු කරන්න. ප්‍රතිවාදියා එය හරියටම අනුමාන කළොත්{' '}
              <strong>දෙදෙනාටම +1</strong>, නැත්නම් ලකුණු කළ කෙනාට <strong>+1</strong> (ලකුණු අඩු නොවේ)!
            </p>
          </div>

          {/* Kana Mutti */}
          <div className="bg-[#FFF9EE] border-2 border-[#3B261D] rounded-2xl p-3.5 space-y-1.5 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#2D6A9F] text-[#FFF9EE] border-2 border-[#3B261D] flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5" />
                </span>
                <h3 className={`font-extrabold text-[#3B261D] font-sinhala ${tvMode ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'}`}>
                  කණා මුට්ටි
                </h3>
              </div>
              <span className="font-display font-bold text-xs px-2.5 py-1 rounded-lg bg-[#2D6A9F] text-[#FFF9EE] border-2 border-[#3B261D] whitespace-nowrap">
                +2 PTS
              </span>
            </div>
            <p className={`font-sinhala text-[#3B261D]/85 leading-snug ${tvMode ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'}`}>
              කඹයේ එල්ලෙන මුට්ටි 6න් <strong>නිල් වතුර</strong> මුට්ටිය තෝරාගත්තොත් ඔබට <strong>+2</strong> (සහ සියලු තිර නිල් වතුරෙන් තෙමේ!).{' '}
              <strong>කැවුම්, කොකිස් හෝ කිරි ටොපි</strong> මුට්ටියක් නම් ඔබ හැර අනෙක් සැමට <strong>+1</strong> බැගින් හිමිවේ!
            </p>
            {onDemoMutti && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onDemoMutti();
                }}
                className="retro-btn mt-1 bg-[#2D6A9F] hover:bg-[#245682] text-[#FFF9EE] px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span className="font-sinhala">කණා මුට්ටි Demo බලන්න</span>
              </button>
            )}
          </div>
        </div>

        {/* TV View Tip */}
        <div className={`bg-[#3E8E8C]/15 border-2 border-[#3B261D] rounded-2xl px-4 flex items-center gap-3 ${tvMode ? 'mt-2.5 py-2' : 'mt-4 py-3'}`}>
          <Tv className="w-5 h-5 text-[#2E6F6D] shrink-0" />
          <p className={`font-semibold text-[#3B261D] font-sinhala ${tvMode ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'}`}>
            ඉඟිය: <strong>TV View (ටීවී පෙනුම)</strong> බොත්තම ඔබා ටීවී හෝ ප්‍රොජෙක්ටරයක ලොකු අකුරින් සියලු දෙනාටම පැහැදිලිව ක්‍රීඩා කරන්න!
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className={`retro-btn w-full bg-[#3B261D] hover:bg-[#4e3429] text-[#FFF9EE] rounded-2xl font-bold flex items-center justify-center gap-2 cursor-pointer ${
            tvMode ? 'mt-3 py-2.5 text-lg' : 'mt-5 py-3.5 text-lg'
          }`}
        >
          <span className="font-sinhala">හරි, ක්‍රීඩා කරමු!</span>
        </button>
      </div>
    </div>
  );
}
