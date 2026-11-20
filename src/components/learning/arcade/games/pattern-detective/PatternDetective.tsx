import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Trophy, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  XCircle, 
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  ArrowRight
} from 'lucide-react';
import { GestureGameController } from '../../GestureGameController';
import { GameEndStats } from '@/types/arcadeTypes';

interface PatternDetectiveProps {
  onGameOver: (stats: GameEndStats) => void;
  onExit: () => void;
}

interface PatternPuzzle {
  id: string;
  category: 'Arithmetic' | 'Geometric' | 'Logic' | 'Fibonacci' | 'Prime';
  sequence: (string | number)[];
  missingIndex: number;
  correctAnswer: string | number;
  options: (string | number)[];
  explanation: string;
  hint: string;
}

const PUZZLE_BANK: PatternPuzzle[] = [
  {
    id: 'p1',
    category: 'Arithmetic',
    sequence: [3, 7, 11, 15, '?', 23],
    missingIndex: 4,
    correctAnswer: 19,
    options: [17, 19, 21, 18],
    explanation: 'Constant step of +4: 15 + 4 = 19.',
    hint: 'Look at the gap between each consecutive number (+4)'
  },
  {
    id: 'p2',
    category: 'Geometric',
    sequence: [2, 6, 18, '?', 162, 486],
    missingIndex: 3,
    correctAnswer: 54,
    options: [36, 48, 54, 72],
    explanation: 'Multiplied by 3 at each step: 18 × 3 = 54.',
    hint: 'Each number is 3 times the previous one'
  },
  {
    id: 'p3',
    category: 'Fibonacci',
    sequence: [1, 1, 2, 3, 5, 8, '?', 21],
    missingIndex: 6,
    correctAnswer: 13,
    options: [11, 12, 13, 15],
    explanation: 'Fibonacci series: each term is the sum of the two preceding ones (5 + 8 = 13).',
    hint: 'Add the two previous numbers together'
  },
  {
    id: 'p4',
    category: 'Prime',
    sequence: [2, 3, 5, 7, 11, '?', 17, 19],
    missingIndex: 5,
    correctAnswer: 13,
    options: [12, 13, 14, 15],
    explanation: 'Consecutive prime numbers: 13 is the prime between 11 and 17.',
    hint: 'These numbers only divide by 1 and themselves'
  },
  {
    id: 'p5',
    category: 'Logic',
    sequence: ['▲', '■', '▲', '■', '▲', '?'],
    missingIndex: 5,
    correctAnswer: '■',
    options: ['▲', '■', '●', '◆'],
    explanation: 'Alternating shape pattern: Triangle, Square, Triangle, Square...',
    hint: 'Alternating binary shapes'
  },
  {
    id: 'p6',
    category: 'Arithmetic',
    sequence: [100, 93, 86, '?', 72, 65],
    missingIndex: 3,
    correctAnswer: 79,
    options: [78, 79, 80, 81],
    explanation: 'Decreasing arithmetic progression by 7: 86 - 7 = 79.',
    hint: 'Subtract 7 each step'
  },
  {
    id: 'p7',
    category: 'Geometric',
    sequence: [1, 4, 9, 16, 25, '?'],
    missingIndex: 5,
    correctAnswer: 36,
    options: [30, 34, 36, 49],
    explanation: 'Sequence of squares: 1², 2², 3², 4², 5², 6² = 36.',
    hint: 'Square numbers: 1×1, 2×2, 3×3...'
  },
  {
    id: 'p8',
    category: 'Logic',
    sequence: ['A', 'C', 'E', 'G', '?'],
    missingIndex: 4,
    correctAnswer: 'I',
    options: ['H', 'I', 'J', 'K'],
    explanation: 'Skipping one letter in the alphabet: A (b) C (d) E (f) G (h) I.',
    hint: 'Skip every second letter'
  }
];

export const PatternDetective: React.FC<PatternDetectiveProps> = ({ onGameOver, onExit }) => {
  const [currentPuzzleIdx, setCurrentPuzzleIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(90);

  const currentPuzzle = useMemo(() => PUZZLE_BANK[currentPuzzleIdx % PUZZLE_BANK.length], [currentPuzzleIdx]);

  // Audio feedback synthesizer
  const playSound = useCallback((type: 'correct' | 'wrong' | 'pop') => {
    if (isMuted) return;
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === 'correct') {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'wrong') {
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      }
    } catch {
      // AudioContext unavailable
    }
  }, [isMuted]);

  // Game timer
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

  // Handle Game Over
  useEffect(() => {
    if (timeLeft === 0) {
      const total = correctCount + wrongCount;
      const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      let stars: 0 | 1 | 2 | 3 = 1;
      if (score >= 1200 && accuracy >= 80) stars = 3;
      else if (score >= 600 || accuracy >= 60) stars = 2;

      onGameOver({
        score,
        accuracy,
        durationSeconds: 90 - timeLeft,
        stars,
        levelReached: currentPuzzleIdx + 1,
        details: { correctCount, wrongCount }
      });
    }
  }, [timeLeft, correctCount, wrongCount, score, currentPuzzleIdx, onGameOver]);

  const handleSelectOption = useCallback((option: string | number) => {
    if (feedback !== null) return; // Prevent spamming during feedback

    setSelectedOption(option);
    const isCorrect = String(option) === String(currentPuzzle.correctAnswer);

    if (isCorrect) {
      playSound('correct');
      setFeedback('correct');
      const earned = 150 + streak * 30;
      setScore(s => s + earned);
      setStreak(st => st + 1);
      setCorrectCount(c => c + 1);
    } else {
      playSound('wrong');
      setFeedback('wrong');
      setStreak(0);
      setWrongCount(w => w + 1);
    }

    setTimeout(() => {
      setFeedback(null);
      setSelectedOption(null);
      setShowHint(false);
      setCurrentPuzzleIdx(i => i + 1);
    }, 1400);
  }, [currentPuzzle, feedback, playSound, streak]);

  return (
    <div className="relative w-full h-[640px] bg-gradient-to-b from-slate-950 via-indigo-950/40 to-slate-950 rounded-3xl border border-indigo-500/20 overflow-hidden flex flex-col p-6 select-none shadow-2xl">
      <GestureGameController
        active={true}
        onPinchSelect={(element) => {
          const optAttr = element.getAttribute('data-option');
          if (optAttr) {
            handleSelectOption(optAttr);
          }
          const hintAttr = element.getAttribute('data-hint');
          if (hintAttr) {
            setShowHint(true);
          }
        }}
      />

      {/* Header Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-400">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Pattern Detective
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                2D Reasoning
              </span>
            </h2>
            <p className="text-xs text-indigo-300/70">Solve missing sequences with inductive deduction</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-black/40 rounded-xl border border-white/10">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="font-mono text-base font-bold text-amber-300">{score}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-black/40 rounded-xl border border-white/10">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xs text-emerald-300">{streak}x Streak</span>
          </div>
          <div className="px-3 py-1.5 bg-black/40 rounded-xl border border-white/10 font-mono text-sm font-semibold text-indigo-200">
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

      {/* Main Puzzle Area */}
      <div className="flex-1 flex flex-col items-center justify-center my-4 z-10 max-w-3xl mx-auto w-full">
        {/* Category & Badge */}
        <div className="flex items-center justify-between w-full mb-4 px-2">
          <span className="text-xs uppercase tracking-wider font-semibold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {currentPuzzle.category} Sequence
          </span>
          <span className="text-xs text-white/50">
            Case #{currentPuzzleIdx + 1}
          </span>
        </div>

        {/* Sequence Showcase */}
        <div className="w-full bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex items-center justify-center gap-3 md:gap-4 shadow-inner mb-6">
          {currentPuzzle.sequence.map((item, idx) => {
            const isMissing = idx === currentPuzzle.missingIndex;
            return (
              <React.Fragment key={idx}>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`relative flex items-center justify-center rounded-2xl font-bold font-mono text-2xl md:text-3xl transition-all ${
                    isMissing
                      ? 'w-16 h-16 md:w-20 md:h-20 bg-indigo-500/30 border-2 border-dashed border-indigo-400 text-indigo-300 animate-pulse shadow-lg shadow-indigo-500/20'
                      : 'w-14 h-14 md:w-16 md:h-16 bg-white/10 border border-white/20 text-white'
                  }`}
                >
                  {isMissing ? (
                    feedback && selectedOption ? (
                      <span className={feedback === 'correct' ? 'text-emerald-400' : 'text-rose-400'}>
                        {selectedOption}
                      </span>
                    ) : (
                      '?'
                    )
                  ) : (
                    item
                  )}
                </motion.div>
                {idx < currentPuzzle.sequence.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-white/20 flex-shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Hint banner */}
        {showHint ? (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 text-xs px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Clue: {currentPuzzle.hint}</span>
          </motion.div>
        ) : (
          <button
            data-arcade-target="true"
            data-hint="true"
            onClick={() => setShowHint(true)}
            className="mb-4 text-xs px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition flex items-center gap-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Request Clue (Touchless or Click)</span>
          </button>
        )}

        {/* Option Selectors */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
          {currentPuzzle.options.map((opt, i) => {
            const isSelected = selectedOption === opt;
            const isCorrectOption = String(opt) === String(currentPuzzle.correctAnswer);

            let btnStyle = 'bg-white/10 hover:bg-indigo-500/20 border-white/20 hover:border-indigo-400/50 text-white';
            if (feedback && isSelected) {
              btnStyle = feedback === 'correct'
                ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200 shadow-lg shadow-emerald-500/30'
                : 'bg-rose-500/30 border-rose-400 text-rose-200 shadow-lg shadow-rose-500/30';
            } else if (feedback && isCorrectOption) {
              btnStyle = 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300';
            }

            return (
              <motion.button
                key={i}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                data-arcade-target="true"
                data-option={String(opt)}
                onClick={() => handleSelectOption(opt)}
                className={`py-4 px-6 rounded-2xl border text-xl md:text-2xl font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${btnStyle}`}
              >
                <span>{opt}</span>
                {feedback && isSelected && (
                  feedback === 'correct' ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <XCircle className="w-5 h-5 text-rose-400" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Feedback explanation text */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mt-4 px-4 py-2 rounded-xl text-xs md:text-sm text-center ${
                feedback === 'correct' ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-200 border border-rose-500/30'
              }`}
            >
              {feedback === 'correct' ? '✦ Deductive Master! ' : 'Incorrect step: '}
              {currentPuzzle.explanation}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Instructions */}
      <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/50 z-10">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          Point fingertip at option & pinch thumb + index to confirm answer
        </span>
        <span>Keyboard: Click with mouse or tap screen</span>
      </div>
    </div>
  );
};
