import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleStarsProps {
  count?: number;
}

/**
 * Minimalist subtle background particles for the 3D scene.
 * Renders understated icy-blue and white drifting micro-particles.
 */
export const ParticleStars: React.FC<ParticleStarsProps> = ({ count = 180 }) => {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate deterministic subtle star coordinates
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const baseColorA = new THREE.Color('#a0c4ff'); // Soft icy blue
    const baseColorB = new THREE.Color('#ffffff'); // Pure subtle white

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Position spread
      pos[i3] = (Math.random() - 0.5) * 20;
      pos[i3 + 1] = (Math.random() - 0.5) * 16;
      pos[i3 + 2] = (Math.random() - 0.5) * 12 - 2;

      // Color interpolation
      const mixedColor = Math.random() > 0.5 ? baseColorA : baseColorB;
      col[i3] = mixedColor.r;
      col[i3 + 1] = mixedColor.g;
      col[i3 + 2] = mixedColor.b;
    }

    return [pos, col];
  }, [count]);

  useFrame((_state, delta) => {
    if (pointsRef.current) {
      // Very slow, soothing drift
      pointsRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        vertexColors
        transparent
        opacity={0.45}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};
