import { useEffect, useState } from 'react';

interface BlueWaterSplashOverlayProps {
  active: boolean;
}

const SPLASH_DROPLETS = [
  { left: '6%', top: '8%', size: 54, delay: '0ms', rotate: '-18deg' },
  { left: '16%', top: '24%', size: 38, delay: '60ms', rotate: '22deg' },
  { left: '28%', top: '10%', size: 64, delay: '30ms', rotate: '12deg' },
  { left: '42%', top: '16%', size: 46, delay: '90ms', rotate: '-14deg' },
  { left: '56%', top: '7%', size: 58, delay: '40ms', rotate: '18deg' },
  { left: '72%', top: '19%', size: 48, delay: '75ms', rotate: '-25deg' },
  { left: '84%', top: '11%', size: 62, delay: '20ms', rotate: '15deg' },
  { left: '92%', top: '32%', size: 42, delay: '110ms', rotate: '-12deg' },
  { left: '9%', top: '54%', size: 52, delay: '120ms', rotate: '24deg' },
  { left: '22%', top: '74%', size: 44, delay: '150ms', rotate: '-20deg' },
  { left: '48%', top: '82%', size: 56, delay: '100ms', rotate: '10deg' },
  { left: '77%', top: '68%', size: 50, delay: '130ms', rotate: '-16deg' },
  { left: '89%', top: '79%', size: 46, delay: '85ms', rotate: '20deg' },
  { left: '12%', top: '86%', size: 36, delay: '140ms', rotate: '-8deg' },
];

export function BlueWaterSplashOverlay({ active }: BlueWaterSplashOverlayProps) {
  const [rendered, setRendered] = useState(active);
  const [wet, setWet] = useState(active);

  useEffect(() => {
    if (active) {
      setRendered(true);
      const raf = window.requestAnimationFrame(() => setWet(true));
      return () => window.cancelAnimationFrame(raf);
    }

    // Begin drying out after the turn ends
    setWet(false);
    const timeout = window.setTimeout(() => {
      setRendered(false);
    }, 1500);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setWet(false);
        setRendered(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active]);

  if (!rendered) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[70] pointer-events-none overflow-hidden transition-opacity duration-[1450ms] ease-out ${
        wet ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Translucent Blue Water Screen Tint */}
      <div
        className={`absolute inset-0 transition-transform duration-[1450ms] ease-out ${
          wet ? 'scale-100' : 'scale-105'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.24) 0%, rgba(14, 116, 204, 0.36) 62%, rgba(12, 74, 150, 0.48) 100%)',
        }}
      />

      {/* Top Running Water Wave Drips */}
      <svg
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        className={`absolute top-0 left-0 w-full h-24 sm:h-36 transition-transform duration-[1400ms] ease-out origin-top ${
          wet ? 'translate-y-0 scale-y-100' : '-translate-y-10 scale-y-75'
        }`}
      >
        <path
          d="M0,0 L1200,0 L1200,66 Q1165,125 1135,72 Q1100,15 1065,98 Q1035,165 1008,82 Q975,20 935,108 Q905,172 878,86 Q835,18 790,115 Q760,178 730,78 Q685,12 640,96 Q610,158 580,74 Q535,14 485,112 Q450,176 420,82 Q370,18 320,104 Q290,162 260,72 Q210,16 165,118 Q132,175 102,78 Q55,14 0,88 Z"
          fill="rgba(37, 137, 232, 0.56)"
        />
        <path
          d="M0,0 L1200,0 L1200,40 Q1145,88 1090,46 Q1025,110 960,48 Q885,118 810,50 Q735,96 660,42 Q585,105 510,46 Q435,95 360,44 Q285,108 210,48 Q135,92 60,40 Q25,65 0,48 Z"
          fill="rgba(125, 211, 252, 0.45)"
        />
      </svg>

      {/* Bottom Edge Splash Puddle */}
      <svg
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className={`absolute bottom-0 left-0 w-full h-16 sm:h-24 transition-transform duration-[1400ms] ease-out origin-bottom ${
          wet ? 'translate-y-0 scale-y-100' : 'translate-y-8 scale-y-50'
        }`}
      >
        <path
          d="M0,120 L1200,120 L1200,58 Q1110,10 1015,62 Q920,18 825,66 Q730,12 630,58 Q535,14 440,62 Q345,10 250,58 Q155,16 65,64 Q25,85 0,72 Z"
          fill="rgba(29, 120, 216, 0.44)"
        />
      </svg>

      {/* Scattered Water Droplets & Splash Splatters */}
      {SPLASH_DROPLETS.map((drop, i) => (
        <svg
          key={i}
          viewBox="0 0 64 64"
          width={drop.size}
          height={drop.size}
          style={{
            left: drop.left,
            top: drop.top,
            transitionDelay: wet ? drop.delay : '0ms',
            transform: `${wet ? 'scale(1)' : 'scale(0.65) translateY(14px)'} rotate(${drop.rotate})`,
          }}
          className="absolute transition-all duration-[1200ms] ease-out"
        >
          <path
            d="M32 6 C38 20 50 30 50 42 C50 52 42 58 32 58 C22 58 14 52 14 42 C14 30 26 20 32 6 Z"
            fill="rgba(56, 189, 248, 0.58)"
            stroke="rgba(224, 242, 254, 0.85)"
            strokeWidth="2.5"
          />
          <ellipse cx="26" cy="39" rx="3.5" ry="7" fill="rgba(255, 255, 255, 0.65)" />
        </svg>
      ))}

      {/* Subtle Corner Splash Burst Rings */}
      <div
        className={`absolute -top-16 -left-16 w-64 h-64 rounded-full border-[12px] border-[#7DD3FC]/40 transition-transform duration-700 ease-out ${
          wet ? 'scale-100' : 'scale-125'
        }`}
      />
      <div
        className={`absolute -bottom-16 -right-16 w-72 h-72 rounded-full border-[14px] border-[#38BDF8]/40 transition-transform duration-700 ease-out ${
          wet ? 'scale-100' : 'scale-125'
        }`}
      />
    </div>
  );
}
