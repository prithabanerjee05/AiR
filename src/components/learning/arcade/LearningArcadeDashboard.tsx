import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Gamepad2, 
  Sparkles, 
  Trophy, 
  Star, 
  Play, 
  Award,
  ArrowLeft
} from 'lucide-react';
import { ARCADE_GAMES, ARCADE_ACHIEVEMENTS } from '@/lib/arcadeData';
import { ArcadeGameId, GameDimension, GameEndStats, ArcadeGameMeta } from '@/types/arcadeTypes';
import { useArcadeProgress } from '@/hooks/useArcadeProgress';

// Import all 8 games
import { MathBlaster } from './games/math-blaster/MathBlaster';
import { SpaceQuest } from './games/space-quest/SpaceQuest';
import { WordBuilder } from './games/word-builder/WordBuilder';
import { SmartSort } from './games/smart-sort/SmartSort';
import { PatternDetective } from './games/pattern-detective/PatternDetective';
import { MemoryMatch } from './games/memory-match/MemoryMatch';
import { ScienceLab } from './games/science-lab/ScienceLab';
import { KnowledgeTreasureHunt } from './games/knowledge-treasure-hunt/KnowledgeTreasureHunt';

interface LearningArcadeDashboardProps {
  onBackToDashboard?: () => void;
}

export const LearningArcadeDashboard: React.FC<LearningArcadeDashboardProps> = ({ onBackToDashboard }) => {
  const { progress, saveGameScore, getGameStats, isUnlocked } = useArcadeProgress();
  const [activeGameId, setActiveGameId] = useState<ArcadeGameId | null>(null);
  const [selectedDimension, setSelectedDimension] = useState<'ALL' | GameDimension>('ALL');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [showAchievements, setShowAchievements] = useState(false);
  const [lastGameStats, setLastGameStats] = useState<{ id: ArcadeGameId; stats: GameEndStats } | null>(null);

  // Filter games
  const filteredGames: ArcadeGameMeta[] = ARCADE_GAMES.filter((game: ArcadeGameMeta) => {
    if (selectedDimension !== 'ALL' && game.dimension !== selectedDimension) return false;
    if (selectedSubject !== 'ALL' && game.subject !== selectedSubject) return false;
    return true;
  });

  // Handle game complete
  const handleGameOver = (statsOrScore: any, accuracy?: number, stars?: number) => {
    if (activeGameId) {
      if (typeof statsOrScore === 'object' && statsOrScore !== null) {
        saveGameScore(activeGameId, statsOrScore);
        setLastGameStats({ id: activeGameId, stats: statsOrScore as GameEndStats });
      } else {
        const stats: GameEndStats = {
          score: Number(statsOrScore) || 0,
          accuracy: accuracy || 100,
          stars: (stars as 0 | 1 | 2 | 3) || 1,
          durationSeconds: 60,
          levelReached: 1,
        };
        saveGameScore(activeGameId, stats);
        setLastGameStats({ id: activeGameId, stats });
      }
      setActiveGameId(null);
    }
  };

  // Render active game
  if (activeGameId) {
    return (
      <div className="w-full max-w-6xl mx-auto py-2">
        {activeGameId === 'math-blaster' && (
          <MathBlaster onGameOver={handleGameOver} onExit={() => setActiveGameId(null)} />
        )}
        {activeGameId === 'space-quest' && (
          <SpaceQuest onGameOver={handleGameOver} onExit={() => setActiveGameId(null)} />
        )}
        {activeGameId === 'word-builder' && (
          <WordBuilder onGameOver={handleGameOver} onExit={() => setActiveGameId(null)} />
        )}
        {activeGameId === 'smart-sort' && (
          <SmartSort onGameOver={handleGameOver} onExit={() => setActiveGameId(null)} />
        )}
        {activeGameId === 'pattern-detective' && (
          <PatternDetective onGameOver={handleGameOver} onExit={() => setActiveGameId(null)} />
        )}
        {activeGameId === 'memory-match' && (
          <MemoryMatch onGameOver={handleGameOver} onExit={() => setActiveGameId(null)} />
        )}
        {activeGameId === 'science-lab' && (
          <ScienceLab onGameOver={handleGameOver} onExit={() => setActiveGameId(null)} />
        )}
        {activeGameId === 'knowledge-treasure-hunt' && (
          <KnowledgeTreasureHunt onGameOver={handleGameOver} onExit={() => setActiveGameId(null)} />
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 select-none">
      {/* Top Banner & Stats Overview */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-900/40 via-indigo-900/30 to-purple-900/40 border border-white/10 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="inline-flex items-center gap-1.5 text-xs text-indigo-300 hover:text-white transition mb-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Academy Dashboard
              </button>
            )}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hybrid 2D + 3D Learning Arcade</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              Spatial Gesture Arcade
            </h1>
            <p className="text-sm md:text-base text-white/70">
              Interactive educational challenges controlled via physical hand gestures, pinch targeting, and touchless spatial navigation.
            </p>
          </div>

          {/* User Scorecard */}
          <div className="flex items-center gap-4 bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <div className="text-center px-3 border-r border-white/10">
              <div className="flex items-center justify-center gap-1 text-amber-400 mb-0.5">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="font-bold text-lg text-white font-mono">{progress.totalStars}</span>
              </div>
              <span className="text-[11px] text-white/50 uppercase tracking-wider">Stars Earned</span>
            </div>
            <div className="text-center px-3 border-r border-white/10">
              <div className="flex items-center justify-center gap-1 text-indigo-400 mb-0.5">
                <Trophy className="w-4 h-4" />
                <span className="font-bold text-lg text-white font-mono">{progress.totalPoints}</span>
              </div>
              <span className="text-[11px] text-white/50 uppercase tracking-wider">Total Score</span>
            </div>
            <div className="text-center px-2">
              <button
                onClick={() => setShowAchievements(true)}
                className="flex flex-col items-center gap-1 hover:text-amber-300 transition text-white/70 cursor-pointer"
              >
                <Award className="w-5 h-5 text-amber-400" />
                <span className="text-[11px] uppercase tracking-wider">Badges</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dimension & Subject Filters */}
        <div className="relative z-10 mt-6 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {(['ALL', '2D', '3D'] as const).map(dim => (
              <button
                key={dim}
                onClick={() => setSelectedDimension(dim)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  selectedDimension === dim
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'bg-white/5 hover:bg-white/10 text-white/70'
                }`}
              >
                {dim === 'ALL' ? 'All Dimensions' : `${dim} Games`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {['ALL', 'Mathematics', 'Astronomy & Physics', 'English Language', 'Biology & Science', 'Chemistry', 'All-Domain Knowledge'].map(sub => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-3 py-1 rounded-lg text-xs transition cursor-pointer whitespace-nowrap ${
                  selectedSubject === sub
                    ? 'bg-white/20 text-white font-semibold'
                    : 'bg-transparent text-white/50 hover:text-white'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Game Completed Modal Alert */}
      <AnimatePresence>
        {lastGameStats && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 backdrop-blur-md flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/30 flex items-center justify-center text-emerald-300">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Challenge Completed!</h4>
                <p className="text-xs text-emerald-200">
                  Score: <strong className="font-mono">{lastGameStats.stats.score}</strong> | Accuracy:{' '}
                  <strong className="font-mono">{lastGameStats.stats.accuracy}%</strong> | Stars:{' '}
                  {'⭐'.repeat(lastGameStats.stats.stars)}
                </p>
              </div>
            </div>
            <button
              onClick={() => setLastGameStats(null)}
              className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/30 hover:bg-emerald-500/40 text-emerald-200 cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Arcade Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredGames.map((game: ArcadeGameMeta) => {
          const stats = getGameStats(game.id);
          const unlocked = isUnlocked(game.id);

          return (
            <motion.div
              key={game.id}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className={`group relative rounded-3xl overflow-hidden border backdrop-blur-lg flex flex-col justify-between transition-all duration-300 ${
                unlocked
                  ? 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10'
                  : 'bg-black/40 border-white/5 opacity-50'
              }`}
            >
              {/* Card Header & Badge */}
              <div className="p-5 pb-0">
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md border ${
                      game.dimension === '3D'
                        ? 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30'
                        : 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                    }`}
                  >
                    {game.dimension} Engine
                  </span>
                  <div className="flex items-center gap-1 text-xs">
                    {[1, 2, 3].map((starIdx) => (
                      <Star
                        key={starIdx}
                        className={`w-3.5 h-3.5 ${
                          starIdx <= stats.stars
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-white/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 mb-3 group-hover:scale-110 transition-transform">
                  <Gamepad2 className="w-6 h-6" />
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                  {game.title}
                </h3>
                <p className="text-xs text-white/60 line-clamp-2 mt-1 leading-relaxed">
                  {game.description}
                </p>
              </div>

              {/* Card Footer Details & Play Button */}
              <div className="p-5 pt-4 mt-4 border-t border-white/5 flex flex-col gap-3">
                <div className="flex items-center justify-between text-[11px] text-white/50">
                  <span>Best: <strong className="text-white font-mono">{stats.highScore}</strong></span>
                  <span className="text-indigo-300/80">{game.estimatedMinutes} mins</span>
                </div>

                <button
                  onClick={() => setActiveGameId(game.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Launch Game</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Achievements Drawer Modal */}
      <AnimatePresence>
        {showAchievements && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-white/20 rounded-3xl p-6 max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Award className="w-6 h-6 text-amber-400" />
                  <h3 className="text-lg font-bold text-white">Arcade Achievements</h3>
                </div>
                <button
                  onClick={() => setShowAchievements(false)}
                  className="text-white/60 hover:text-white text-xs px-3 py-1.5 rounded-lg bg-white/10 cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {ARCADE_ACHIEVEMENTS.map((ach) => {
                  const unlocked = Boolean(progress.achievements[ach.id]);
                  return (
                    <div
                      key={ach.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                        unlocked
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-100'
                          : 'bg-white/5 border-white/10 text-white/40'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${
                            unlocked ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 text-white/30'
                          }`}
                        >
                          ✦
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white">{ach.title}</h4>
                          <p className="text-[11px] text-white/60">{ach.description}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-semibold">
                        {unlocked ? '✓ Unlocked' : 'Locked'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
