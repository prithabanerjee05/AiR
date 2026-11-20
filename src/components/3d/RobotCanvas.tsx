import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { RobotAvatar } from './RobotAvatar';
import { ParticleStars } from './ParticleStars';

interface RobotCanvasProps {
  className?: string;
}

/**
 * Isolated Three.js Canvas container for the 3D scene.
 * Keeps WebGL context isolated from HTML DOM rendering.
 */
export const RobotCanvas: React.FC<RobotCanvasProps> = ({ className }) => {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0.2, 3.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
      >
        {/* Soft studio lighting */}
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 5, 4]} intensity={1.5} color="#ffffff" />
        <directionalLight position={[-4, 2, -2]} intensity={0.6} color="#dbeafe" />
        <pointLight position={[0, -1, 2]} intensity={0.5} color="#0070f3" />

        <Suspense fallback={null}>
          <ParticleStars count={140} />
          <RobotAvatar />
        </Suspense>
      </Canvas>
    </div>
  );
};
