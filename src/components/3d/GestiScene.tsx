import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Gesti } from './Gesti';
import { SparseCosmicStars } from './SparseCosmicStars';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface GestiSceneProps {
  className?: string;
  pointerPosition?: { x: number; y: number; isInside: boolean };
}

/**
 * Isolated Three.js Canvas container for Gesti and sparse cosmic particles.
 * Balanced studio camera framing ensures head and body fit inside view boundaries.
 */
export const GestiScene: React.FC<GestiSceneProps> = ({
  className,
  pointerPosition,
}) => {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className={className}>
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 3.4], fov: 36 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          dpr={[1, 2]}
        >
          {/* High-diffusion Soft Studio Ambient */}
          <ambientLight intensity={1.2} />

          {/* Key Light: Daylight from top-right */}
          <directionalLight
            position={[3.5, 4.5, 3.5]}
            intensity={1.3}
            color="#ffffff"
          />

          {/* Fill Light: Soft pale icy-blue from front-left to eliminate dark shadows */}
          <directionalLight
            position={[-3.5, 1.5, 2.5]}
            intensity={0.8}
            color="#f0f9ff"
          />

          {/* Top Rim/Backlight: Glossy ceramic silhouette definition */}
          <directionalLight
            position={[0, 4, -3.5]}
            intensity={0.9}
            color="#e0f2fe"
          />

          {/* Soft Electric-Blue Under-Glow */}
          <pointLight
            position={[0, -1.5, 1.4]}
            intensity={0.45}
            color="#00b4d8"
            distance={4.5}
          />

          <Suspense fallback={null}>
            <SparseCosmicStars count={65} />
            <Gesti
              pointerPosition={pointerPosition}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};
