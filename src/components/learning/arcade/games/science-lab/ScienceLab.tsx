import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Sphere, Cylinder, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FlaskConical, 
  Trophy, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Atom
} from 'lucide-react';
import { GestureGameController } from '../../GestureGameController';
import { GameEndStats } from '@/types/arcadeTypes';

interface ScienceLabProps {
  onGameOver: (stats: GameEndStats) => void;
  onExit: () => void;
}

interface ReactionMission {
  id: string;
  title: string;
  targetDescription: string;
  desiredProduct: string;
  reactantsNeeded: string[];
  explanation: string;
  productColor: string;
}

const MISSIONS: ReactionMission[] = [
  {
    id: 'm1',
    title: 'Water Synthesis',
    targetDescription: 'Combine Hydrogen and Oxygen to form life-giving water molecules.',
    desiredProduct: '2H₂O (Water)',
    reactantsNeeded: ['H₂', 'O₂'],
    explanation: '2H₂ + O₂ → 2H₂O (Highly exothermic combustion creating water).',
    productColor: '#38bdf8'
  },
  {
    id: 'm2',
    title: 'Table Salt Neutralization',
    targetDescription: 'Combine an alkali metal with chlorine gas to form pure sodium chloride.',
    desiredProduct: 'NaCl (Salt)',
    reactantsNeeded: ['Na', 'Cl₂'],
    explanation: '2Na + Cl₂ → 2NaCl (Energetic electron transfer forming ionic crystal).',
    productColor: '#f8fafc'
  },
  {
    id: 'm3',
    title: 'Photosynthesis Reaction',
    targetDescription: 'Synthesize Glucose by bonding carbon dioxide with water in sunlight.',
    desiredProduct: 'C₆H₁₂O₆ (Glucose)',
    reactantsNeeded: ['CO₂', 'H₂O'],
    explanation: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (Endothermic biological solar storage).',
    productColor: '#4ade80'
  },
  {
    id: 'm4',
    title: 'Ammonia Synthesis (Haber Process)',
    targetDescription: 'Bond atmospheric Nitrogen with Hydrogen to manufacture agricultural fertilizer.',
    desiredProduct: '2NH₃ (Ammonia)',
    reactantsNeeded: ['N₂', 'H₂'],
    explanation: 'N₂ + 3H₂ ⇌ 2NH₃ (High-pressure catalytic synthesis).',
    productColor: '#c084fc'
  }
];

const AVAILABLE_REACTANTS = [
  { symbol: 'H₂', name: 'Hydrogen Gas', color: '#67e8f9', type: 'gas' },
  { symbol: 'O₂', name: 'Oxygen Gas', color: '#60a5fa', type: 'gas' },
  { symbol: 'Na', name: 'Sodium Metal', color: '#facc15', type: 'alkali' },
  { symbol: 'Cl₂', name: 'Chlorine Gas', color: '#a3e635', type: 'halogen' },
  { symbol: 'CO₂', name: 'Carbon Dioxide', color: '#cbd5e1', type: 'gas' },
  { symbol: 'H₂O', name: 'Pure Water', color: '#38bdf8', type: 'liquid' },
  { symbol: 'N₂', name: 'Nitrogen Gas', color: '#e879f9', type: 'gas' },
];

// 3D Flask & Particle Simulation
const ReactionVessel: React.FC<{ 
  reactants: string[]; 
  reactionComplete: boolean; 
  productColor: string; 
}> = ({ reactants, reactionComplete, productColor }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const liquidRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.4;
    }
    if (liquidRef.current) {
      const scaleY = THREE.MathUtils.lerp(
        liquidRef.current.scale.y,
        reactants.length === 0 ? 0.2 : reactants.length * 0.55,
        0.05
      );
      liquidRef.current.scale.y = scaleY;
    }
  });

  return (
    <group position={[0, -0.6, 0]}>
      {/* Outer Glass Beaker */}
      <Cylinder args={[1.5, 1.8, 3.2, 32, 1, true]} position={[0, 1.6, 0]}>
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={0.92}
          opacity={0.4}
          transparent
          roughness={0.1}
          ior={1.5}
          thickness={0.5}
        />
      </Cylinder>

      {/* Internal Liquid / Plasma */}
      <Cylinder ref={liquidRef} args={[1.4, 1.7, 1.6, 32]} position={[0, 0.8, 0]}>
        <meshStandardMaterial
          color={reactionComplete ? productColor : reactants.length > 0 ? '#38bdf8' : '#1e293b'}
          emissive={reactionComplete ? productColor : reactants.length > 0 ? '#0284c7' : '#0f172a'}
          emissiveIntensity={reactionComplete ? 0.8 : 0.2}
          roughness={0.3}
          metalness={0.1}
          transparent
          opacity={0.85}
        />
      </Cylinder>

      {/* 3D Floating Reaction Atoms */}
      {reactionComplete && (
        <Float speed={5} rotationIntensity={3} floatIntensity={2}>
          <Sphere args={[0.5, 32, 32]} position={[0, 1.6, 0]}>
            <MeshDistortMaterial
              color={productColor}
              speed={4}
              distort={0.4}
              emissive={productColor}
              emissiveIntensity={0.6}
            />
          </Sphere>
        </Float>
      )}
    </group>
  );
};

export const ScienceLab: React.FC<ScienceLabProps> = ({ onGameOver, onExit }) => {
  const [missionIdx, setMissionIdx] = useState(0);
  const [selectedReactants, setSelectedReactants] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [isReactionComplete, setIsReactionComplete] = useState(false);
  const [timeLeft, setTimeLeft] = useState(90);
  const [isMuted, setIsMuted] = useState(false);
  const [reactionFeedback, setReactionFeedback] = useState<string | null>(null);

  const currentMission = MISSIONS[missionIdx % MISSIONS.length];

  // Synth Audio
  const playSound = useCallback((type: 'pour' | 'boom' | 'bubble') => {
    if (isMuted) return;
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (type === 'boom') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.4);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      } else if (type === 'bubble') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else {
        osc.frequency.setValueAtTime(400, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch {
      // AudioContext unavailable
    }
  }, [isMuted]);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // End Game
  useEffect(() => {
    if (timeLeft === 0) {
      const accuracy = missionIdx > 0 ? 85 : 40;
      let stars: 0 | 1 | 2 | 3 = 1;
      if (score >= 1200) stars = 3;
      else if (score >= 600) stars = 2;

      onGameOver({
        score,
        accuracy,
        durationSeconds: 90 - timeLeft,
        stars,
        levelReached: missionIdx + 1,
        details: { completedSyntheses: missionIdx }
      });
    }
  }, [timeLeft, score, missionIdx, onGameOver]);

  // Add reactant to vessel
  const handleAddReactant = useCallback((sym: string) => {
    if (isReactionComplete) return;
    if (selectedReactants.includes(sym)) return;

    playSound('bubble');
    const updated = [...selectedReactants, sym];
    setSelectedReactants(updated);

    // Check if requirements met
    const needed = currentMission.reactantsNeeded;
    const hasAll = needed.every(r => updated.includes(r));

    if (hasAll && updated.length === needed.length) {
      // Perfect match!
      playSound('boom');
      setIsReactionComplete(true);
      setReactionFeedback(currentMission.explanation);
      setScore(s => s + 350);

      setTimeout(() => {
        setIsReactionComplete(false);
        setSelectedReactants([]);
        setReactionFeedback(null);
        setMissionIdx(m => m + 1);
      }, 2500);
    } else if (updated.length >= needed.length) {
      // Wrong mix
      setReactionFeedback('Incorrect compound mixture! Resetting beaker.');
      setTimeout(() => {
        setSelectedReactants([]);
        setReactionFeedback(null);
      }, 1500);
    }
  }, [currentMission, isReactionComplete, playSound, selectedReactants]);

  return (
    <div className="relative w-full h-[640px] bg-gradient-to-b from-slate-950 via-cyan-950/40 to-slate-950 rounded-3xl border border-cyan-500/20 overflow-hidden flex flex-col p-6 select-none shadow-2xl">
      <GestureGameController
        active={true}
        onPinchSelect={(element) => {
          const reactantSym = element.getAttribute('data-reactant');
          if (reactantSym) {
            handleAddReactant(reactantSym);
          }
          const clearAttr = element.getAttribute('data-clear-vessel');
          if (clearAttr) {
            setSelectedReactants([]);
          }
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Science Lab 3D
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                3D Kinetic Chemistry
              </span>
            </h2>
            <p className="text-xs text-cyan-300/70">Form real compounds using touchless chemical synthesis</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-black/40 rounded-xl border border-white/10">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="font-mono text-base font-bold text-amber-300">{score}</span>
          </div>
          <div className="px-3 py-1.5 bg-black/40 rounded-xl border border-white/10 font-mono text-sm font-semibold text-cyan-200">
            ⏳ {timeLeft}s
          </div>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl transition"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            data-arcade-target="true"
            data-clear-vessel="true"
            onClick={() => setSelectedReactants([])}
            className="p-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl transition"
            title="Empty Beaker"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onExit}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl transition"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Main 3D Simulation & HUD */}
      <div className="flex-1 relative flex items-center justify-between z-10 overflow-hidden my-2">
        {/* Left Mission Card */}
        <div className="w-72 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-4 flex flex-col gap-3 shadow-xl z-20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1">
              <Atom className="w-3.5 h-3.5" /> Mission #{missionIdx + 1}
            </span>
            <span className="text-[11px] text-white/50 font-mono">Formula</span>
          </div>
          <h3 className="text-lg font-bold text-white">{currentMission.title}</h3>
          <p className="text-xs text-white/70 leading-relaxed">{currentMission.targetDescription}</p>

          <div className="mt-2 p-2.5 rounded-xl bg-black/40 border border-cyan-500/30 flex items-center justify-between">
            <span className="text-xs text-white/60">Target:</span>
            <span className="text-sm font-mono font-bold text-cyan-300">{currentMission.desiredProduct}</span>
          </div>

          <div className="mt-1">
            <span className="text-[10px] text-white/50 block mb-1">Reactants in Beaker:</span>
            <div className="flex gap-1.5 min-h-[32px] items-center">
              {selectedReactants.length === 0 ? (
                <span className="text-xs text-white/30 italic">Empty vessel...</span>
              ) : (
                selectedReactants.map((r, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400 text-cyan-200 font-mono font-bold text-xs"
                  >
                    {r}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Center Three.js 3D Reactor */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Canvas camera={{ position: [0, 1, 5], fov: 45 }}>
            <ambientLight intensity={0.7} />
            <pointLight position={[5, 10, 5]} intensity={1.5} color="#38bdf8" />
            <pointLight position={[-5, -5, -5]} intensity={0.5} color="#c084fc" />
            <Suspense fallback={null}>
              <ReactionVessel
                reactants={selectedReactants}
                reactionComplete={isReactionComplete}
                productColor={currentMission.productColor}
              />
            </Suspense>
            <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1} />
          </Canvas>
        </div>

        {/* Right Chemical Elements Shelf */}
        <div className="w-72 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-4 flex flex-col gap-2 shadow-xl z-20">
          <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold mb-1">
            Chemical Reagent Rack
          </span>
          <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-1">
            {AVAILABLE_REACTANTS.map((elem) => {
              const isInVessel = selectedReactants.includes(elem.symbol);
              return (
                <button
                  key={elem.symbol}
                  data-arcade-target="true"
                  data-reactant={elem.symbol}
                  onClick={() => handleAddReactant(elem.symbol)}
                  className={`w-full p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                    isInVessel
                      ? 'bg-cyan-500/30 border-cyan-400 text-white ring-1 ring-cyan-400'
                      : 'bg-white/5 hover:bg-white/15 border-white/10 text-white/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm"
                      style={{ backgroundColor: `${elem.color}25`, color: elem.color }}
                    >
                      {elem.symbol}
                    </span>
                    <div className="text-left">
                      <div className="text-xs font-semibold text-white">{elem.name}</div>
                      <div className="text-[10px] text-white/40 uppercase">{elem.type}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-cyan-400 font-mono">Pinch</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Feedback Banner */}
      <AnimatePresence>
        {reactionFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`absolute bottom-16 left-1/2 -translate-x-1/2 px-6 py-2.5 rounded-2xl text-xs md:text-sm font-semibold z-30 shadow-2xl backdrop-blur-lg border ${
              isReactionComplete
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                : 'bg-rose-500/20 text-rose-200 border-rose-400/50'
            }`}
          >
            {isReactionComplete ? '⚡ Synthesis Complete: ' : '⚠️ Reaction Warning: '}
            {reactionFeedback}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Instructions */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-white/50 z-10">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          Pinch reagents with thumb & index to dispense into 3D reaction vessel
        </span>
        <span>Drag center 3D scene to orbit beaker</span>
      </div>
    </div>
  );
};
