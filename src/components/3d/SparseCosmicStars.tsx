import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SparseCosmicStarsProps {
  count?: number;
}

/**
 * High-performance sparse floating stars & particles.
 * Emits gentle, serene icy-blue and white micro-sparkles.
 * Avoids blinding glare or visual clutter.
 */
export const SparseCosmicStars: React.FC<SparseCosmicStarsProps> = ({ count = 90 }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const colorIcy = new THREE.Color('#38bdf8');
    const colorWhite = new THREE.Color('#f0f9ff');
    const colorElectric = new THREE.Color('#0070f3');

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Spread naturally around Gesti without directly occluding the center
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.random() * 4.5;

      pos[i3] = Math.cos(angle) * radius;
      pos[i3 + 1] = (Math.random() - 0.5) * 5.2;
      pos[i3 + 2] = (Math.random() - 0.5) * 4.0 - 0.5;

      const rand = Math.random();
      const choice = rand > 0.6 ? colorIcy : rand > 0.3 ? colorWhite : colorElectric;
      col[i3] = choice.r;
      col[i3 + 1] = choice.g;
      col[i3 + 2] = choice.b;
    }

    return [pos, col];
  }, [count]);

  useFrame((_state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.02;
      pointsRef.current.rotation.x += delta * 0.008;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.042}
        vertexColors
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};
