import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Check, ArrowRight } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { PASTEL_THEMES, PastelThemeId } from '@/types/themeTypes';

interface WelcomeThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WelcomeThemeModal: React.FC<WelcomeThemeModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { currentTheme, setTheme, completeOnboarding } = useTheme();

  if (!isOpen) return null;

  const handleApply = () => {
    completeOnboarding();
    onClose();
  };

  const handleSkip = () => {
    completeOnboarding();
    onClose();
  };

  return (
    <AnimatePresence>
      {/* Positioned top-centre without blocking Gesti completely */}
      <div className="fixed inset-x-0 top-20 z-50 flex justify-center px-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: -24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -24, scale: 0.94 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="pointer-events-auto w-full max-w-lg p-6 sm:p-7 rounded-3xl bg-surface/95 border border-border shadow-2xl backdrop-blur-md space-y-6 text-center"
        >
          {/* Header */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-subtle text-accent text-xs font-bold font-mono uppercase tracking-wider mx-auto">
              <Sparkles className="w-3.5 h-3.5" />
              Welcome to AiR
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight font-display">
              Make AiR yours!
            </h2>
            <p className="text-xs sm:text-sm text-foreground-muted max-w-sm mx-auto leading-relaxed">
              Choose your favourite colour theme to personalize your experience. You can always change it later in Settings.
            </p>
          </div>

          {/* Pastel Theme Swatches Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
            {PASTEL_THEMES.map((theme) => {
              const isSelected = currentTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  onClick={() => setTheme(theme.id as PastelThemeId)}
                  className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-accent-subtle ring-2 ring-accent ring-offset-2 ring-offset-surface scale-102 shadow-xs'
                      : 'border-border/80 bg-surface hover:border-accent/40 hover:bg-surface-muted'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full shadow-inner flex items-center justify-center transition-transform"
                    style={{ backgroundColor: theme.previewColor }}
                  >
                    {isSelected && (
                      <Check className="w-4 h-4 text-white stroke-[3]" />
                    )}
                  </span>
                  <span className="text-[11px] font-bold text-foreground text-center line-clamp-1">
                    {theme.name.replace('Pastel ', '')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={handleApply}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Apply Theme & Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleSkip}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Skip for Now
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
