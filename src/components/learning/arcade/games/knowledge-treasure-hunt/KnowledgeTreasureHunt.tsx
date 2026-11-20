import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Box, Sphere, Cylinder, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Compass, 
  Trophy, 
  Volume2, 
  VolumeX, 
  Key, 
  Sparkles, 
  MapPin,
  ShieldCheck
} from 'lucide-react';
import { GestureGameController } from '../../GestureGameController';
import { GameEndStats } from '@/types/arcadeTypes';

interface KnowledgeTreasureHuntProps {
  onGameOver: (stats: GameEndStats) => void;
  onExit: () => void;
}

interface ExpeditionStage {
  id: string;
  stageName: string;
  islandBiome: string;
  question: string;
  options: string[];
  correctIndex: number;
  triviaFact: string;
  chestColor: string;
}

const EXPEDITION_STAGES: ExpeditionStage[] = [
  {
    id: 's1',
    stageName: 'Ancient Citadel of Alexandria',
    islandBiome: 'Golden Desert Oasis',
    question: 'Which legendary scholar calculated the Earth circumference using shadows in wells?',
    options: ['Archimedes', 'Eratosthenes', 'Pythagoras', 'Aristotle'],
    correctIndex: 1,
    triviaFact: 'Eratosthenes calculated Earth circumference to within 2% accuracy in 240 BCE!',
    chestColor: '#f59e0b'
  },
  {
    id: 's2',
    stageName: 'Submerged Mariana Trench',
    islandBiome: 'Abyssal Bioluminescence',
    question: 'What is the deepest known point on Earth, plunging nearly 11,000 meters down?',
    options: ['Java Trench', 'Puerto Rico Trench', 'Challenger Deep', 'Tonga Trench'],
    correctIndex: 2,
    triviaFact: 'Challenger Deep is deeper than Mount Everest is tall!',
    chestColor: '#06b6d4'
  },
  {
    id: 's3',
    stageName: 'Olympus Mons Ridge',
    islandBiome: 'Martian Volcanic Plateau',
    question: 'Olympus Mons is the largest shield volcano in the Solar System. On which planet is it located?',
    options: ['Venus', 'Mars', 'Mercury', 'Jupiter'],
    correctIndex: 1,
    triviaFact: 'Olympus Mons stands 22 kilometers high, nearly triple the height of Everest!',
    chestColor: '#f43f5e'
  },
  {
    id: 's4',
    stageName: 'The Quantum Realm Vault',
    islandBiome: 'Subatomic Lattice Matrix',
    question: 'Which fundamental principle states that position and momentum cannot both be precisely known?',
    options: ['Heisenberg Uncertainty', 'Pauli Exclusion', 'Planck Hypothesis', 'Newton Third Law'],
    correctIndex: 0,
    triviaFact: 'Werner Heisenberg formulated this in 1927, forever transforming modern quantum physics.',
    chestColor: '#a855f7'
  }
];

// 3D Treasure Island & Glowing Gatekeeper Chest
const ExpeditionScene: React.FC<{ 
  chestOpened: boolean; 
  chestColor: string; 
}> = ({ chestOpened, chestColor }) => {
  const chestRef = useRef<THREE.Group>(null);
  const islandRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (islandRef.current) {
      islandRef.current.rotation.y = state.clock.getElapsedTime() * 0.15;
    }
  });

  return (
    <group ref={islandRef} position={[0, -0.6, 0]}>
      {/* Floating Island Base */}
      <Cylinder args={[3.2, 1.8, 1.2, 32]} position={[0, -0.6, 0]}>
        <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.2} />
      </Cylinder>

      {/* Floating Crystals / Runes */}
      <Float speed={2} rotationIntensity={1} floatIntensity={1}>
        <Sphere args={[0.3, 16, 16]} position={[-2, 1, 1]}>
          <MeshWobbleMaterial color={chestColor} factor={0.6} speed={2} emissive={chestColor} emissiveIntensity={0.6} />
        </Sphere>
        <Sphere args={[0.25, 16, 16]} position={[2.2, 1.2, -1]}>
          <MeshWobbleMaterial color={chestColor} factor={0.6} speed={2} emissive={chestColor} emissiveIntensity={0.6} />
        </Sphere>
      </Float>

      {/* Gatekeeper Treasure Chest */}
      <group ref={chestRef} position={[0, 0.4, 0]}>
        {/* Chest Lower Box */}
        <Box args={[1.4, 0.8, 1]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
        </Box>
        {/* Chest Glowing Lid */}
        <Box 
          args={[1.42, 0.35, 1.02]} 
          position={[0, chestOpened ? 0.8 : 0.45, chestOpened ? -0.3 : 0]} 
          rotation={[chestOpened ? -0.8 : 0, 0, 0]}
        >
          <meshStandardMaterial 
            color={chestColor} 
            emissive={chestColor} 
            emissiveIntensity={chestOpened ? 0.9 : 0.4} 
          />
        </Box>
        {/* Keyhole Gem */}
        <Sphere args={[0.12, 16, 16]} position={[0, 0.05, 0.52]}>
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={1} />
        </Sphere>
      </group>
    </group>
  );
};

export const KnowledgeTreasureHunt: React.FC<KnowledgeTreasureHuntProps> = ({ onGameOver, onExit }) => {
  const [stageIdx, setStageIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chestOpened, setChestOpened] = useState(false);
  const [selectedOptIdx, setSelectedOptIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [keysFound, setKeysFound] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [isMuted, setIsMuted] = useState(false);

  const currentStage = EXPEDITION_STAGES[stageIdx % EXPEDITION_STAGES.length];

  // Synth Audio
  const playSound = useCallback((type: 'chest' | 'wrong' | 'key') => {
    if (isMuted) return;
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (type === 'chest') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(750, now + 0.3);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      } else if (type === 'wrong') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.frequency.setValueAtTime(587.33, now);
        gain.gain.setValueAtTime(0.12, now);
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
    if (timeLeft === 0 || keysFound === EXPEDITION_STAGES.length) {
      let stars: 0 | 1 | 2 | 3 = 1;
      if (score >= 1200 && keysFound >= 3) stars = 3;
      else if (score >= 600 || keysFound >= 2) stars = 2;

      onGameOver({
        score,
        accuracy: Math.round((keysFound / (stageIdx + 1)) * 100),
        durationSeconds: 120 - timeLeft,
        stars,
        levelReached: stageIdx + 1,
        details: { artifactsRecovered: keysFound }
      });
    }
  }, [timeLeft, keysFound, score, stageIdx, onGameOver]);

  // Answer Selection
  const handleAnswer = useCallback((idx: number) => {
    if (feedback !== null) return;
    setSelectedOptIdx(idx);

    if (idx === currentStage.correctIndex) {
      playSound('chest');
      setFeedback('correct');
      setChestOpened(true);
      setKeysFound(k => k + 1);
      setScore(s => s + 400);

      setTimeout(() => {
        setChestOpened(false);
        setFeedback(null);
        setSelectedOptIdx(null);
        setStageIdx(st => st + 1);
      }, 2400);
    } else {
      playSound('wrong');
      setFeedback('wrong');
      setTimeout(() => {
        setFeedback(null);
        setSelectedOptIdx(null);
      }, 1200);
    }
  }, [currentStage, feedback, playSound]);

  return (
    <div className="relative w-full h-[640px] bg-gradient-to-b from-slate-950 via-amber-950/30 to-slate-950 rounded-3xl border border-amber-500/20 overflow-hidden flex flex-col p-6 select-none shadow-2xl">
      <GestureGameController
        active={true}
        onPinchSelect={(element) => {
          const optIdxStr = element.getAttribute('data-stage-opt');
          if (optIdxStr !== null) {
            handleAnswer(parseInt(optIdxStr, 10));
          }
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Knowledge Treasure Hunt 3D
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                3D World Expedition
              </span>
            </h2>
            <p className="text-xs text-amber-300/70">Solve gatekeeper riddles to open mythic relic chests</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-black/40 rounded-xl border border-white/10">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="font-mono text-base font-bold text-amber-300">{score}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-black/40 rounded-xl border border-white/10">
            <Key className="w-4 h-4 text-amber-300" />
            <span className="text-xs text-amber-200">
              Artifacts: <strong className="text-white">{keysFound}</strong> / {EXPEDITION_STAGES.length}
            </span>
          </div>
          <div className="px-3 py-1.5 bg-black/40 rounded-xl border border-white/10 font-mono text-sm font-semibold text-amber-200">
            ⏳ {timeLeft}s
          </div>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl transition"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onExit}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl transition"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Main 3D Expedition Stage */}
      <div className="flex-1 relative flex flex-col justify-between z-10 my-2">
        {/* Stage & Biome Marker */}
        <div className="flex items-center justify-between w-full max-w-xl mx-auto bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 px-4 py-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-white">{currentStage.stageName}</span>
          </div>
          <span className="text-[11px] text-amber-300/80 font-mono">
            {currentStage.islandBiome}
          </span>
        </div>

        {/* 3D Floating Expedition Chest */}
        <div className="absolute inset-0 flex items-center justify-center -z-0">
          <Canvas camera={{ position: [0, 2, 5], fov: 45 }}>
            <ambientLight intensity={0.8} />
            <pointLight position={[5, 10, 5]} intensity={1.5} color="#f59e0b" />
            <pointLight position={[-5, 5, -5]} intensity={0.6} color="#38bdf8" />
            <Suspense fallback={null}>
              <ExpeditionScene
                chestOpened={chestOpened}
                chestColor={currentStage.chestColor}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* Bottom Question & Key Gate */}
        <div className="w-full max-w-2xl mx-auto bg-slate-900/85 backdrop-blur-md rounded-2xl border border-white/15 p-5 shadow-2xl flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" /> Gatekeeper Relic Trial
          </div>
          <h4 className="text-sm md:text-base font-bold text-white leading-snug">
            {currentStage.question}
          </h4>

          {/* 4 Multi-choice options */}
          <div className="grid grid-cols-2 gap-2.5">
            {currentStage.options.map((opt, i) => {
              const isSelected = selectedOptIdx === i;
              const isCorrect = i === currentStage.correctIndex;

              let style = 'bg-white/5 hover:bg-amber-500/20 border-white/10 hover:border-amber-400/50 text-white';
              if (feedback && isSelected) {
                style = isCorrect
                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
                  : 'bg-rose-500/30 border-rose-400 text-rose-200';
              } else if (feedback && isCorrect) {
                style = 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300';
              }

              return (
                <button
                  key={i}
                  data-arcade-target="true"
                  data-stage-opt={i}
                  onClick={() => handleAnswer(i)}
                  className={`p-3 rounded-xl border text-xs md:text-sm font-medium flex items-center justify-between transition-all cursor-pointer ${style}`}
                >
                  <span>{opt}</span>
                  <span className="text-[10px] text-amber-400/80 font-mono">Pinch</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Trivia Feedback */}
      <AnimatePresence>
        {feedback === 'correct' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 max-w-lg w-full px-5 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/60 backdrop-blur-xl text-emerald-200 text-xs md:text-sm text-center shadow-2xl z-30 flex items-center gap-2 justify-center"
          >
            <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <span><strong>Relic Unlocked!</strong> {currentStage.triviaFact}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-white/50 z-10">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          Point fingertip at key answer and pinch thumb + index to unlock relic
        </span>
        <span>Stage {stageIdx + 1} of {EXPEDITION_STAGES.length}</span>
      </div>
    </div>
  );
};
