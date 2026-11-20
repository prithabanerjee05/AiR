import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars } from '@react-three/drei';
import * as THREE from 'three';
import {
  Trophy,
  Clock,
  Globe,
} from 'lucide-react';
import { GestureGameController } from '../../GestureGameController';
import { Button, Badge } from '@/components/ui';

interface SpaceQuestProps {
  onGameOver: (scoreOrStats: any, accuracy?: number, stars?: number) => void;
  onExit: () => void;
}

interface PlanetTarget {
  id: string;
  name: string;
  color: string;
  size: number;
  position: [number, number, number];
  isCorrect: boolean;
}

// 3D Interactive Planet mesh inside Canvas
const PlanetMesh: React.FC<{
  planet: PlanetTarget;
  isHovered: boolean;
  onSelect: () => void;
}> = ({ planet, isHovered, onSelect }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.4;
      if (isHovered) {
        meshRef.current.rotation.x += delta * 0.5;
      }
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.6} floatIntensity={0.8}>
      <mesh
        ref={meshRef}
        position={planet.position}
        onClick={onSelect}
        scale={isHovered ? 1.25 : 1}
      >
        <sphereGeometry args={[planet.size, 32, 32]} />
        <meshStandardMaterial
          color={planet.color}
          roughness={0.4}
          metalness={0.2}
          emissive={planet.color}
          emissiveIntensity={isHovered ? 0.6 : 0.15}
        />
      </mesh>
    </Float>
  );
};

export const SpaceQuest: React.FC<SpaceQuestProps> = ({ onGameOver, onExit }) => {
  const [level, setLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(50);
  const [hoveredPlanetId, setHoveredPlanetId] = useState<string | null>(null);

  // Astronomy Challenge Questions
  const challenges = [
    {
      question: 'Which is the largest planet in our solar system?',
      targetName: 'Jupiter',
      clue: 'Has a Great Red Spot storm larger than Earth!',
    },
    {
      question: 'Which terrestrial planet is known as the "Red Planet"?',
      targetName: 'Mars',
      clue: 'Rich in iron oxide rust across its surface.',
    },
    {
      question: 'Which blue planet is famous for its bright ice rings?',
      targetName: 'Saturn',
      clue: 'Surrounded by thousands of thin ringlets of ice.',
    },
    {
      question: 'Which planet is closest to the Sun?',
      targetName: 'Mercury',
      clue: 'Smallest planet with cratered rocky surface.',
    },
  ];

  const currentChallenge = challenges[(level - 1) % challenges.length];

  const planets: PlanetTarget[] = [
    {
      id: 'planet-jupiter',
      name: 'Jupiter',
      color: '#fb923c',
      size: 1.1,
      position: [-2.6, 0.4, 0],
      isCorrect: currentChallenge.targetName === 'Jupiter',
    },
    {
      id: 'planet-mars',
      name: 'Mars',
      color: '#ef4444',
      size: 0.75,
      position: [0, 1.2, 0],
      isCorrect: currentChallenge.targetName === 'Mars',
    },
    {
      id: 'planet-saturn',
      name: 'Saturn',
      color: '#eab308',
      size: 0.95,
      position: [2.5, 0.2, 0],
      isCorrect: currentChallenge.targetName === 'Saturn',
    },
    {
      id: 'planet-mercury',
      name: 'Mercury',
      color: '#94a3b8',
      size: 0.6,
      position: [-0.2, -1.3, 0],
      isCorrect: currentChallenge.targetName === 'Mercury',
    },
  ];

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [score, hits, misses]);

  const finishGame = () => {
    const total = hits + misses || 1;
    const accuracy = Math.round((hits / total) * 100);
    const stars = score >= 300 ? 3 : score >= 150 ? 2 : 1;
    onGameOver(score, accuracy, stars);
  };

  const handleSelectPlanet = (planet: PlanetTarget) => {
    if (planet.isCorrect) {
      setScore((s) => s + 100);
      setHits((h) => h + 1);
      if (level < 4) {
        setLevel((l) => l + 1);
      } else {
        finishGame();
      }
    } else {
      setScore((s) => Math.max(0, s - 25));
      setMisses((m) => m + 1);
    }
  };

  // Map 2D screen gestures to 3D planet target selection
  const handlePinchHit = (targetId: string) => {
    const p = planets.find((x) => x.id === targetId);
    if (p) handleSelectPlanet(p);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto min-h-[580px] rounded-3xl bg-slate-950 text-white overflow-hidden border border-purple-500/30 shadow-2xl flex flex-col justify-between p-6">
      {/* 1. Touchless Gesture Controller */}
      <GestureGameController
        interactiveSelector="[data-arcade-target]"
        onPinchHit={handlePinchHit}
      />

      {/* 2. Top HUD Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 z-20">
        <div className="flex items-center gap-3">
          <Badge variant="accent" className="bg-purple-500/20 text-purple-300 border-purple-500/40">
            <Globe className="w-3.5 h-3.5 mr-1" />
            Stage {level} / 4 Orbit
          </Badge>
          <span className="text-xs text-slate-400 font-mono">
            {currentChallenge.clue}
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold">
            <Trophy className="w-4 h-4" />
            <span>{score} pts</span>
          </div>
          <div className="flex items-center gap-1.5 text-purple-300 font-bold bg-purple-950 px-3 py-1 rounded-xl border border-purple-800">
            <Clock className="w-3.5 h-3.5" />
            <span>{secondsRemaining}s</span>
          </div>
        </div>
      </div>

      {/* 3. Center Question Prompt */}
      <div className="my-2 z-20 text-center max-w-lg mx-auto p-4 rounded-2xl bg-slate-900/80 border border-purple-500/40 backdrop-blur-md">
        <h2 className="text-base sm:text-lg font-bold text-purple-100 font-display">
          {currentChallenge.question}
        </h2>
        <p className="text-xs text-purple-300/80 mt-1">
          Pinch the 3D planet in orbit or tap its radar beacon below
        </p>
      </div>

      {/* 4. 3D WebGL Space Environment */}
      <div className="relative flex-1 min-h-[320px] rounded-2xl overflow-hidden my-2 border border-white/5">
        <Canvas camera={{ position: [0, 0, 5.5], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1.5} />
          <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />

          {planets.map((p) => (
            <PlanetMesh
              key={p.id}
              planet={p}
              isHovered={hoveredPlanetId === p.id}
              onSelect={() => handleSelectPlanet(p)}
            />
          ))}
        </Canvas>

        {/* 2D Touchless Overlay Beacons for Gesture Controller Hit-Testing */}
        <div className="absolute inset-0 pointer-events-auto flex items-center justify-around p-4 z-10">
          {planets.map((p) => (
            <button
              key={p.id}
              data-arcade-target={p.id}
              onClick={() => handleSelectPlanet(p)}
              onMouseEnter={() => setHoveredPlanetId(p.id)}
              onMouseLeave={() => setHoveredPlanetId(null)}
              className="px-4 py-2 rounded-xl bg-slate-900/90 border border-purple-500/50 text-xs font-mono font-bold text-white hover:border-purple-300 hover:scale-105 transition-all shadow-lg cursor-pointer"
            >
              <div
                className="w-3 h-3 rounded-full mb-1 mx-auto"
                style={{ backgroundColor: p.color }}
              />
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Bottom Controls Bar */}
      <div className="flex items-center justify-between border-t border-white/10 pt-4 z-20 text-xs">
        <div className="text-slate-400 font-mono">
          SPACE QUEST 3D • ORBITAL RECOGNITION
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={finishGame}
            className="border-white/20 text-white hover:bg-white/10"
          >
            End Mission
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onExit}
            className="border-white/20 text-white hover:bg-white/10"
          >
            Exit Arcade
          </Button>
        </div>
      </div>
    </div>
  );
};
