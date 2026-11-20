import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Procedural minimalist prototype of the AI Robot.
 * Built using high-finish metallic & ceramic primitives.
 * Follows mouse pointer with subtle head tilt and gentle idle floating.
 */
export const RobotAvatar: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const { pointer } = state;

    // Subtle breathing/floating motion for the entire body
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.06;
    }

    // Natural head tracking towards cursor
    if (headRef.current) {
      // Horizontal rotation target (Y axis): clamp between -0.45 and +0.45 rad
      const targetRotY = THREE.MathUtils.clamp(pointer.x * 0.6, -0.45, 0.45);
      // Vertical rotation target (X axis): subtle nod
      const targetRotX = THREE.MathUtils.clamp(-pointer.y * 0.35, -0.25, 0.25);

      // Smooth dampening
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        targetRotY,
        4.5,
        delta
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        targetRotX,
        4.5,
        delta
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* --- Robot Head Assembly --- */}
      <group ref={headRef} position={[0, 0.5, 0]}>
        {/* Head Outer Shell - Polished White Ceramic */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.75, 48, 48]} />
          <meshPhysicalMaterial
            color="#fdfdfd"
            roughness={0.12}
            metalness={0.08}
            clearcoat={0.9}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Visor Display Screen - Sleek Deep Navy/Obsidian */}
        <mesh position={[0, 0.05, 0.54]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.32, 32]} />
          <meshStandardMaterial
            color="#08101e"
            roughness={0.1}
            metalness={0.8}
          />
        </mesh>

        {/* Futuristic Glowing Eyes - Electric Icy Blue */}
        <group position={[0, 0.06, 0.69]}>
          {/* Left Eye */}
          <mesh ref={leftEyeRef} position={[-0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.045, 0.08, 16, 16]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          {/* Right Eye */}
          <mesh ref={rightEyeRef} position={[0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.045, 0.08, 16, 16]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>

        {/* Minimal Ear/Sensor Nodes */}
        <mesh position={[-0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh position={[0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.2} />
        </mesh>
      </group>

      {/* --- Neck Joint --- */}
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.18, 32]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* --- Shoulders & Upper Body Shell --- */}
      <group position={[0, -0.75, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.7, 36, 24]} scale={[1.3, 0.7, 0.8]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            roughness={0.15}
            metalness={0.1}
            clearcoat={0.7}
          />
        </mesh>
        {/* Center Chest Status Indicator */}
        <mesh position={[0, 0.05, 0.54]}>
          <circleGeometry args={[0.08, 32]} />
          <meshBasicMaterial color="#0070f3" />
        </mesh>
      </group>
    </group>
  );
};
