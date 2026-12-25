import { useState } from 'react';

export type AvatarId =
  | '01-sunil'
  | '02-ruwani'
  | '03-kasun'
  | '04-nilmini'
  | '05-saman'
  | '06-chathurika'
  | '07-kapila'
  | '08-priya'
  | '09-amila'
  | '10-malkanthi';

export interface AvatarOption {
  id: AvatarId;
  label: string;
  imageSrc: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: '01-sunil', label: 'සුනිල්', imageSrc: '/assets/characters/01_sunil.png' },
  { id: '02-ruwani', label: 'රුවනි', imageSrc: '/assets/characters/02_ruwani.png' },
  { id: '03-kasun', label: 'කසුන්', imageSrc: '/assets/characters/03_kasun.png' },
  { id: '04-nilmini', label: 'නිල්මිණි', imageSrc: '/assets/characters/04_nilmini.png' },
  { id: '05-saman', label: 'සමන්', imageSrc: '/assets/characters/05_saman.png' },
  { id: '06-chathurika', label: 'චතුරිකා', imageSrc: '/assets/characters/06_chathurika.png' },
  { id: '07-kapila', label: 'කපිල', imageSrc: '/assets/characters/07_kapila.png' },
  { id: '08-priya', label: 'ප්‍රියා', imageSrc: '/assets/characters/08_priya.png' },
  { id: '09-amila', label: 'අමිල', imageSrc: '/assets/characters/09_amila.png' },
  { id: '10-malkanthi', label: 'මල්කාන්ති', imageSrc: '/assets/characters/10_malkanthi.png' },
];

interface CartoonAvatarProps {
  avatarId: AvatarId;
  size?: number;
  className?: string;
}

export function CartoonAvatar({ avatarId, size = 64, className = '' }: CartoonAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const option = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];

  if (imgFailed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-full border-[3px] border-[#3B261D] bg-[#E6B33D] flex items-center justify-center font-sinhala font-bold text-[#3B261D] text-sm shrink-0 ${className}`}
      >
        {option.label.slice(0, 2)}
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-full overflow-hidden border-[3px] border-[#3B261D] bg-[#FAF0DC] shadow-[0_2px_0_#3B261D] shrink-0 ${className}`}
    >
      <img
        src={option.imageSrc}
        alt={option.label}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover object-top scale-[1.08]"
      />
    </div>
  );
}

export function VerandaBackdrop() {
  const [bgFailed, setBgFailed] = useState(false);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Full-bleed Sri Lankan Veranda Cartoon Backdrop on ALL Pages */}
      {!bgFailed && (
        <img
          src="/assets/veranda_scene.png"
          alt="Sri Lankan tropical veranda cartoon scenery"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
        />
      )}

      {/* Soft cream atmospheric veil so cards & typography pop cleanly */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FBF3E4]/35 via-[#FBF3E4]/25 to-[#FBF3E4]/45" />

      {/* Top Roof Eaves Scallop */}
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-14 opacity-95 relative z-10"
      >
        <defs>
          <pattern id="roof-tiles" width="60" height="72" patternUnits="userSpaceOnUse">
            <path d="M0 0 H60 V42 Q30 70 0 42 Z" fill="#C85A32" stroke="#3B261D" strokeWidth="3" />
            <path d="M12 0 V40" stroke="#3B261D" strokeWidth="2" opacity="0.25" />
            <path d="M30 0 V46" stroke="#3B261D" strokeWidth="2" opacity="0.25" />
            <path d="M48 0 V40" stroke="#3B261D" strokeWidth="2" opacity="0.25" />
          </pattern>
        </defs>
        <rect width="1440" height="72" fill="url(#roof-tiles)" />
      </svg>

      {/* Top-Right Floating Kite */}
      <svg
        viewBox="0 0 210 170"
        className="absolute top-12 sm:top-16 right-2 sm:right-8 w-28 sm:w-40 opacity-85 animate-cartoon-float"
      >
        <path d="M18 42 Q28 30 38 40 Q48 30 58 42" fill="none" stroke="#3B261D" strokeWidth="3" strokeLinecap="round" />
        <path d="M48 22 Q55 14 62 20 Q69 14 76 22" fill="none" stroke="#3B261D" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M138 24 L174 58 L138 100 L102 58 Z" fill="#E07A5F" stroke="#3B261D" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M138 24 L174 58 L138 58 Z" fill="#E6B33D" stroke="#3B261D" strokeWidth="2.5" />
        <path d="M138 58 L102 58 L138 100 Z" fill="#3E8E8C" stroke="#3B261D" strokeWidth="2.5" />
        <line x1="138" y1="24" x2="138" y2="100" stroke="#3B261D" strokeWidth="2.5" />
        <line x1="102" y1="58" x2="174" y2="58" stroke="#3B261D" strokeWidth="2.5" />
        <path d="M138 100 Q124 122 142 138 Q154 150 132 164" fill="none" stroke="#3B261D" strokeWidth="3" strokeLinecap="round" />
        <polygon points="124,116 138,120 128,128" fill="#E6B33D" stroke="#3B261D" strokeWidth="2" />
        <polygon points="148,134 134,138 146,146" fill="#C85A32" stroke="#3B261D" strokeWidth="2" />
      </svg>

      {/* Bottom-Left Character Corner Peek (Kapila) */}
      <div className="hidden xl:block fixed bottom-3 left-4 -rotate-6 opacity-95 animate-cartoon-float">
        <div className="w-24 h-28 rounded-2xl overflow-hidden border-[3px] border-[#3B261D] bg-[#FAF0DC] shadow-[0_4px_0_#3B261D]">
          <img
            src="/assets/characters/07_kapila.png"
            alt="කපිල"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top scale-105"
          />
        </div>
      </div>

      {/* Bottom-Right Character Corner Peek (Malkanthi) */}
      <div
        className="hidden xl:block fixed bottom-3 right-4 rotate-6 opacity-95 animate-cartoon-float"
        style={{ animationDelay: '1.2s' }}
      >
        <div className="w-24 h-28 rounded-2xl overflow-hidden border-[3px] border-[#3B261D] bg-[#FAF0DC] shadow-[0_4px_0_#3B261D]">
          <img
            src="/assets/characters/10_malkanthi.png"
            alt="මල්කාන්ති"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top scale-105"
          />
        </div>
      </div>
    </div>
  );
}
