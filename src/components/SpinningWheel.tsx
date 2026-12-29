import { useEffect, useRef, useState } from 'react';
import { WHEEL_SLICES, type WheelSlice } from '../data/gameData';
import type { SpinState } from '../lib/roomSync';
import { sound } from '../utils/sound';

interface SpinningWheelProps {
  isSpinning: boolean;
  disabled?: boolean;
  canSpin?: boolean;
  tvMode?: boolean;
  remoteSpin?: SpinState | null;
  onSpinStart: () => void;
  onSpinEnd: (slice: WheelSlice) => void;
}

function drawSliceCartoon(
  ctx: CanvasRenderingContext2D,
  sliceId: WheelSlice['id'],
  r: number
) {
  // Subtle comic drop shadow + soft cream aura medallion for contrast
  ctx.beginPath();
  ctx.arc(1.5, 2, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(59, 38, 29, 0.28)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF9EE';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#3B261D';
  ctx.stroke();

  const s = r / 22;
  ctx.save();
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (sliceId) {
    case 'ප්‍රශ්න! ප්‍රශ්න! ප්‍රශ්න!': {
      // Comic Burst Star + Bold Question Mark
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2;

      // 8-point comic burst badge
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8;
        const rad = i % 2 === 0 ? 15.5 : 10.5;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bold comic "?" mark
      ctx.font = '900 20px "Fredoka", "Noto Sans Sinhala", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = '#3B261D';
      ctx.strokeText('?', 0, 1.5);
      ctx.fillStyle = '#C85A32';
      ctx.fillText('?', 0, 1.5);
      break;
    }

    case 'වරෙන් වලියට': {
      // Roaring Comic Duel Flame
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.2;

      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.bezierCurveTo(6, -10, 14, -4, 12, 6);
      ctx.bezierCurveTo(10, 13, 4, 15, 0, 15);
      ctx.bezierCurveTo(-5, 15, -11, 12, -12, 5);
      ctx.bezierCurveTo(-13, -3, -6, -8, -4, -12);
      ctx.bezierCurveTo(-3, -7, -1, -11, 0, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.bezierCurveTo(4, -1, 7, 3, 6, 8);
      ctx.bezierCurveTo(5, 12, 2, 13, 0, 13);
      ctx.bezierCurveTo(-3, 13, -6, 11, -6, 7);
      ctx.bezierCurveTo(-6, 3, -3, -1, 0, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'වැඩි අඩු': {
      // Pair of Tilted Comic Dice
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2;

      ctx.save();
      ctx.translate(-5.5, -3.5);
      ctx.rotate(-0.22);
      ctx.fillStyle = '#FFF9EE';
      ctx.beginPath();
      ctx.roundRect(-8, -8, 16, 16, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(6, 5);
      ctx.rotate(0.2);
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.roundRect(-8, -8, 16, 16, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3B261D';
      ctx.beginPath();
      ctx.arc(-3.5, -3.5, 1.9, 0, Math.PI * 2);
      ctx.arc(3.5, 3.5, 1.9, 0, Math.PI * 2);
      ctx.arc(-3.5, 3.5, 1.9, 0, Math.PI * 2);
      ctx.arc(3.5, -3.5, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'ඉරි අල්ලන්න': {
      // 5 Horizontal Lines with 1 Secretly Marked Line
      const ys = [-11, -5.5, 0, 5.5, 11];
      ys.forEach((y, idx) => {
        const isMarked = idx === 2;
        ctx.strokeStyle = isMarked ? '#C85A32' : '#3B261D';
        ctx.lineWidth = isMarked ? 3.2 : 2.3;
        ctx.beginPath();
        ctx.moveTo(-12, y);
        ctx.lineTo(12, y);
        ctx.stroke();

        if (isMarked) {
          ctx.fillStyle = '#E6B33D';
          ctx.strokeStyle = '#3B261D';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });
      break;
    }

    case 'කණා මුට්ටි':
    default: {
      // Hanging Clay Pot (Kanaa Mutti) on a string with blue water droplet
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.1;

      // Top rope
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, -9);
      ctx.stroke();

      // Clay pot rim
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.ellipse(0, -8, 6.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Round terracotta pot body
      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.arc(0, 3, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Blue water drop splash on pot
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.quadraticCurveTo(5, 3, 4.5, 6.5);
      ctx.arc(0, 6.5, 4.5, 0, Math.PI);
      ctx.quadraticCurveTo(-5, 3, 0, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function SpinningWheel({
  isSpinning,
  disabled = false,
  canSpin = true,
  tvMode = false,
  remoteSpin = null,
  onSpinStart,
  onSpinEnd,
}: SpinningWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef<number>(0);
  const flapperAngleRef = useRef<number>(0);
  const animFrameRef = useRef<number>(0);
  const lastSpinIdRef = useRef<string | null>(null);
  const latestRemoteSpinRef = useRef<SpinState | null>(remoteSpin);
  latestRemoteSpinRef.current = remoteSpin;
  const isSpinningRef = useRef<boolean>(isSpinning);
  isSpinningRef.current = isSpinning;
  const onSpinEndRef = useRef(onSpinEnd);
  onSpinEndRef.current = onSpinEnd;
  const [flapperTilt, setFlapperTilt] = useState(0);

  const sliceCount = WHEEL_SLICES.length;
  const sliceAngle = (Math.PI * 2) / sliceCount;

  const drawWheel = (rot: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const cssSize = canvas.clientWidth || 440;
    const targetSize = Math.round(cssSize * dpr);
    if (canvas.width !== targetSize || canvas.height !== targetSize) {
      canvas.width = targetSize;
      canvas.height = targetSize;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const cx = cssSize / 2;
    const cy = cssSize / 2;
    const outerRadius = cssSize / 2 - 12;
    const wheelRadius = outerRadius - 17;

    ctx.clearRect(0, 0, cssSize, cssSize);

    // Drop shadow under rim
    ctx.beginPath();
    ctx.arc(cx, cy + 6, outerRadius + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 38, 29, 0.3)';
    ctx.fill();

    // Outer wooden rim
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#B86E3E';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#3B261D';
    ctx.stroke();

    // Subtle wood-grain arc highlights on rim
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius - 5, 0.3, 2.1);
    ctx.strokeStyle = 'rgba(255, 249, 238, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius - 6, 3.4, 5.2);
    ctx.strokeStyle = 'rgba(59, 38, 29, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner cream trim ring
    ctx.beginPath();
    ctx.arc(cx, cy, wheelRadius + 3, 0, Math.PI * 2);
    ctx.fillStyle = '#FBF3E4';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#3B261D';
    ctx.stroke();

    // Draw slices
    const iconDist = wheelRadius * 0.81;
    const iconRadius = wheelRadius * 0.112;
    const textOuterR = wheelRadius * 0.65;

    for (let i = 0; i < sliceCount; i++) {
      const slice = WHEEL_SLICES[i];
      const startAngle = rot + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, wheelRadius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#3B261D';
      ctx.stroke();

      // Subtle inner highlight arc
      ctx.beginPath();
      ctx.arc(cx, cy, wheelRadius - 7, startAngle + 0.04, endAngle - 0.04);
      ctx.strokeStyle = 'rgba(255, 249, 238, 0.24)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Outer Cartoon Illustration Medallion
      ctx.save();
      const ix = cx + Math.cos(midAngle) * iconDist;
      const iy = cy + Math.sin(midAngle) * iconDist;
      ctx.translate(ix, iy);
      ctx.rotate(midAngle + Math.PI / 2);
      drawSliceCartoon(ctx, slice.id, iconRadius);
      ctx.restore();

      // Radial Sinhala label cleanly between hub and cartoon medallion
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = slice.textColor;

      const fontSize =
        cssSize >= 500
          ? 15.0
          : cssSize >= 440
          ? 13.4
          : cssSize < 340
          ? 9.8
          : cssSize < 400
          ? 11.4
          : 12.6;
      ctx.font = `700 ${fontSize}px "Noto Sans Sinhala", "Fredoka", sans-serif`;

      const label = slice.shortLabel;
      const words = label.split(' ');

      if (words.length === 3 && label.length > 16) {
        ctx.fillText(words[0], textOuterR, -fontSize * 1.08);
        ctx.fillText(words[1], textOuterR, 0);
        ctx.fillText(words[2], textOuterR, fontSize * 1.08);
      } else if (words.length >= 2 && label.length > 9) {
        const half = Math.ceil(words.length / 2);
        const line1 = words.slice(0, half).join(' ');
        const line2 = words.slice(half).join(' ');
        ctx.fillText(line1, textOuterR, -fontSize * 0.58);
        ctx.fillText(line2, textOuterR, fontSize * 0.58);
      } else {
        ctx.fillText(label, textOuterR, 0);
      }
      ctx.restore();
    }

    // Brass rivets on the wooden rim at every slice divider
    for (let i = 0; i < sliceCount; i++) {
      const pegAngle = rot + i * sliceAngle;
      const pegR = wheelRadius + 10;
      const px = cx + Math.cos(pegAngle) * pegR;
      const py = cy + Math.sin(pegAngle) * pegR;

      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#E6B33D';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#3B261D';
      ctx.stroke();
    }

    // Center hub medallion
    ctx.beginPath();
    ctx.arc(cx, cy, cssSize * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = '#B86E3E';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#3B261D';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, cssSize * 0.085, 0, Math.PI * 2);
    ctx.fillStyle = '#E6B33D';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#3B261D';
    ctx.stroke();

    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const redraw = () => drawWheel(rotationRef.current);
    const raf = requestAnimationFrame(redraw);

    let observer: ResizeObserver | null = null;
    if (canvas && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(redraw);
      observer.observe(canvas);
    }

    window.addEventListener('resize', redraw);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', redraw);
    };
  }, [tvMode]);

  // Animate whenever remoteSpin.spinId changes (ignore object-reference churn from RTDB snapshots)
  const activeSpinId = remoteSpin?.spinId ?? null;
  useEffect(() => {
    if (!activeSpinId) {
      lastSpinIdRef.current = null;
      return;
    }
    const spin = latestRemoteSpinRef.current;
    if (!spin || spin.spinId !== activeSpinId) return;
    if (spin.spinId === lastSpinIdRef.current) return;
    lastSpinIdRef.current = spin.spinId;

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const startRot = rotationRef.current;
    const targetPointerRelative =
      spin.sliceIndex * sliceAngle + spin.insideRatio * sliceAngle;
    const desiredEndRotMod =
      ((-Math.PI / 2 - targetPointerRelative) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const startMod = ((startRot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let deltaMod = desiredEndRotMod - startMod;
    if (deltaMod < 0) deltaMod += Math.PI * 2;

    const totalDelta = spin.extraTurns * Math.PI * 2 + deltaMod;
    const elapsedSinceStart = Math.max(0, Date.now() - spin.startedAt);
    const winningSlice = WHEEL_SLICES[spin.sliceIndex] ?? WHEEL_SLICES[0];

    // If joined after spin already completed (or stale >15s), snap directly to target angle
    if (!isSpinningRef.current || elapsedSinceStart >= 15000) {
      const finalRot = startRot + totalDelta;
      rotationRef.current = finalRot;
      setFlapperTilt(0);
      drawWheel(finalRot);
      return;
    }

    // Clamp duration cleanly so minor phone-to-host clock skew never kills a live spin
    const duration =
      elapsedSinceStart >= 3500 ? 900 : Math.max(900, 4400 - elapsedSinceStart);
    const startTime = performance.now();
    let lastPegStep = Math.floor((startRot + Math.PI / 2) / sliceAngle);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const easeOut = 1 - Math.pow(1 - t, 4.2);
      const currentRot = startRot + totalDelta * easeOut;
      rotationRef.current = currentRot;

      const currentPegStep = Math.floor((currentRot + Math.PI / 2) / sliceAngle);
      if (currentPegStep !== lastPegStep) {
        lastPegStep = currentPegStep;
        sound.playWheelTick(1 - t);
        flapperAngleRef.current = -26;
        setFlapperTilt(-26);
      } else if (flapperAngleRef.current !== 0) {
        flapperAngleRef.current = flapperAngleRef.current * 0.78;
        if (Math.abs(flapperAngleRef.current) < 1) {
          flapperAngleRef.current = 0;
        }
        setFlapperTilt(flapperAngleRef.current);
      }

      drawWheel(currentRot);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        setFlapperTilt(0);
        onSpinEndRef.current(winningSlice);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeSpinId, sliceAngle]);

  const handleSpin = () => {
    if (isSpinning || disabled || !canSpin) return;
    sound.playClick();
    onSpinStart();
  };

  const buttonDisabled = isSpinning || disabled || !canSpin;

  return (
    <div className={`flex flex-col items-center ${tvMode ? 'gap-3' : 'gap-5'}`}>
      <div
        className={`relative flex items-center justify-center ${
          tvMode
            ? 'w-[min(54dvh,78vw)] h-[min(54dvh,78vw)] lg:w-[min(56dvh,42vw)] lg:h-[min(56dvh,42vw)] max-w-[540px] max-h-[540px] min-w-[240px] min-h-[240px]'
            : 'w-[min(310px,76vw)] h-[min(310px,76vw)] sm:w-[410px] sm:h-[410px] md:w-[440px] md:h-[440px]'
        }`}
      >
        {/* Top Pointer Flapper */}
        <div
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 origin-top transition-transform duration-75"
          style={{ transform: `translateX(-50%) rotate(${flapperTilt}deg)` }}
          aria-hidden="true"
        >
          <svg width={tvMode ? 48 : 44} height={tvMode ? 56 : 52} viewBox="0 0 44 52">
            <path
              d="M22 50 L6 14 C4 7 10 2 22 2 C34 2 40 7 38 14 Z"
              fill="#E6B33D"
              stroke="#3B261D"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="22" cy="14" r="5" fill="#C85A32" stroke="#3B261D" strokeWidth="2.5" />
          </svg>
        </div>

        {/* Wheel Canvas */}
        <canvas
          ref={canvasRef}
          onClick={handleSpin}
          className={`w-full h-full rounded-full ${
            buttonDisabled ? 'cursor-default' : 'cursor-pointer'
          }`}
          aria-label="සිංහල ප්‍රශ්න රෝදය"
        />

        {/* Center Hub SPIN Tap Button */}
        <button
          type="button"
          onClick={handleSpin}
          disabled={buttonDisabled}
          aria-label="SPIN - රෝදය කරකවන්න"
          className="absolute z-10 w-14 h-14 sm:w-16 sm:h-16 text-xs sm:text-sm rounded-full bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] border-[3.5px] border-[#3B261D] shadow-[0_3px_0_#3B261D] font-display font-bold tracking-wide flex items-center justify-center active:translate-y-0.5 disabled:opacity-75 cursor-pointer"
        >
          SPIN
        </button>
      </div>

      <button
        type="button"
        onClick={handleSpin}
        disabled={buttonDisabled}
        className={`retro-btn bg-[#C85A32] hover:bg-[#b84f29] text-[#FFF9EE] rounded-2xl font-bold flex items-center gap-3 cursor-pointer ${
          tvMode ? 'px-8 py-2.5 text-lg sm:text-xl' : 'px-8 py-3.5 text-lg sm:text-xl'
        }`}
      >
        <span className="font-display tracking-wider">SPIN</span>
        <span aria-hidden="true">·</span>
        <span className="font-sinhala">රෝදය කරකවන්න</span>
      </button>
    </div>
  );
}

