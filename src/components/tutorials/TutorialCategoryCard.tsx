import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Play } from 'lucide-react';
import { Badge } from '@/components/ui';
import { TutorialCategory } from '@/types/tutorialTypes';

interface TutorialCategoryCardProps {
  category: TutorialCategory;
  completedLessonsCount: number;
  onSelect: (category: TutorialCategory) => void;
}

/**
 * Clean, minimalistic category card for Tutorial Centre Homepage.
 * Displays title, short description, lesson count, progress badge, and start/continue button.
 */
export const TutorialCategoryCard: React.FC<TutorialCategoryCardProps> = ({
  category,
  completedLessonsCount,
  onSelect,
}) => {
  const totalLessons = category.lessons.length;
  const isComplete = totalLessons > 0 && completedLessonsCount >= totalLessons;
  const progressPercent = totalLessons > 0 ? Math.round((completedLessonsCount / totalLessons) * 100) : 0;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col justify-between p-6 rounded-2xl bg-surface border border-border/80 hover:border-accent/40 shadow-xs hover:shadow-md transition-all bg-radial-gradient"
    >
      <div className="space-y-4">
        {/* Top Badges & Category Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent px-2 py-0.5 rounded-md bg-accent-subtle">
              {category.badge || 'Learning Track'}
            </span>
          </div>
          {isComplete ? (
            <Badge variant="success">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Completed
            </Badge>
          ) : completedLessonsCount > 0 ? (
            <Badge variant="accent">
              {progressPercent}% Complete
            </Badge>
          ) : (
            <Badge variant="neutral">
              {totalLessons} {totalLessons === 1 ? 'Lesson' : 'Lessons'}
            </Badge>
          )}
        </div>

        {/* Title & Description */}
        <div className="space-y-1.5">
          <h3 className="text-lg font-bold text-foreground group-hover:text-accent transition-colors font-display">
            {category.title}
          </h3>
          <p className="text-xs text-foreground-muted leading-relaxed line-clamp-2">
            {category.shortDescription}
          </p>
        </div>
      </div>

      {/* Footer Progress & Action Button */}
      <div className="pt-6 border-t border-border/60 mt-4 space-y-3">
        {/* Progress Bar */}
        <div className="w-full bg-border/60 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-accent h-full transition-all duration-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-foreground-muted font-mono">
            {completedLessonsCount} / {totalLessons} Lessons Finished
          </span>

          <button
            onClick={() => onSelect(category)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all shadow-xs cursor-pointer"
          >
            {completedLessonsCount > 0 ? (
              <>
                Continue
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current" />
                Start Track
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
