import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { GestiScene } from '@/components/3d/GestiScene';

interface GestiGuideProps {
  message: string;
  subMessage?: string;
  className?: string;
  showAvatar?: boolean;
}

/**
 * GestiGuide acts as the friendly AI companion throughout the tutorial experience.
 * Presents Gesti's tips in an elegant speech bubble styled with AiR's icy-blue theme.
 */
export const GestiGuide: React.FC<GestiGuideProps> = ({
  message,
  subMessage,
  className = '',
  showAvatar = true,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`relative flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-surface border border-accent/20 shadow-sm bg-radial-gradient ${className}`}
    >
      {/* Mini Gesti 3D Interactive Canvas or Avatar Pod */}
      {showAvatar && (
        <div className="relative shrink-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-b from-sky-50 to-blue-100/60 border border-accent/30 overflow-hidden shadow-inner flex items-center justify-center">
            {/* Interactive 3D Gesti mini-viewport */}
            <div className="w-24 h-24 absolute -top-3">
              <GestiScene />
            </div>
          </div>
          {/* Active status beacon */}
          <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-accent border-2 border-surface" />
          </span>
        </div>
      )}

      {/* Guide Speech Bubble */}
      <div className="flex-1 space-y-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-accent flex items-center gap-1 font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            Gesti Assistant
          </span>
          <span className="text-[11px] text-foreground-muted font-medium">Guide Tip</span>
        </div>
        <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
          {message}
        </p>
        {subMessage && (
          <p className="text-xs text-foreground-muted leading-normal">
            {subMessage}
          </p>
        )}
      </div>
    </motion.div>
  );
};
