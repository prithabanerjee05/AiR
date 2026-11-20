import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface GestiProps {
  pointerPosition?: { x: number; y: number; isInside: boolean };
  reducedMotion?: boolean;
}

/**
 * Gesti — The AI-Powered Companion for AiR
 *
 * Professional character-grade procedural design:
 * - Perfectly balanced head-to-body proportions (fits comfortably in frame without cropping).
 * - Two large, beautiful, forward-facing expressive cyan eyes with inner pupils and live catchlight reflections.
 * - Gentle smiling face arc and soft friendly cheeks.
 * - Seamless curved head with subtle ear buds and a soft illuminated mini crown antenna.
 * - Articulated sleek neck joint.
 * - Cute compact torso with an illuminated front chest core and two expressive floating arm pods.
 * - Organic, responsive cursor tracking (horizontal tilt/turn, vertical nod/pitch, idle breathing & blinking).
 */
export const Gesti: React.FC<GestiProps> = ({
  pointerPosition,
  reducedMotion = false,
}) => {
  const rootGroupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const neckRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);

  // Eye references for blinking animation (scale.y interpolation)
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);

  // Floating hands/arms for subtle responsiveness
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  // Antenna indicator
  const antennaGlowRef = useRef<THREE.Mesh>(null);

  // Blinking timeline state
  const blinkState = useRef({
    nextBlinkTime: 2.0,
    isBlinking: false,
    blinkProgress: 0,
  });

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // Normalized pointer coordinates (-1 to 1)
    let px = state.pointer.x;
    let py = state.pointer.y;

    if (
      pointerPosition &&
      (Math.abs(pointerPosition.x) > 0.001 || Math.abs(pointerPosition.y) > 0.001)
    ) {
      px = pointerPosition.x;
      py = pointerPosition.y;
    }

    // --- 1. IDLE GENTLE FLOATING & MICRO SWAY ---
    if (rootGroupRef.current) {
      if (!reducedMotion) {
        // Serene sinusoidal floating bob
        const floatY = Math.sin(time * 1.7) * 0.05;
        rootGroupRef.current.position.y = -0.08 + floatY;

        // Subtle inquisitive body lean
        const idleRoll = Math.sin(time * 0.9) * 0.015;
        rootGroupRef.current.rotation.z = THREE.MathUtils.damp(
          rootGroupRef.current.rotation.z,
          idleRoll,
          2.0,
          delta
        );
      } else {
        rootGroupRef.current.position.y = -0.08;
      }
    }

    // --- 2. CURSOR-RESPONSIVE KINEMATICS ---
    if (!reducedMotion) {
      // Clamped rotation targets for Head (primary tracking)
      const targetHeadRotY = THREE.MathUtils.clamp(px * 0.65, -0.55, 0.55);
      const targetHeadRotX = THREE.MathUtils.clamp(-py * 0.45, -0.32, 0.32);
      // Gentle natural head tilt corresponding to horizontal turn
      const targetHeadRotZ = THREE.MathUtils.clamp(-px * 0.12, -0.12, 0.12);

      if (headRef.current) {
        headRef.current.rotation.y = THREE.MathUtils.damp(
          headRef.current.rotation.y,
          targetHeadRotY,
          4.8,
          delta
        );
        headRef.current.rotation.x = THREE.MathUtils.damp(
          headRef.current.rotation.x,
          targetHeadRotX,
          4.8,
          delta
        );
        headRef.current.rotation.z = THREE.MathUtils.damp(
          headRef.current.rotation.z,
          targetHeadRotZ,
          3.6,
          delta
        );
      }

      // Supporting Neck Soft Reaction
      if (neckRef.current) {
        const targetNeckRotY = THREE.MathUtils.clamp(px * 0.28, -0.22, 0.22);
        const targetNeckRotX = THREE.MathUtils.clamp(-py * 0.14, -0.1, 0.1);

        neckRef.current.rotation.y = THREE.MathUtils.damp(
          neckRef.current.rotation.y,
          targetNeckRotY,
          3.5,
          delta
        );
        neckRef.current.rotation.x = THREE.MathUtils.damp(
          neckRef.current.rotation.x,
          targetNeckRotX,
          3.5,
          delta
        );
      }

      // Torso Subtle Counter Reaction
      if (bodyRef.current) {
        const targetBodyRotY = THREE.MathUtils.clamp(px * 0.18, -0.14, 0.14);
        const targetBodyRotX = THREE.MathUtils.clamp(-py * 0.08, -0.06, 0.06);

        bodyRef.current.rotation.y = THREE.MathUtils.damp(
          bodyRef.current.rotation.y,
          targetBodyRotY,
          2.8,
          delta
        );
        bodyRef.current.rotation.x = THREE.MathUtils.damp(
          bodyRef.current.rotation.x,
          targetBodyRotX,
          2.8,
          delta
        );
      }

      // Floating Arm Pods Gentle Motion
      if (leftArmRef.current && rightArmRef.current) {
        const armWave = Math.sin(time * 2.0) * 0.04;
        leftArmRef.current.position.y = 0.02 + armWave;
        rightArmRef.current.position.y = 0.02 - armWave;
        leftArmRef.current.rotation.z = 0.15 + (px > 0 ? px * 0.08 : 0);
        rightArmRef.current.rotation.z = -0.15 + (px < 0 ? px * 0.08 : 0);
      }
    }

    // --- 3. NATURAL EYE BLINKING & GLOW ---
    if (!reducedMotion) {
      if (time > blinkState.current.nextBlinkTime && !blinkState.current.isBlinking) {
        blinkState.current.isBlinking = true;
        blinkState.current.blinkProgress = 0;
      }

      if (blinkState.current.isBlinking) {
        blinkState.current.blinkProgress += delta * 15; // Quick natural blink (~0.14s)
        const scaleY = Math.max(0.06, Math.sin(blinkState.current.blinkProgress * Math.PI));

        if (leftEyeRef.current && rightEyeRef.current) {
          leftEyeRef.current.scale.y = 1 - scaleY * 0.92;
          rightEyeRef.current.scale.y = 1 - scaleY * 0.92;
        }

        if (blinkState.current.blinkProgress >= 1) {
          blinkState.current.isBlinking = false;
          blinkState.current.nextBlinkTime = time + 3.2 + Math.random() * 3.5;
          if (leftEyeRef.current && rightEyeRef.current) {
            leftEyeRef.current.scale.y = 1;
            rightEyeRef.current.scale.y = 1;
          }
        }
      }

      // Antenna beacon soft pulse
      if (antennaGlowRef.current) {
        const pulse = 0.88 + Math.sin(time * 3) * 0.12;
        antennaGlowRef.current.scale.setScalar(pulse);
      }
    }
  });

  return (
    <group ref={rootGroupRef} position={[0, -0.08, 0]}>
      {/* ======================================================== */}
      {/* 1. BALANCED, CHARMING HEAD ASSEMBLY                     */}
      {/* ======================================================== */}
      <group ref={headRef} position={[0, 0.44, 0]}>
        {/* Main Head: Beautiful, smoothly sculpted white ceramic sphere */}
        <mesh castShadow receiveShadow scale={[1.08, 0.98, 1.0]}>
          <sphereGeometry args={[0.66, 64, 48]} />
          <meshPhysicalMaterial
            color="#ffffff"
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.9}
            clearcoatRoughness={0.1}
            reflectivity={0.9}
          />
        </mesh>

        {/* ---------------------------------------------------- */}
        {/* Soft Front Face Visor (Clean, Contoured & Forward)   */}
        {/* ---------------------------------------------------- */}
        <group position={[0, 0.02, 0.46]}>
          {/* -------------------------------------------------- */}
          {/* LARGE GLOSSY BLACK SPHERICAL EYE SOCKETS           */}
          {/* -------------------------------------------------- */}
          {/* Left Large Glossy Black Eye Sphere */}
          <group position={[-0.24, 0.02, 0.22]}>
            <group ref={leftEyeRef}>
              <mesh>
                <sphereGeometry args={[0.165, 48, 48]} />
                <meshPhysicalMaterial
                  color="#050a14"
                  roughness={0.06}
                  metalness={0.2}
                  clearcoat={1.0}
                  clearcoatRoughness={0.05}
                  reflectivity={0.95}
                />
              </mesh>
              {/* Tiny Sky-Blue Pupil (#7DDCFA) */}
              <group position={[0, 0.035, 0.16]}>
                <mesh>
                  <sphereGeometry args={[0.032, 24, 24]} />
                  <meshStandardMaterial
                    color="#7ddcfa"
                    emissive="#7ddcfa"
                    emissiveIntensity={0.4}
                    roughness={0.2}
                  />
                </mesh>
                {/* Subtle White Highlight */}
                <mesh position={[0.01, 0.01, 0.024]}>
                  <sphereGeometry args={[0.009, 16, 16]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            </group>
          </group>

          {/* Right Large Glossy Black Eye Sphere */}
          <group position={[0.24, 0.02, 0.22]}>
            <group ref={rightEyeRef}>
              <mesh>
                <sphereGeometry args={[0.165, 48, 48]} />
                <meshPhysicalMaterial
                  color="#050a14"
                  roughness={0.06}
                  metalness={0.2}
                  clearcoat={1.0}
                  clearcoatRoughness={0.05}
                  reflectivity={0.95}
                />
              </mesh>
              {/* Tiny Sky-Blue Pupil (#7DDCFA) */}
              <group position={[0, 0.035, 0.16]}>
                <mesh>
                  <sphereGeometry args={[0.032, 24, 24]} />
                  <meshStandardMaterial
                    color="#7ddcfa"
                    emissive="#7ddcfa"
                    emissiveIntensity={0.4}
                    roughness={0.2}
                  />
                </mesh>
                {/* Subtle White Highlight */}
                <mesh position={[0.01, 0.01, 0.024]}>
                  <sphereGeometry args={[0.009, 16, 16]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* ---------------------------------------------------- */}
        {/* Soft, Streamlined Side Ear Nodes                     */}
        {/* ---------------------------------------------------- */}
        {/* Left Ear */}
        <group position={[-0.72, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.15, 0.07, 32]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.18} clearcoat={0.7} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <ringGeometry args={[0.05, 0.1, 24]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
          </mesh>
        </group>

        {/* Right Ear */}
        <group position={[0.72, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.15, 0.07, 32]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.18} clearcoat={0.7} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <ringGeometry args={[0.05, 0.1, 24]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
          </mesh>
        </group>

        {/* ---------------------------------------------------- */}
        {/* Cute Miniature Crown Beacon                          */}
        {/* ---------------------------------------------------- */}
        <group position={[0, 0.68, -0.02]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.07, 0.035, 20]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.045, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.8} />
          </mesh>
          <mesh ref={antennaGlowRef} position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.036, 20, 20]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      </group>

      {/* ======================================================== */}
      {/* 2. ELEGANT CONNECTING NECK                               */}
      {/* ======================================================== */}
      <group ref={neckRef} position={[0, -0.16, 0]}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.2, 0.12, 32]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.7} />
        </mesh>
        {/* Icy Blue Inner Glow Ring */}
        <mesh position={[0, 0, 0]}>
          <torusGeometry args={[0.185, 0.014, 16, 32]} />
          <meshBasicMaterial color="#00b4d8" transparent opacity={0.7} />
        </mesh>
      </group>

      {/* ======================================================== */}
      {/* 3. COMPACT, STREAMLINED COMPANION BODY                   */}
      {/* ======================================================== */}
      <group ref={bodyRef} position={[0, -0.58, 0]}>
        {/* Smooth Torso Shell: Ergonomic, rounded companion form */}
        <mesh castShadow receiveShadow scale={[1.05, 0.94, 0.9]}>
          <sphereGeometry args={[0.55, 48, 36]} />
          <meshPhysicalMaterial
            color="#ffffff"
            roughness={0.15}
            metalness={0.04}
            clearcoat={0.9}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Soft Icy-Blue Front Chest Plate */}
        <mesh position={[0, 0.03, 0.32]} scale={[0.78, 0.72, 0.32]}>
          <sphereGeometry args={[0.45, 32, 24]} />
          <meshStandardMaterial color="#f0f7fe" roughness={0.25} metalness={0.05} />
        </mesh>

        {/* Central Heart Light (AI Status Core) */}
        <group position={[0, 0.06, 0.47]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.055, 0.082, 32]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.052, 32]} />
            <meshBasicMaterial color="#0070f3" />
          </mesh>
        </group>

        {/* ---------------------------------------------------- */}
        {/* Charming Floating Arm Pods                           */}
        {/* ---------------------------------------------------- */}
        {/* Left Floating Arm */}
        <group ref={leftArmRef} position={[-0.64, 0.02, 0]}>
          <mesh scale={[0.55, 1.1, 0.55]}>
            <sphereGeometry args={[0.18, 24, 20]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.16} clearcoat={0.8} />
          </mesh>
          <mesh position={[0, -0.16, 0]} scale={[0.5, 0.5, 0.5]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.65} />
          </mesh>
        </group>

        {/* Right Floating Arm */}
        <group ref={rightArmRef} position={[0.64, 0.02, 0]}>
          <mesh scale={[0.55, 1.1, 0.55]}>
            <sphereGeometry args={[0.18, 24, 20]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.16} clearcoat={0.8} />
          </mesh>
          <mesh position={[0, -0.16, 0]} scale={[0.5, 0.5, 0.5]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.65} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
