import { useState, useEffect, useRef, useCallback } from 'react';

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'permission-denied'
  | 'not-found'
  | 'not-readable'
  | 'unsupported'
  | 'error';

export interface CameraErrorDetails {
  title: string;
  message: string;
  resolution: string;
}

export function useCamera() {
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorDetails, setErrorDetails] = useState<CameraErrorDetails | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Helper to safely stop all media tracks
  const stopTracks = useCallback((mediaStream: MediaStream | null) => {
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {
          console.warn('Error stopping track:', e);
        }
      });
    }
  }, []);

  // Stop camera and cleanup stream
  const stopCamera = useCallback(() => {
    if (stream) {
      stopTracks(stream);
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus('idle');
    setErrorDetails(null);
  }, [stream, stopTracks]);

  // Request camera access upon explicit user action
  const startCamera = useCallback(async () => {
    // 1. Insecure Context or Missing MediaDevices Check
    if (typeof window === 'undefined') return;

    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      setStatus('unsupported');
      setErrorDetails({
        title: 'Insecure Context Required',
        message: 'Camera access requires a secure HTTPS connection or localhost.',
        resolution: 'Please access AiR over HTTPS or run on localhost.',
      });
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('unsupported');
      setErrorDetails({
        title: 'Browser Not Supported',
        message: 'Your browser environment does not support mediaDevices.getUserMedia.',
        resolution: 'Please open AiR in a modern browser such as Chrome, Edge, Safari, or Firefox.',
      });
      return;
    }

    // Stop existing stream if any
    if (stream) {
      stopTracks(stream);
      setStream(null);
    }

    setStatus('requesting');
    setErrorDetails(null);

    try {
      // Prompt user for camera permission
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      });

      setStream(mediaStream);
      setStatus('active');
      setErrorDetails(null);

      // Connect to video element if already mounted
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch((err) => {
          console.warn('Video auto-playback warning:', err);
        });
      }
    } catch (err: any) {
      console.error('Camera permission/stream error:', err);
      const errName = err?.name || '';

      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setStatus('permission-denied');
        setErrorDetails({
          title: 'Camera Permission Denied',
          message: 'Camera access was blocked or denied by the browser.',
          resolution: 'Click the camera/lock icon in your browser address bar, set Camera to "Allow", and click Retry.',
        });
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setStatus('not-found');
        setErrorDetails({
          title: 'No Camera Found',
          message: 'No video input hardware detected on your device.',
          resolution: 'Please connect an external webcam or verify that your built-in camera is recognized by your OS.',
        });
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        setStatus('not-readable');
        setErrorDetails({
          title: 'Camera In Use / Hardware Error',
          message: 'The camera cannot be accessed because it may already be in use by another application.',
          resolution: 'Close any other apps using your webcam (Zoom, FaceTime, Teams, other browser tabs) and retry.',
        });
      } else if (errName === 'OverconstrainedError') {
        setStatus('error');
        setErrorDetails({
          title: 'Camera Constraints Not Supported',
          message: 'The requested video resolution is not supported by your camera.',
          resolution: 'Retrying with default hardware constraints.',
        });
      } else {
        setStatus('error');
        setErrorDetails({
          title: 'Camera Error',
          message: err?.message || 'An unexpected error occurred while accessing the camera.',
          resolution: 'Ensure camera permissions are enabled in system settings and try again.',
        });
      }
    }
  }, [stream, stopTracks]);

  // Sync stream to videoRef whenever videoRef mounts or stream changes
  useEffect(() => {
    if (videoRef.current && stream && status === 'active') {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch((err) => {
        console.warn('Video playback warning on stream sync:', err);
      });
    }
  }, [stream, status]);

  // Clean up all tracks on unmount
  useEffect(() => {
    return () => {
      stopTracks(stream);
    };
  }, [stream, stopTracks]);

  return {
    status,
    errorDetails,
    stream,
    videoRef,
    startCamera,
    stopCamera,
    isActive: status === 'active' && !!stream,
  };
}
