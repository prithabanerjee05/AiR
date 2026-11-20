import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Clock,
  Zap,
  Target,
} from 'lucide-react';
import { GestureGameController } from '../../GestureGameController';
import { Button, Badge } from '@/components/ui';

interface MathBlasterProps {
  onGameOver: (scoreOrStats: any, accuracy?: number, stars?: number) => void;
  onExit: () => void;
}

interface TargetBubble {
  id: string;
  value: number;
  isCorrect: boolean;
  xPercent: number; // 10..90
  yPercent: number; // 20..80
  color: string;
}

export const MathBlaster: React.FC<MathBlasterProps> = ({ onGameOver, onExit }) => {
  const [level, setLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(45);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [streak, setStreak] = useState<number>(0);

  // Current problem
  const [expressionText, setExpressionText] = useState<string>('7 + 8 = ?');
  const [, setCorrectAnswer] = useState<number>(15);
  const [bubbles, setBubbles] = useState<TargetBubble[]>([]);
  const [blastFeedback, setBlastFeedback] = useState<{ text: string; isCorrect: boolean } | null>(
    null
  );

  const colors = [
    'from-sky-500 to-blue-600',
    'from-emerald-500 to-teal-600',
    'from-purple-500 to-indigo-600',
    'from-amber-500 to-orange-600',
  ];

  // Generate arithmetic question
  const generateQuestion = (currentLevel: number) => {
    let a = 0,
      b = 0,
      op = '+',
      ans = 0;
    if (currentLevel === 1) {
      a = Math.floor(Math.random() * 12) + 1;
      b = Math.floor(Math.random() * 12) + 1;
      op = Math.random() > 0.5 ? '+' : '-';
      if (op === '-' && b > a) [a, b] = [b, a];
      ans = op === '+' ? a + b : a - b;
    } else if (currentLevel === 2) {
      a = Math.floor(Math.random() * 9) + 2;
      b = Math.floor(Math.random() * 9) + 2;
      op = '×';
      ans = a * b;
    } else {
      b = Math.floor(Math.random() * 8) + 2;
      ans = Math.floor(Math.random() * 10) + 1;
      a = b * ans;
      op = '÷';
    }

    setExpressionText(`${a} ${op} ${b} = ?`);
    setCorrectAnswer(ans);

    // Generate 4 candidate bubbles
    const distractors = new Set<number>();
    while (distractors.size < 3) {
      const delta = (Math.floor(Math.random() * 5) + 1) * (Math.random() > 0.5 ? 1 : -1);
      const fake = Math.max(1, ans + delta);
      if (fake !== ans) distractors.add(fake);
    }

    const candidateValues = [ans, ...Array.from(distractors)].sort(() => Math.random() - 0.5);

    const positions = [
      { x: 20, y: 35 },
      { x: 75, y: 35 },
      { x: 30, y: 70 },
      { x: 70, y: 70 },
    ].sort(() => Math.random() - 0.5);

    const newBubbles: TargetBubble[] = candidateValues.map((val, idx) => ({
      id: `bubble-${val}-${idx}`,
      value: val,
      isCorrect: val === ans,
      xPercent: positions[idx].x,
      yPercent: positions[idx].y,
      color: colors[idx % colors.length],
    }));

    setBubbles(newBubbles);
  };

  useEffect(() => {
    generateQuestion(level);
  }, [level]);

  // Game timer
  useEffect(() => {
    if (isPaused) return;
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
  }, [isPaused, hits, misses, score]);

  const finishGame = () => {
    const totalAttempts = hits + misses || 1;
    const accuracy = Math.round((hits / totalAttempts) * 100);
    const stars = score >= 350 ? 3 : score >= 180 ? 2 : 1;
    onGameOver(score, accuracy, stars);
  };

  const handlePinchHit = (targetId: string) => {
    const bubble = bubbles.find((b) => b.id === targetId);
    if (!bubble) return;

    if (bubble.isCorrect) {
      const points = 50 + streak * 10;
      setScore((s) => s + points);
      setHits((h) => h + 1);
      setStreak((st) => st + 1);
      setBlastFeedback({ text: `+${points} CRITICAL HIT!`, isCorrect: true });

      // Progress level every 3 correct hits
      if ((hits + 1) % 3 === 0 && level < 3) {
        setLevel((l) => l + 1);
      }
    } else {
      setScore((s) => Math.max(0, s - 20));
      setMisses((m) => m + 1);
      setStreak(0);
      setBlastFeedback({ text: '-20 MISFIRE!', isCorrect: false });
    }

    setTimeout(() => {
      setBlastFeedback(null);
      generateQuestion(level);
    }, 450);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto min-h-[580px] rounded-3xl bg-slate-950 text-white overflow-hidden border border-sky-500/30 shadow-2xl flex flex-col justify-between p-6">
      {/* 1. Touchless Gesture Controller */}
      <GestureGameController
        interactiveSelector="[data-arcade-target]"
        onPinchHit={handlePinchHit}
        onOpenPalmPause={() => setIsPaused((p) => !p)}
      />

      {/* 2. Top HUD Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 z-20">
        <div className="flex items-center gap-3">
          <Badge variant="accent" className="bg-sky-500/20 text-sky-300 border-sky-500/40">
            <Zap className="w-3.5 h-3.5 mr-1" />
            Tier {level} Arithmetic
          </Badge>
          <div className="text-xs text-slate-400 font-mono">
            Streak: <span className="text-emerald-400 font-bold">x{streak}</span>
          </div>
        </div>

        {/* Center Expression */}
        <div className="px-6 py-2 rounded-2xl bg-sky-950/80 border border-sky-500/50 shadow-[0_0_20px_rgba(56,189,248,0.3)]">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-sky-200 tracking-wider">
            {expressionText}
          </span>
        </div>

        {/* Score & Timer */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold">
            <Trophy className="w-4 h-4" />
            <span>{score} pts</span>
          </div>
          <div className="flex items-center gap-1.5 text-sky-300 font-bold bg-sky-950 px-3 py-1 rounded-xl border border-sky-800">
            <Clock className="w-3.5 h-3.5" />
            <span>{secondsRemaining}s</span>
          </div>
        </div>
      </div>

      {/* 3. Floating Target Bubbles Arena */}
      <div className="relative flex-1 my-6 min-h-[380px]">
        {/* Subtle target grid and nebula */}
        <div className="absolute inset-0 bg-radial-gradient opacity-20 pointer-events-none" />

        {/* Feedback popup on blast */}
        <AnimatePresence>
          {blastFeedback && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 10 }}
              animate={{ opacity: 1, scale: 1.2, y: -20 }}
              exit={{ opacity: 0 }}
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 px-6 py-2 rounded-2xl font-mono font-black text-sm tracking-wider shadow-xl ${
                blastFeedback.isCorrect
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-red-500 text-white'
              }`}
            >
              {blastFeedback.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Render 4 Candidate Target Bubbles */}
        {bubbles.map((b) => (
          <motion.button
            key={b.id}
            data-arcade-target={b.id}
            onClick={() => handlePinchHit(b.id)}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            style={{
              left: `${b.xPercent}%`,
              top: `${b.yPercent}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br ${b.color} border-2 border-white/60 shadow-[0_0_25px_rgba(255,255,255,0.2)] flex items-center justify-center cursor-pointer transition-transform duration-100 z-10 group`}
          >
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white drop-shadow-md">
              {b.value}
            </span>
            <div className="absolute -inset-1 rounded-full border border-white/20 group-hover:border-white animate-pulse" />
          </motion.button>
        ))}
      </div>

      {/* 4. Bottom Controls Bar */}
      <div className="flex items-center justify-between border-t border-white/10 pt-4 z-20 text-xs">
        <div className="text-slate-400 font-mono flex items-center gap-2">
          <Target className="w-4 h-4 text-sky-400" />
          <span>AIM WITH FINGERTIP • PINCH TO BLAST</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={finishGame}
            className="border-white/20 text-white hover:bg-white/10"
          >
            End Game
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
