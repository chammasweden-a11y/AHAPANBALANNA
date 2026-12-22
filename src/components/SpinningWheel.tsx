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
    case 'ශ්‍රී ලංකාවේ නිවාඩු සහ උත්සව': {
      // Glowing Vesak Lantern (වෙසක් කූඩුව)
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2;

      // Top hanging string
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, -12);
      ctx.stroke();

      // Tassels at bottom
      ctx.strokeStyle = '#C85A32';
      ctx.beginPath();
      ctx.moveTo(-4, 9);
      ctx.lineTo(-5, 16);
      ctx.moveTo(0, 10);
      ctx.lineTo(0, 17);
      ctx.moveTo(4, 9);
      ctx.lineTo(5, 16);
      ctx.stroke();

      // Octagon lantern body
      ctx.strokeStyle = '#3B261D';
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.moveTo(-5, -12);
      ctx.lineTo(5, -12);
      ctx.lineTo(12, -4);
      ctx.lineTo(12, 4);
      ctx.lineTo(5, 10);
      ctx.lineTo(-5, 10);
      ctx.lineTo(-12, 4);
      ctx.lineTo(-12, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFF9EE';
      ctx.beginPath();
      ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'ශ්‍රී ලංකාවේ භූගෝලය': {
      // Sri Lanka Island Silhouette + Compass Star
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2;
      ctx.fillStyle = '#6B8E4E';
      ctx.beginPath();
      ctx.moveTo(-1, -14);
      ctx.bezierCurveTo(4, -12, 8, -4, 9, 4);
      ctx.bezierCurveTo(9, 11, 4, 15, -1, 14);
      ctx.bezierCurveTo(-7, 13, -9, 6, -7, -2);
      ctx.bezierCurveTo(-6, -8, -4, -12, -1, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Small mountain peak inside
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.moveTo(-4, 5);
      ctx.lineTo(0, -2);
      ctx.lineTo(4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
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

    case 'ක්‍රිකට්': {
      // Crossed Wooden Cricket Bats & Red Leather Ball
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2;

      ctx.save();
      ctx.rotate(-0.55);
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.roundRect(-3.5, -2, 7, 15, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3E8E8C';
      ctx.fillRect(-1.5, -12, 3, 10);
      ctx.strokeRect(-1.5, -12, 3, 10);
      ctx.restore();

      ctx.save();
      ctx.rotate(0.55);
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.roundRect(-3.5, -2, 7, 15, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C85A32';
      ctx.fillRect(-1.5, -12, 3, 10);
      ctx.strokeRect(-1.5, -12, 3, 10);
      ctx.restore();

      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.arc(0, 6, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFF9EE';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 6, 4.2, -0.7, 0.7);
      ctx.stroke();
      break;
    }

    case 'සිංහල ගීත': {
      // Bold Comic Eighth Notes
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.4;

      ctx.fillStyle = '#3E8E8C';
      ctx.beginPath();
      ctx.moveTo(-4, 7);
      ctx.lineTo(-4, -11);
      ctx.lineTo(10, -14);
      ctx.lineTo(10, 4);
      ctx.lineTo(7, 4);
      ctx.lineTo(7, -8);
      ctx.lineTo(-1, -6);
      ctx.lineTo(-1, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.ellipse(-5.5, 8, 5, 3.8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(6.5, 5, 5, 3.8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'ශ්‍රී ලාංකික වෙළෙඳ නාම': {
      // Shopping Bag & Price Tag Star
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.1;

      ctx.beginPath();
      ctx.arc(0, -7, 5, Math.PI, 0);
      ctx.stroke();

      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.roundRect(-11, -7, 22, 20, 3);
      ctx.fill();
      ctx.stroke();

      // Golden brand seal inside bag
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.arc(0, 3, 5.5, 0, Math.PI * 2);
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

    case 'හඬකැවූ වැඩසටහන්': {
      // Vintage Studio Dubbing Microphone
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.1;

      ctx.fillStyle = '#3E8E8C';
      ctx.beginPath();
      ctx.roundRect(-6, -14, 12, 18, 6);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.lineTo(4, -8);
      ctx.moveTo(-4, -4);
      ctx.lineTo(4, -4);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 10, 0.15, Math.PI - 0.15);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(0, 15);
      ctx.moveTo(-6, 15);
      ctx.lineTo(6, 15);
      ctx.stroke();
      break;
    }

    case 'රූපවාහිනී කාටූන්': {
      // Retro CRT TV with Bunny-Ear Antennas & Cartoon Smile
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.lineTo(-10, -16);
      ctx.moveTo(4, -8);
      ctx.lineTo(10, -16);
      ctx.stroke();

      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.roundRect(-14, -8, 28, 20, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.roundRect(-11, -5, 16, 14, 2.5);
      ctx.fill();
      ctx.stroke();

      // Happy cartoon face on screen
      ctx.fillStyle = '#3B261D';
      ctx.beginPath();
      ctx.arc(-6, 0, 1.5, 0, Math.PI * 2);
      ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-3, 3, 3, 0.1, Math.PI - 0.1);
      ctx.stroke();
      break;
    }

    case 'සිංහල ටෙලිනාට්‍ය': {
      // Classic Film Clapperboard
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.2;

      ctx.save();
      ctx.translate(-11, -6);
      ctx.rotate(-0.24);
      ctx.fillStyle = '#3B261D';
      ctx.fillRect(0, -5, 22, 5);
      ctx.fillStyle = '#FFF9EE';
      ctx.fillRect(3, -5, 4, 5);
      ctx.fillRect(11, -5, 4, 5);
      ctx.strokeRect(0, -5, 22, 5);
      ctx.restore();

      ctx.fillStyle = '#3B261D';
      ctx.beginPath();
      ctx.roundRect(-12, -4, 24, 17, 2.5);
      ctx.fill();

      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(6, 4.5);
      ctx.lineTo(-4, 9);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'ශ්‍රී ලාංකික චිත්‍රපට': {
      // Vintage Cinema Film Reel
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2;

      // Film strip tail
      ctx.fillStyle = '#3B261D';
      ctx.beginPath();
      ctx.roundRect(1, 8, 13, 6, 1.5);
      ctx.fill();

      // Main reel wheel
      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.arc(-1, -1, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Sprocket holes
      ctx.fillStyle = '#FFF9EE';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(-1 + Math.cos(a) * 6.5, -1 + Math.sin(a) * 6.5, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Center hub
      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.arc(-1, -1, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'අහපන් බලන්න': {
      // Comic Speech Bubble with Bold Question Mark
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.2;

      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      ctx.roundRect(-14, -13, 28, 21, 7);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-6, 8);
      ctx.lineTo(-10, 15);
      ctx.lineTo(1, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#C85A32';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -5, 4.5, Math.PI * 0.9, Math.PI * 0.2);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.arc(0, 4, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'ලංකාවේ ප්‍රසිද්ධ පුද්ගලයන්':
    default: {
      // Golden Star Medal / Trophy
      ctx.strokeStyle = '#3B261D';
      ctx.lineWidth = 2.1;

      ctx.fillStyle = '#E6B33D';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? 14 : 6.2;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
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

    // Drop shadow under wooden rim
    ctx.beginPath();
    ctx.arc(cx, cy + 6, outerRadius + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 38, 29, 0.3)';
    ctx.fill();

    // Warm Wooden Outer Rim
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
    const iconDist = wheelRadius * 0.83;
    const iconRadius = wheelRadius * 0.096;
    const textOuterR = wheelRadius * 0.695;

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
          ? 12.2
          : cssSize >= 440
          ? 10.8
          : cssSize < 340
          ? 8.0
          : cssSize < 400
          ? 9.2
          : 10.2;
      ctx.font = `700 ${fontSize}px "Noto Sans Sinhala", "Fredoka", sans-serif`;

      const label = slice.shortLabel;
      const words = label.split(' ');

      if (words.length >= 2 && label.length > 9) {
        const half = Math.ceil(words.length / 2);
        const line1 = words.slice(0, half).join(' ');
        const line2 = words.slice(half).join(' ');
        ctx.fillText(line1, textOuterR, -fontSize * 0.56);
        ctx.fillText(line2, textOuterR, fontSize * 0.56);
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

    // Center hub wooden medallion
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

  // Animate whenever remoteSpin.spinId changes
  useEffect(() => {
    if (!remoteSpin) return;
    if (remoteSpin.spinId === lastSpinIdRef.current) return;
    lastSpinIdRef.current = remoteSpin.spinId;

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const startRot = rotationRef.current;
    const targetPointerRelative =
      remoteSpin.sliceIndex * sliceAngle + remoteSpin.insideRatio * sliceAngle;
    const desiredEndRotMod =
      ((-Math.PI / 2 - targetPointerRelative) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const startMod = ((startRot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let deltaMod = desiredEndRotMod - startMod;
    if (deltaMod < 0) deltaMod += Math.PI * 2;

    const totalDelta = remoteSpin.extraTurns * Math.PI * 2 + deltaMod;
    const elapsedSinceStart = Math.max(0, Date.now() - remoteSpin.startedAt);
    const winningSlice = WHEEL_SLICES[remoteSpin.sliceIndex] ?? WHEEL_SLICES[0];

    // If joined after spin already completed, snap directly to target angle
    if (elapsedSinceStart >= 4350) {
      const finalRot = startRot + totalDelta;
      rotationRef.current = finalRot;
      setFlapperTilt(0);
      drawWheel(finalRot);
      return;
    }

    const duration = Math.max(900, 4400 - elapsedSinceStart);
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
  }, [remoteSpin, sliceAngle]);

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
            ? 'w-[min(54dvh,80vw)] h-[min(54dvh,80vw)] lg:w-[min(56dvh,42vw)] lg:h-[min(56dvh,42vw)] max-w-[540px] max-h-[540px] min-w-[250px] min-h-[250px]'
            : 'w-[310px] h-[310px] sm:w-[410px] sm:h-[410px] md:w-[440px] md:h-[440px]'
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
          className="absolute z-10 w-14 h-14 sm:w-16 sm:h-16 text-xs sm:text-sm rounded-full bg-[#C85A32] text-[#FFF9EE] border-[3.5px] border-[#3B261D] shadow-[0_3px_0_#3B261D] font-display font-bold tracking-wide flex items-center justify-center hover:bg-[#b54e29] active:translate-y-0.5 disabled:opacity-75 cursor-pointer"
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

