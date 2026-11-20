import React, { useRef, useEffect } from 'react';
import {
  Camera,
  Video,
  VideoOff,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Loader2,
  Lock,
} from 'lucide-react';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { HandLandmarkOverlay, HandDetectionStatus } from '@/components/hand-tracking';
import { Badge } from '@/components/ui';
import { DetectedHand } from '@/types/handTrackingTypes';
import { CameraStatus } from '@/hooks/useCamera';

interface CameraPreviewProps {
  label?: string;
  subtext?: string;
  trackingStatus?: string;
  className?: string;
  children?: React.ReactNode;
  showPrivacyBadge?: boolean;
  enableHandTracking?: boolean;
  onHandsDetected?: (hands: DetectedHand[]) => void;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  label = 'Camera Stream Preview',
  subtext = 'Zero-touch optical gesture tracking',
  className = '',
  children,
  showPrivacyBadge = true,
  enableHandTracking = true,
  onHandsDetected,
}) => {
  const {
    cameraStatus: status,
    errorDetails,
    startCamera,
    stopCamera,
    isCameraActive: isActive,
    detectedHands,
    trackingStatus: handTrackStatus,
    attachVideoElement,
    stream,
  } = useSharedHandTracking();

  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  // Attach local preview video element to shared camera stream
  useEffect(() => {
    if (previewVideoRef.current) {
      attachVideoElement(previewVideoRef.current);
    }
  }, [attachVideoElement, stream]);

  // Forward detected hands to optional custom parent callbacks
  useEffect(() => {
    if (onHandsDetected) {
      onHandsDetected(detectedHands);
    }
  }, [detectedHands, onHandsDetected]);

  const getStatusBadge = (s: CameraStatus) => {
    switch (s) {
      case 'active':
        return (
          <Badge variant="success">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" />
            Live Feed
          </Badge>
        );
      case 'requesting':
        return (
          <Badge variant="accent">
            <Loader2 className="w-3 h-3 animate-spin mr-1" />
            Requesting...
          </Badge>
        );
      case 'permission-denied':
        return (
          <Badge variant="neutral" className="text-rose-600 border-rose-300 dark:border-rose-800">
            <Lock className="w-3 h-3 mr-1" />
            Blocked
          </Badge>
        );
      case 'error':
      case 'not-found':
      case 'not-readable':
      case 'unsupported':
        return (
          <Badge variant="neutral" className="text-amber-600 border-amber-300">
            <AlertCircle className="w-3 h-3 mr-1" />
            Sensor Alert
          </Badge>
        );
      default:
        return (
          <Badge variant="neutral">
            <VideoOff className="w-3 h-3 mr-1" />
            Standby
          </Badge>
        );
    }
  };

  return (
    <div
      className={`relative rounded-2xl border border-border/80 bg-surface overflow-hidden shadow-xs flex flex-col justify-between ${className}`}
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-surface/90 border-b border-border/70 text-xs">
        <div className="flex items-center gap-2 text-foreground font-medium">
          <Camera className="w-3.5 h-3.5 text-accent" />
          <span className="font-semibold text-xs">{label}</span>
        </div>
        <div>{getStatusBadge(status)}</div>
      </div>

      {/* Main Stream Area */}
      <div className="relative flex-1 min-h-[260px] bg-slate-950 overflow-hidden flex flex-col items-center justify-center text-center">
        {/* Subtle grid backdrop */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#38bdf808_1px,transparent_1px),linear-gradient(to_bottom,#38bdf808_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

        {/* 1. ACTIVE LIVE CAMERA STREAM */}
        <video
          ref={previewVideoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover transform -scale-x-100 ${
            isActive ? 'block' : 'hidden'
          }`}
        />

        {/* 2. REAL-TIME NEON HAND LANDMARK SKELETON OVERLAY */}
        {isActive && enableHandTracking && (
          <HandLandmarkOverlay
            detectedHands={detectedHands}
            videoRef={previewVideoRef}
          />
        )}

        {/* 3. LOADING STATE */}
        {status === 'requesting' && (
          <div className="relative z-10 space-y-3 p-6 text-center">
            <Loader2 className="w-8 h-8 text-accent animate-spin mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-white font-display">
                Requesting Camera Permission...
              </p>
              <p className="text-[11px] text-slate-400 max-w-xs leading-relaxed">
                Please allow camera access in the browser prompt above to activate live preview.
              </p>
            </div>
          </div>
        )}

        {/* 4. ERROR / PERMISSION DENIED STATE */}
        {errorDetails && (
          <div className="relative z-10 p-6 space-y-3 max-w-sm text-center">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-rose-300 font-display">
                {errorDetails.title}
              </h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {errorDetails.message}
              </p>
              <p className="text-[10px] text-slate-400 font-mono bg-slate-900/80 p-2 rounded-lg border border-slate-800 mt-2 text-left">
                <strong>Fix:</strong> {errorDetails.resolution}
              </p>
            </div>
            <button
              onClick={startCamera}
              className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all cursor-pointer shadow-xs"
            >
              <RefreshCw className="w-3 h-3" />
              Retry Camera Access
            </button>
          </div>
        )}

        {/* 5. IDLE / CAMERA-OFF STATE */}
        {status === 'idle' && (
          <div className="relative z-10 flex flex-col items-center space-y-3 p-6">
            <div className="w-12 h-12 rounded-2xl bg-surface/10 border border-slate-800 flex items-center justify-center text-slate-400 shadow-inner">
              <VideoOff className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white font-display">
                Live Camera Standby
              </p>
              <p className="text-[11px] text-slate-400 max-w-[260px] leading-relaxed">
                {subtext}
              </p>
            </div>
            <button
              onClick={startCamera}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all cursor-pointer shadow-xs"
            >
              <Video className="w-3.5 h-3.5" />
              Enable Camera & Tracking
            </button>
          </div>
        )}

        {/* Floating Controls Overlay if active */}
        {isActive && (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            <button
              onClick={stopCamera}
              className="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-slate-200 border border-slate-700 text-[10px] font-mono flex items-center gap-1 backdrop-blur-xs transition-colors cursor-pointer"
              title="Stop Camera Stream"
            >
              <VideoOff className="w-3 h-3 text-rose-400" />
              Stop Feed
            </button>
          </div>
        )}
      </div>

      {/* Hand Detection Readiness Status Panel */}
      {isActive && enableHandTracking && (
        <div className="p-3 bg-surface border-t border-border/80">
          <HandDetectionStatus
            status={handTrackStatus}
            detectedHands={detectedHands}
          />
        </div>
      )}

      {/* Extra Children Controls / Indicators */}
      {children && (
        <div className="relative z-10 w-full p-3 bg-surface/90 border-t border-border/80">
          {children}
        </div>
      )}

      {/* Bottom Footer Info */}
      {showPrivacyBadge && (
        <div className="px-3.5 py-2 bg-background-secondary border-t border-border/60 flex items-center justify-between text-[10px] text-foreground-muted">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            100% On-Device Neural Vision
          </span>
          <span>Dual-Hand Landmark HUD</span>
        </div>
      )}
    </div>
  );
};
