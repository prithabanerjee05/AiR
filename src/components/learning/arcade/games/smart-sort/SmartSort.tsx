import React, { useState, useEffect } from 'react';
import { Trophy, Clock, Layers } from 'lucide-react';
import { GestureGameController } from '../../GestureGameController';
import { Button, Badge } from '@/components/ui';

interface SmartSortProps {
  onGameOver: (scoreOrStats: any, accuracy?: number, stars?: number) => void;
  onExit: () => void;
}

interface SpecimenItem {
  id: string;
  name: string;
  category: 'mammal' | 'reptile' | 'bird';
}

export const SmartSort: React.FC<SmartSortProps> = ({ onGameOver, onExit }) => {
  const [score, setScore] = useState<number>(0);
  const [itemsSorted, setItemsSorted] = useState<number>(0);
  const [activeItemIndex, setActiveItemIndex] = useState<number>(0);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(45);

  const specimens: SpecimenItem[] = [
    { id: 'sp-1', name: 'Blue Whale', category: 'mammal' },
    { id: 'sp-2', name: 'Eagle', category: 'bird' },
    { id: 'sp-3', name: 'Chameleon', category: 'reptile' },
    { id: 'sp-4', name: 'Kangaroo', category: 'mammal' },
    { id: 'sp-5', name: 'Penguin', category: 'bird' },
    { id: 'sp-6', name: 'Crocodile', category: 'reptile' },
    { id: 'sp-7', name: 'Bat', category: 'mammal' },
    { id: 'sp-8', name: 'Owl', category: 'bird' },
  ];

  const currentSpecimen = specimens[activeItemIndex % specimens.length];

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
  }, [score, itemsSorted]);

  const finishGame = () => {
    const stars = score >= 350 ? 3 : score >= 200 ? 2 : 1;
    onGameOver(score, 100, stars);
  };

  const handleSelectBin = (category: 'mammal' | 'reptile' | 'bird') => {
    if (category === currentSpecimen.category) {
      setScore((s) => s + 50);
      setItemsSorted((i) => i + 1);

      if (activeItemIndex + 1 >= specimens.length) {
        finishGame();
      } else {
        setActiveItemIndex((p) => p + 1);
      }
    } else {
      setScore((s) => Math.max(0, s - 15));
    }
  };

  const handlePinchHit = (targetId: string) => {
    if (targetId === 'bin-mammal') handleSelectBin('mammal');
    if (targetId === 'bin-reptile') handleSelectBin('reptile');
    if (targetId === 'bin-bird') handleSelectBin('bird');
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto min-h-[580px] rounded-3xl bg-slate-950 text-white overflow-hidden border border-emerald-500/30 shadow-2xl flex flex-col justify-between p-6">
      <GestureGameController
        interactiveSelector="[data-arcade-target]"
        onPinchHit={handlePinchHit}
      />

      {/* Top HUD */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 z-20">
        <Badge variant="accent" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
          <Layers className="w-3.5 h-3.5 mr-1" />
          Taxonomy Sort • {itemsSorted}/{specimens.length}
        </Badge>

        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="text-amber-300 font-bold flex items-center gap-1">
            <Trophy className="w-4 h-4" /> {score} pts
          </span>
          <span className="text-emerald-200 font-bold bg-emerald-950 px-3 py-1 rounded-xl border border-emerald-800">
            <Clock className="w-3.5 h-3.5 inline mr-1" /> {secondsRemaining}s
          </span>
        </div>
      </div>

      {/* Floating Active Specimen */}
      <div className="my-4 text-center">
        <span className="text-xs text-emerald-400 font-mono uppercase tracking-wider">
          Classify This Organism
        </span>
        <div className="my-3 inline-block px-8 py-5 rounded-3xl bg-emerald-950/80 border-2 border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-white">
            {currentSpecimen.name}
          </h2>
        </div>
      </div>

      {/* Three Category Sorting Bins */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-2">
        <button
          data-arcade-target="bin-mammal"
          onClick={() => handleSelectBin('mammal')}
          className="p-6 rounded-2xl bg-gradient-to-b from-sky-950/80 to-slate-900 border-2 border-sky-400/50 hover:border-sky-300 hover:scale-105 transition-all text-center cursor-pointer shadow-lg group"
        >
          <span className="text-sm font-bold font-mono text-sky-300 block mb-1">
            BIN 1
          </span>
          <h3 className="text-xl font-extrabold font-display text-white group-hover:text-sky-200">
            Mammal
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Warm-blooded, fur/hair, feeds milk
          </p>
        </button>

        <button
          data-arcade-target="bin-bird"
          onClick={() => handleSelectBin('bird')}
          className="p-6 rounded-2xl bg-gradient-to-b from-amber-950/80 to-slate-900 border-2 border-amber-400/50 hover:border-amber-300 hover:scale-105 transition-all text-center cursor-pointer shadow-lg group"
        >
          <span className="text-sm font-bold font-mono text-amber-300 block mb-1">
            BIN 2
          </span>
          <h3 className="text-xl font-extrabold font-display text-white group-hover:text-amber-200">
            Bird
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Feathers, beaks, hard-shelled eggs
          </p>
        </button>

        <button
          data-arcade-target="bin-reptile"
          onClick={() => handleSelectBin('reptile')}
          className="p-6 rounded-2xl bg-gradient-to-b from-emerald-950/80 to-slate-900 border-2 border-emerald-400/50 hover:border-emerald-300 hover:scale-105 transition-all text-center cursor-pointer shadow-lg group"
        >
          <span className="text-sm font-bold font-mono text-emerald-300 block mb-1">
            BIN 3
          </span>
          <h3 className="text-xl font-extrabold font-display text-white group-hover:text-emerald-200">
            Reptile
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Cold-blooded, scales, dry skin
          </p>
        </button>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between border-t border-white/10 pt-4 z-20 text-xs">
        <span className="text-slate-400 font-mono">
          PINCH BIN TO CLASSIFY SPECIMEN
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
