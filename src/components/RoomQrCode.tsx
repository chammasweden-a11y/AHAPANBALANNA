import { useMemo } from 'react';
import QRCode from 'qrcode';

export function getPlayerJoinUrl(roomCode: string): string {
  if (typeof window === 'undefined') {
    return `?room=${encodeURIComponent(roomCode)}&role=player`;
  }
  return `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomCode)}&role=player`;
}

interface RoomQrCodeProps {
  roomCode: string;
  size?: number;
  className?: string;
  svgClassName?: string;
}

export function RoomQrCode({
  roomCode,
  size = 112,
  className = '',
  svgClassName = '',
}: RoomQrCodeProps) {
  const joinUrl = getPlayerJoinUrl(roomCode);

  const matrix = useMemo(() => {
    const qr = QRCode.create(joinUrl, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const data = qr.modules.data;
    const cells: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        if (data[y * count + x]) {
          cells.push({ x, y });
        }
      }
    }
    return { count, cells };
  }, [joinUrl]);

  const quiet = 2;
  const viewSize = matrix.count + quiet * 2;

  return (
    <div
      className={`inline-flex items-center justify-center bg-[#FFF9EE] border-2 border-[#3B261D] rounded-xl p-1.5 shadow-[0_2px_0_#3B261D] shrink-0 ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        shapeRendering="crispEdges"
        className={svgClassName}
        role="img"
        aria-label={`QR code to join room ${roomCode}`}
      >
        <rect width={viewSize} height={viewSize} fill="#FFF9EE" />
        {matrix.cells.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x + quiet}
            y={cell.y + quiet}
            width={1}
            height={1}
            fill="#3B261D"
          />
        ))}
      </svg>
    </div>
  );
}
