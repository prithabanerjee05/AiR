import React, { useRef, useEffect } from 'react';
import {
  Video,
  VideoOff,
  Hand,
  Shield,
  Loader2,
  AlertCircle,
  RefreshCw,
  Lock,
} from 'lucide-react';
import { Badge } from '@/components/ui';
import { useSharedHandTracking } from '@/context/HandTrackingContext';

interface GestureControlPanelProps {
  className?: string;
  onOpenTutorials?: () => void;
}

export const GestureControlPanel: React.FC<GestureControlPanelProps> = ({
  className = '',
  onOpenTutorials,
}) => {
  const {
    cameraStatus: status,
    errorDetails,
    startCamera,
    stopCamera,
    isCameraActive: isActive,
    primaryIndexFinger,
    isFist,
    attachVideoElement,
    stream,
  } = useSharedHandTracking();

  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (previewVideoRef.current) {
      attachVideoElement(previewVideoRef.current);
    }
  }, [attachVideoElement, stream]);

  return (
    <div className={`p-4 sm:p-5 rounded-2xl bg-surface border border-border/80 shadow-xs space-y-5 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <div className="flex items-center gap-2">
          <Hand className="w-4 h-4 text-accent" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-foreground">
            Gesture Tracking Camera
          </h3>
        </div>
        <Badge variant={isActive ? 'success' : status === 'requesting' ? 'accent' : 'neutral'}>
          {isActive ? 'Live Stream' : status === 'requesting' ? 'Requesting...' : 'Standby'}
        </Badge>
      </div>

      {/* Camera Preview Area */}
      <div className="relative aspect-video rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex flex-col items-center justify-center text-center shadow-inner">
        {/* Spatial Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#38bdf808_1px,transparent_1px),linear-gradient(to_bottom,#38bdf808_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

        {/* 1. Video Element Rendering Real Stream */}
        <video
          ref={previewVideoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover transform -scale-x-100 ${
            isActive ? 'block' : 'hidden'
          }`}
        />

        {/* 2. Requesting Permission State */}
        {status === 'requesting' && (
          <div className="relative z-10 space-y-2 p-4 text-center">
            <Loader2 className="w-7 h-7 text-accent animate-spin mx-auto" />
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-white block">
                Requesting Camera Permission
              </span>
              <span className="text-[10px] text-slate-400 block max-w-xs">
                Check the browser permission notification to allow camera access.
              </span>
            </div>
          </div>
        )}

        {/* 3. Error / Permission Denied */}
        {errorDetails && (
          <div className="relative z-10 p-4 space-y-2 max-w-xs text-center">
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              {status === 'permission-denied' ? <Lock className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            </div>
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-rose-300 block">
                {errorDetails.title}
              </span>
              <span className="text-[10px] text-slate-300 block leading-tight">
                {errorDetails.message}
              </span>
            </div>
            <button
              onClick={startCamera}
              className="mt-1 inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          </div>
        )}

        {/* 4. Idle Standby */}
        {status === 'idle' && (
          <div className="relative z-10 space-y-2 p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-surface/10 border border-slate-800 flex items-center justify-center text-slate-400 mx-auto">
              <VideoOff className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-white block">Camera Standby</span>
              <span className="text-[10px] text-slate-400 block max-w-xs">
                Turn on your camera to control drawing strokes with your fingertip.
              </span>
            </div>
            <button
              onClick={startCamera}
              className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all cursor-pointer shadow-xs"
            >
              <Video className="w-3.5 h-3.5" />
              Enable Camera
            </button>
          </div>
        )}

        {/* Stop Camera Button overlay */}
        {isActive && (
          <div className="absolute top-2 right-2 z-20">
            <button
              onClick={stopCamera}
              className="px-2 py-0.5 rounded bg-slate-900/80 hover:bg-slate-900 text-slate-200 border border-slate-700 text-[10px] font-mono flex items-center gap-1 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <VideoOff className="w-3 h-3 text-rose-400" />
              Stop
            </button>
          </div>
        )}
      </div>

      {/* Real-time Tracking HUD info */}
      <div className="p-3 rounded-xl bg-background-secondary/80 border border-border/80 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-foreground-muted font-medium">Tracking Status:</span>
          <span className="font-mono text-accent font-semibold">
            {isActive
              ? primaryIndexFinger
                ? primaryIndexFinger.isExtended
                  ? 'Active Drawing (Finger Up)'
                  : 'Hovering (Finger Lowered)'
                : 'Awaiting Hand'
              : 'Offline'}
          </span>
        </div>

        {isActive && (
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border/60">
            <span className="text-foreground-muted">Special Gesture:</span>
            <span className={`font-mono font-bold ${isFist ? 'text-amber-500' : 'text-slate-400'}`}>
              {isFist ? '✊ Fist (Undo Triggered)' : 'None'}
            </span>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-[10px] text-foreground-muted pt-1">
        <span className="flex items-center gap-1">
          <Shield className="w-3 h-3 text-emerald-600" />
          On-Device Processing
        </span>
        {onOpenTutorials && (
          <button
            onClick={onOpenTutorials}
            className="text-accent hover:underline cursor-pointer font-medium"
          >
            Gesture Guide →
          </button>
        )}
      </div>
    </div>
  );
};
