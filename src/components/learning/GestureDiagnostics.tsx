import React, { useState } from 'react';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { Activity, Eye, EyeOff, Check, X, Hand } from 'lucide-react';

interface GestureDiagnosticsProps {
  pointerPos?: { x: number; y: number } | null;
  hoveredTarget?: string | null;
  lastSelection?: string | null;
  isPinching?: boolean;
  className?: string;
}

export const GestureDiagnostics: React.FC<GestureDiagnosticsProps> = ({
  pointerPos,
  hoveredTarget,
  lastSelection,
  isPinching = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    cameraStatus,
    isCameraActive,
    isModelReady,
    trackingStatus,
    detectedHands,
    primaryIndexFinger,
    primaryHand,
    stream,
  } = useSharedHandTracking();

  const isDev = process.env.NODE_ENV !== 'production' || typeof window !== 'undefined';
  if (!isDev) return null;

  const videoTrack = stream?.getVideoTracks()[0];
  const videoTrackState = videoTrack ? videoTrack.readyState : 'none';

  return (
    <div className={`fixed bottom-4 right-4 z-[9999] select-none ${className}`}>
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-900 text-sky-400 border border-sky-500/40 shadow-xl text-xs font-mono font-bold transition-all cursor-pointer backdrop-blur-md"
        title="Toggle Gesture Diagnostics Panel"
      >
        <Activity className="w-3.5 h-3.5 animate-pulse text-sky-400" />
        <span>Gesture Diagnostics</span>
        {isOpen ? <EyeOff className="w-3 h-3 text-slate-400" /> : <Eye className="w-3 h-3 text-slate-400" />}
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="mt-2 w-80 p-4 rounded-2xl bg-slate-950/95 border border-sky-500/30 text-white shadow-2xl backdrop-blur-xl text-xs font-mono space-y-2.5">
          <div className="flex items-center justify-between pb-2 border-b border-white/10 text-sky-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Hand className="w-4 h-4" /> Tracking Diagnostics
            </span>
            <span className="text-[10px] text-slate-400">dev tool</span>
          </div>

          <div className="grid grid-cols-2 gap-y-1.5 text-[11px]">
            <span className="text-slate-400">Camera Status:</span>
            <span className={`font-bold ${isCameraActive ? 'text-emerald-400' : 'text-amber-400'}`}>
              {cameraStatus} ({isCameraActive ? 'Active' : 'Off'})
            </span>

            <span className="text-slate-400">Video Track:</span>
            <span className="text-slate-200">{videoTrackState}</span>

            <span className="text-slate-400">MediaPipe Model:</span>
            <span className={isModelReady ? 'text-emerald-400' : 'text-amber-400'}>
              {isModelReady ? 'Ready' : 'Loading...'}
            </span>

            <span className="text-slate-400">Tracking Status:</span>
            <span className="text-sky-300 font-bold">{trackingStatus}</span>

            <span className="text-slate-400">Hands Count:</span>
            <span className="text-slate-200">{detectedHands.length}</span>

            <span className="text-slate-400">Index Fingertip:</span>
            <span className={primaryIndexFinger ? 'text-emerald-400' : 'text-rose-400'}>
              {primaryIndexFinger
                ? `X:${primaryIndexFinger.x.toFixed(2)} Y:${primaryIndexFinger.y.toFixed(2)}`
                : 'Not detected'}
            </span>

            <span className="text-slate-400">Pointer Position:</span>
            <span className="text-slate-200">
              {pointerPos ? `${Math.round(pointerPos.x)}, ${Math.round(pointerPos.y)}` : 'null'}
            </span>

            <span className="text-slate-400">Pinch Detected:</span>
            <span className={`font-bold flex items-center gap-1 ${isPinching ? 'text-emerald-400' : 'text-slate-400'}`}>
              {isPinching ? <Check className="w-3 h-3 text-emerald-400" /> : <X className="w-3 h-3 text-slate-500" />}
              {isPinching ? 'YES' : 'NO'}
            </span>

            <span className="text-slate-400">Hover Target:</span>
            <span className="text-indigo-300 font-bold truncate" title={hoveredTarget || 'None'}>
              {hoveredTarget || 'None'}
            </span>

            <span className="text-slate-400">Last Selection:</span>
            <span className="text-amber-300 font-bold truncate" title={lastSelection || 'None'}>
              {lastSelection || 'None'}
            </span>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] text-slate-400 flex items-center justify-between">
            <span>Handedness: {primaryHand?.handedness || 'N/A'}</span>
            <span>Score: {primaryHand ? (primaryHand.score * 100).toFixed(0) + '%' : '0%'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
