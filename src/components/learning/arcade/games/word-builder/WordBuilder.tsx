import React, { useState, useEffect } from 'react';
import { Trophy, Clock, BookOpen } from 'lucide-react';
import { GestureGameController } from '../../GestureGameController';
import { Button, Badge } from '@/components/ui';

interface WordBuilderProps {
  onGameOver: (scoreOrStats: any, accuracy?: number, stars?: number) => void;
  onExit: () => void;
}

export const WordBuilder: React.FC<WordBuilderProps> = ({ onGameOver, onExit }) => {
  const [level, setLevel] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [assembledLetters, setAssembledLetters] = useState<string[]>([]);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(45);

  const wordChallenges = [
    { word: 'ORBIT', clue: 'Curved gravitational trajectory around a star' },
    { word: 'PRISM', clue: 'Transparent optical element refracting light' },
    { word: 'RADIUS', clue: 'Straight distance from center to circle perimeter' },
    { word: 'ENERGY', clue: 'Capacity of a physical system to perform work' },
  ];

  const current = wordChallenges[level % wordChallenges.length];
  const targetWord = current.word;

  // Scrambled letters with extra distractors
  const [availableLetters, setAvailableLetters] = useState<{ id: string; char: string; used: boolean }[]>([]);

  useEffect(() => {
    const chars = targetWord.split('');
    // Add 2 random distractors
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const extra1 = alphabet[Math.floor(Math.random() * alphabet.length)];
    const extra2 = alphabet[Math.floor(Math.random() * alphabet.length)];
    const pool = [...chars, extra1, extra2].sort(() => Math.random() - 0.5);

    setAvailableLetters(
      pool.map((c, i) => ({
        id: `letter-${c}-${i}`,
        char: c,
        used: false,
      }))
    );
    setAssembledLetters([]);
  }, [level]);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((p) => {
        if (p <= 1) {
          clearInterval(timer);
          finishGame();
          return 0;
        }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [score, level]);

  const finishGame = () => {
    const stars = score >= 300 ? 3 : score >= 150 ? 2 : 1;
    onGameOver(score, 100, stars);
  };

  const handleSelectLetter = (letterItem: { id: string; char: string; used: boolean }) => {
    if (letterItem.used) return;

    const nextIndex = assembledLetters.length;
    const expectedChar = targetWord[nextIndex];

    if (letterItem.char === expectedChar) {
      const updatedAssembled = [...assembledLetters, letterItem.char];
      setAssembledLetters(updatedAssembled);
      setAvailableLetters((prev) =>
        prev.map((l) => (l.id === letterItem.id ? { ...l, used: true } : l))
      );
      setScore((s) => s + 30);

      // Check word completion
      if (updatedAssembled.join('') === targetWord) {
        setScore((s) => s + 100);
        setTimeout(() => {
          if (level < wordChallenges.length - 1) {
            setLevel((l) => l + 1);
          } else {
            finishGame();
          }
        }, 500);
      }
    } else {
      setScore((s) => Math.max(0, s - 10));
    }
  };

  const handlePinchHit = (targetId: string) => {
    const item = availableLetters.find((l) => l.id === targetId);
    if (item) handleSelectLetter(item);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto min-h-[580px] rounded-3xl bg-slate-950 text-white overflow-hidden border border-amber-500/30 shadow-2xl flex flex-col justify-between p-6">
      <GestureGameController
        interactiveSelector="[data-arcade-target]"
        onPinchHit={handlePinchHit}
      />

      {/* Top HUD */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 z-20">
        <Badge variant="accent" className="bg-amber-500/20 text-amber-300 border-amber-500/40">
          <BookOpen className="w-3.5 h-3.5 mr-1" />
          Word Builder • Level {level + 1}
        </Badge>

        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="text-amber-300 font-bold flex items-center gap-1">
            <Trophy className="w-4 h-4" /> {score} pts
          </span>
          <span className="text-amber-200 font-bold bg-amber-950 px-3 py-1 rounded-xl border border-amber-800">
            <Clock className="w-3.5 h-3.5 inline mr-1" /> {secondsRemaining}s
          </span>
        </div>
      </div>

      {/* Clue Prompt */}
      <div className="my-2 text-center p-4 rounded-2xl bg-slate-900/80 border border-amber-500/40">
        <span className="text-xs text-amber-400 font-mono uppercase tracking-wider">
          Vocabulary Clue
        </span>
        <h2 className="text-base sm:text-lg font-bold text-amber-100 font-display mt-0.5">
          "{current.clue}"
        </h2>
      </div>

      {/* Target Word Slots */}
      <div className="flex items-center justify-center gap-3 my-4">
        {targetWord.split('').map((_, i) => {
          const filled = assembledLetters[i];
          return (
            <div
              key={i}
              className={`w-14 h-16 sm:w-16 sm:h-20 rounded-2xl border-2 flex items-center justify-center font-mono font-black text-2xl sm:text-3xl shadow-inner ${
                filled
                  ? 'border-emerald-400 bg-emerald-950 text-emerald-300'
                  : 'border-white/20 bg-slate-900/50 text-slate-500'
              }`}
            >
              {filled || '_'}
            </div>
          );
        })}
      </div>

      {/* Available Floating Letter Crystals */}
      <div className="flex flex-wrap items-center justify-center gap-4 my-4">
        {availableLetters.map((item) => (
          <button
            key={item.id}
            data-arcade-target={item.id}
            onClick={() => handleSelectLetter(item)}
            disabled={item.used}
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl font-mono font-black text-2xl flex items-center justify-center transition-all cursor-pointer ${
              item.used
                ? 'opacity-20 border border-white/10 bg-slate-900 text-slate-600'
                : 'border-2 border-amber-400/80 bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 shadow-lg hover:scale-105 active:scale-95'
            }`}
          >
            {item.char}
          </button>
        ))}
      </div>

      {/* Bottom Bar */}
      <div className="flex items-center justify-between border-t border-white/10 pt-4 z-20 text-xs">
        <span className="text-slate-400 font-mono">
          PINCH LETTERS IN GRAMMATICAL ORDER
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={finishGame} className="border-white/20 text-white">
            End Game
          </Button>
          <Button variant="outline" size="sm" onClick={onExit} className="border-white/20 text-white">
            Exit
          </Button>
        </div>
      </div>
    </div>
  );
};
