import React, { useRef, useEffect } from 'react';
import {
  DetectedHand,
  HAND_CONNECTIONS,
} from '@/types/handTrackingTypes';

interface HandLandmarkOverlayProps {
  detectedHands: DetectedHand[];
  videoRef: React.RefObject<HTMLVideoElement | null>;
  className?: string;
  themeColor?: string; // Neon accent hex
}

export const HandLandmarkOverlay: React.FC<HandLandmarkOverlayProps> = ({
  detectedHands,
  videoRef,
  className = '',
  themeColor = '#00b4d8',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas to match display size
    const rect = canvas.getBoundingClientRect();
    const displayWidth = Math.floor(rect.width);
    const displayHeight = Math.floor(rect.height);

    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth;
      canvas.height = displayHeight;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (detectedHands.length === 0) return;

    // Draw hands
    for (const hand of detectedHands) {
      const isRight = hand.handedness === 'Right';
      // Distinct neon colors: Right hand (Numbers) vs Left hand (Operators)
      const primaryColor = isRight ? '#38bdf8' : '#a855f7'; // Neon Cyan/Blue vs Neon Violet
      const glowColor = isRight ? 'rgba(56, 189, 248, 0.45)' : 'rgba(168, 85, 247, 0.45)';

      // 1. Draw Skeleton Connection Lines with Neon Glow
      ctx.save();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = primaryColor;
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const conn of HAND_CONNECTIONS) {
        const p1 = hand.landmarks[conn.start];
        const p2 = hand.landmarks[conn.end];
        if (!p1 || !p2) continue;

        // Account for mirrored video display: mirror X coordinate
        const x1 = (1 - p1.x) * canvas.width;
        const y1 = p1.y * canvas.height;
        const x2 = (1 - p2.x) * canvas.width;
        const y2 = p2.y * canvas.height;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Draw Landmark Joint Points
      for (let i = 0; i < hand.landmarks.length; i++) {
        const lm = hand.landmarks[i];
        const x = (1 - lm.x) * canvas.width;
        const y = lm.y * canvas.height;

        const isFingertip = [4, 8, 12, 16, 20].includes(i);
        const radius = isFingertip ? 4.5 : 2.5;

        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);

        if (isFingertip) {
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = primaryColor;
          ctx.shadowBlur = 10;
        } else {
          ctx.fillStyle = primaryColor;
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 4;
        }
        ctx.fill();
        ctx.restore();
      }

      // 3. Draw Hand Role Floating Label (Wrist Area)
      const wrist = hand.landmarks[0];
      if (wrist) {
        const wx = (1 - wrist.x) * canvas.width;
        const wy = Math.min(canvas.height - 20, wrist.y * canvas.height + 25);

        ctx.save();
        ctx.font = 'bold 10px monospace';
        const labelText = isRight ? 'RIGHT · NUMBERS' : 'LEFT · OPERATORS';
        const textWidth = ctx.measureText(labelText).width;

        // Label pill background
        ctx.fillStyle = 'rgba(10, 20, 40, 0.85)';
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(wx - textWidth / 2 - 6, wy - 12, textWidth + 12, 18, 6);
        ctx.fill();
        ctx.stroke();

        // Label text
        ctx.fillStyle = primaryColor;
        ctx.textAlign = 'center';
        ctx.fillText(labelText, wx, wy + 1);
        ctx.restore();
      }
    }
  }, [detectedHands, videoRef, themeColor]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none z-10 ${className}`}
    />
  );
};
