import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui';

interface FinalCTAProps {
  onExplore?: () => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = ({ onExplore }) => {
  return (
    <section className="py-20 md:py-28 bg-gradient-to-b from-background via-background-secondary/70 to-background relative overflow-hidden border-t border-border/80">
      <div className="absolute inset-0 bg-subtle-grid opacity-30 pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          className="rounded-3xl border border-border/90 bg-gradient-to-b from-surface to-background-secondary/80 p-8 sm:p-14 text-center shadow-lg shadow-accent/5 flex flex-col items-center space-y-6"
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="w-12 h-12 rounded-2xl bg-accent text-white flex items-center justify-center shadow-md shadow-accent/30">
            <Sparkles className="w-6 h-6" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground font-display max-w-2xl">
            Step Into the Future of Natural Interaction
          </h2>

          <p className="text-base sm:text-lg text-foreground-muted max-w-xl font-normal leading-relaxed">
            Ready to interact beyond the physical boundaries of touchscreens and keyboards? 
            Launch AiR directly in your modern browser today.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button
              variant="primary"
              size="lg"
              iconTrailing={<ArrowRight className="w-4 h-4" />}
              onClick={onExplore}
            >
              Get Started Now
            </Button>
            <Button variant="secondary" size="lg">
              Explore Documentation
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
