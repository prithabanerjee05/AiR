import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Layers, 
  Award 
} from 'lucide-react';
import { GestureGameController } from '../../GestureGameController';
import { GameEndStats } from '@/types/arcadeTypes';

interface MemoryMatchProps {
  onGameOver: (stats: GameEndStats) => void;
  onExit: () => void;
}

interface CardPair {
  id: string;
  pairId: string;
  type: 'concept' | 'match';
  label: string;
  subtext: string;
  category: 'Chemistry' | 'Physics' | 'Math' | 'Astronomy';
  color: string;
}

const CARDS_POOL: Omit<CardPair, 'id'>[] = [
  // Chemistry
  { pairId: 'chem1', type: 'concept', label: 'Au', subtext: 'Element Symbol', category: 'Chemistry', color: 'from-amber-500/20 to-yellow-500/30' },
  { pairId: 'chem1', type: 'match', label: 'Gold', subtext: 'Atomic Number 79', category: 'Chemistry', color: 'from-amber-500/20 to-yellow-500/30' },
  { pairId: 'chem2', type: 'concept', label: 'NaCl', subtext: 'Compound', category: 'Chemistry', color: 'from-sky-500/20 to-blue-500/30' },
  { pairId: 'chem2', type: 'match', label: 'Table Salt', subtext: 'Sodium Chloride', category: 'Chemistry', color: 'from-sky-500/20 to-blue-500/30' },

  // Physics
  { pairId: 'phys1', type: 'concept', label: 'E = mc²', subtext: 'Mass-Energy', category: 'Physics', color: 'from-rose-500/20 to-pink-500/30' },
  { pairId: 'phys1', type: 'match', label: 'Einstein', subtext: 'Special Relativity', category: 'Physics', color: 'from-rose-500/20 to-pink-500/30' },
  { pairId: 'phys2', type: 'concept', label: 'c ≈ 3×10⁸', subtext: 'Universal Constant', category: 'Physics', color: 'from-purple-500/20 to-violet-500/30' },
  { pairId: 'phys2', type: 'match', label: 'Speed of Light', subtext: 'Vacuum Velocity', category: 'Physics', color: 'from-purple-500/20 to-violet-500/30' },

  // Math
  { pairId: 'math1', type: 'concept', label: 'π ≈ 3.14159', subtext: 'Transcendental', category: 'Math', color: 'from-emerald-500/20 to-teal-500/30' },
  { pairId: 'math1', type: 'match', label: 'Pi', subtext: 'Circle Circumference/Diameter', category: 'Math', color: 'from-emerald-500/20 to-teal-500/30' },
  { pairId: 'math2', type: 'concept', label: 'a² + b² = c²', subtext: 'Right Triangle', category: 'Math', color: 'from-indigo-500/20 to-cyan-500/30' },
  { pairId: 'math2', type: 'match', label: 'Pythagoras', subtext: 'Hypotenuse Theorem', category: 'Math', color: 'from-indigo-500/20 to-cyan-500/30' },
];

export const MemoryMatch: React.FC<MemoryMatchProps> = ({ onGameOver, onExit }) => {
  const [cards, setCards] = useState<CardPair[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [isMuted, setIsMuted] = useState(false);

  // Initialize deck shuffled
  const initializeDeck = useCallback(() => {
    const deck: CardPair[] = CARDS_POOL.map((item, idx) => ({
      ...item,
      id: `card_${idx}_${Math.random().toString(36).substring(2, 6)}`
    }));
    // Fisher-Yates shuffle
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    setCards(deck);
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
  }, []);

  useEffect(() => {
    initializeDeck();
  }, [initializeDeck]);

  // Audio synthesis
  const playSound = useCallback((type: 'flip' | 'match' | 'mismatch') => {
    if (isMuted) return;
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (type === 'match') {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.2);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === 'mismatch') {
        osc.frequency.setValueAtTime(220, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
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

  // Check Game Over
  useEffect(() => {
    const totalPairs = CARDS_POOL.length / 2;
    const isCompleted = matchedPairIds.length === totalPairs && totalPairs > 0;

    if (isCompleted || timeLeft === 0) {
      const accuracy = moves > 0 ? Math.min(100, Math.round((totalPairs / moves) * 100)) : 0;
      let stars: 0 | 1 | 2 | 3 = 1;
      if (score >= 1200 && moves <= 10) stars = 3;
      else if (score >= 600 || moves <= 16) stars = 2;

      onGameOver({
        score,
        accuracy,
        durationSeconds: 120 - timeLeft,
        stars,
        levelReached: matchedPairIds.length,
        details: { pairsMatched: matchedPairIds.length, totalMoves: moves }
      });
    }
  }, [matchedPairIds, timeLeft, moves, score, onGameOver]);

  // Handle Card Click / Pinch
  const handleCardClick = useCallback((cardId: string) => {
    if (isLocked) return;
    if (flippedIds.includes(cardId)) return;

    const clickedCard = cards.find(c => c.id === cardId);
    if (!clickedCard || matchedPairIds.includes(clickedCard.pairId)) return;

    playSound('flip');

    if (flippedIds.length === 0) {
      setFlippedIds([cardId]);
    } else if (flippedIds.length === 1) {
      const firstCardId = flippedIds[0];
      const firstCard = cards.find(c => c.id === firstCardId);
      setFlippedIds([firstCardId, cardId]);
      setMoves(m => m + 1);

      if (firstCard && firstCard.pairId === clickedCard.pairId) {
        // Matched!
        playSound('match');
        setIsLocked(true);
        setTimeout(() => {
          setMatchedPairIds(prev => [...prev, firstCard.pairId]);
          setFlippedIds([]);
          setScore(s => s + 250);
          setIsLocked(false);
        }, 600);
      } else {
        // Mismatch
        playSound('mismatch');
        setIsLocked(true);
        setTimeout(() => {
          setFlippedIds([]);
          setIsLocked(false);
        }, 1100);
      }
    }
  }, [cards, flippedIds, isLocked, matchedPairIds, playSound]);

  return (
    <div className="relative w-full h-[640px] bg-gradient-to-b from-slate-950 via-teal-950/30 to-slate-950 rounded-3xl border border-teal-500/20 overflow-hidden flex flex-col p-6 select-none shadow-2xl">
      <GestureGameController
        active={true}
        onPinchSelect={(element) => {
          const cardId = element.getAttribute('data-card-id');
          if (cardId) {
            handleCardClick(cardId);
          }
        }}
      />

      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-300">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Memory Match
              <span className="text-xs px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                2D Associative
              </span>
            </h2>
            <p className="text-xs text-teal-300/70">Connect scientific formulas, elements, and laws</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-black/40 rounded-xl border border-white/10">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="font-mono text-base font-bold text-amber-300">{score}</span>
          </div>
          <div className="px-3 py-1.5 bg-black/40 rounded-xl border border-white/10 text-xs text-teal-200">
            Moves: <span className="font-mono font-bold text-white">{moves}</span>
          </div>
          <div className="px-3 py-1.5 bg-black/40 rounded-xl border border-white/10 font-mono text-sm font-semibold text-teal-200">
            ⏳ {timeLeft}s
          </div>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl transition"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={initializeDeck}
            className="p-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl transition"
            title="Reshuffle Deck"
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

      {/* Main Grid Area */}
      <div className="flex-1 flex items-center justify-center p-2 z-10">
        <div className="grid grid-cols-4 md:grid-cols-6 gap-3 max-w-4xl w-full">
          {cards.map((card) => {
            const isFlipped = flippedIds.includes(card.id) || matchedPairIds.includes(card.pairId);
            const isMatched = matchedPairIds.includes(card.pairId);

            return (
              <motion.div
                key={card.id}
                data-arcade-target="true"
                data-card-id={card.id}
                onClick={() => handleCardClick(card.id)}
                whileHover={!isFlipped ? { scale: 1.05 } : {}}
                whileTap={!isFlipped ? { scale: 0.95 } : {}}
                className={`relative h-28 md:h-32 rounded-2xl cursor-pointer perspective-1000 transition-all select-none ${
                  isMatched ? 'opacity-60 ring-2 ring-emerald-400/50' : ''
                }`}
              >
                <div
                  className={`w-full h-full rounded-2xl transition-transform duration-500 transform-style-3d border ${
                    isFlipped ? 'rotate-y-180' : ''
                  } ${
                    isFlipped
                      ? `bg-gradient-to-br ${card.color} border-white/30 shadow-lg`
                      : 'bg-white/10 hover:bg-teal-500/20 border-white/20 shadow-md'
                  }`}
                >
                  {/* Card Front (Face-Down) */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center backface-hidden p-2 text-center">
                    <Sparkles className="w-6 h-6 text-teal-300/40 mb-1" />
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Pinch</span>
                  </div>

                  {/* Card Back (Face-Up) */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center backface-hidden rotate-y-180 p-2 text-center">
                    <span className="text-[9px] uppercase tracking-wider text-white/60 mb-0.5">
                      {card.category}
                    </span>
                    <span className="text-sm md:text-base font-bold text-white font-mono leading-tight px-1 line-clamp-2">
                      {card.label}
                    </span>
                    <span className="text-[10px] text-teal-200/80 mt-1 line-clamp-1">
                      {card.subtext}
                    </span>
                    {isMatched && (
                      <span className="absolute top-1 right-1 text-emerald-400">
                        <Award className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Progress Footer */}
      <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/50 z-10">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
          Pinch thumb + index over any card to reveal scientific concepts
        </span>
        <span>
          Matched: <strong className="text-teal-300">{matchedPairIds.length}</strong> / {CARDS_POOL.length / 2} pairs
        </span>
      </div>
    </div>
  );
};
