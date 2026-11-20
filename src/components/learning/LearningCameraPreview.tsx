import React, { useRef, useEffect } from 'react';
import { Camera, VideoOff, AlertCircle } from 'lucide-react';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { HandLandmarkOverlay, HandDetectionStatus } from '@/components/hand-tracking';
import { Badge } from '@/components/ui';

interface LearningCameraPreviewProps {
  className?: string;
}

export const LearningCameraPreview: React.FC<LearningCameraPreviewProps> = ({
  className = '',
}) => {
  const {
    errorDetails,
    startCamera,
    isCameraActive,
    detectedHands,
    trackingStatus,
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

  return (
    <div
      className={`relative rounded-2xl border border-border/80 bg-surface overflow-hidden shadow-xs flex flex-col justify-between ${className}`}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-surface/90 border-b border-border/70 text-xs">
        <div className="flex items-center gap-2 text-foreground font-medium">
          <Camera className="w-3.5 h-3.5 text-accent" />
          <span className="font-semibold text-xs">Zero-Touch Gesture Tracking</span>
        </div>
        <div>
          {isCameraActive ? (
            <Badge variant="accent" className="bg-emerald-500/15 text-emerald-600 border-emerald-500/30 text-[10px]">
              Active
            </Badge>
          ) : (
            <Badge variant="neutral" className="text-[10px]">
              Standby
            </Badge>
          )}
        </div>
      </div>

      {/* Main preview container */}
      <div className="relative h-44 sm:h-48 bg-slate-950 overflow-hidden flex flex-col items-center justify-center text-center">
        {/* Live video */}
        <video
          ref={previewVideoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover transform -scale-x-100 ${
            isCameraActive ? 'block' : 'hidden'
          }`}
        />

        {/* Real-time hand landmark skeleton overlay */}
        {isCameraActive && (
          <HandLandmarkOverlay
            videoRef={previewVideoRef}
            detectedHands={detectedHands}
            className="absolute inset-0 pointer-events-none"
          />
        )}

        {/* Detection Status HUD */}
        {isCameraActive && (
          <div className="absolute top-2 left-2 z-20">
            <HandDetectionStatus
              status={trackingStatus}
              detectedHands={detectedHands}
            />
          </div>
        )}

        {/* Offline / Standby State */}
        {!isCameraActive && (
          <div className="p-4 space-y-2 text-center text-slate-400">
            <VideoOff className="w-6 h-6 mx-auto text-slate-500" />
            <div className="text-xs font-medium">Camera Standby</div>
            <p className="text-[11px] text-slate-500 max-w-xs">
              Activate camera to control quizzes with your fingertip and thumb-index pinch.
            </p>
            <button
              onClick={startCamera}
              className="mt-1 px-3 py-1 rounded-lg bg-accent text-white text-xs font-bold hover:bg-accent-hover transition-colors cursor-pointer"
            >
              Start Camera
            </button>
          </div>
        )}

        {/* Error State */}
        {errorDetails && (
          <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-4 text-center z-30">
            <AlertCircle className="w-6 h-6 text-red-400 mb-1" />
            <div className="text-xs font-bold text-red-200">{errorDetails.message}</div>
            <button
              onClick={startCamera}
              className="mt-2 text-[11px] text-accent underline cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
