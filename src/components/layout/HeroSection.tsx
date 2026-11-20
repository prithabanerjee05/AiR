import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Eye } from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { GestiScene } from '@/components/3d';
import { useMousePosition } from '@/hooks/useMousePosition';

interface HeroSectionProps {
  onExplore?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExplore }) => {
  const mousePosition = useMousePosition();

  return (
    <section id="home" className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-28 lg:pt-20 lg:pb-32 bg-gradient-to-b from-background via-background-secondary/50 to-background">
      {/* Background Subtle Tech Grid */}
      <div className="absolute inset-0 bg-subtle-grid pointer-events-none opacity-50" />

      {/* Gentle Radial Ambient Glow */}
      <div className="absolute top-1/4 right-1/4 w-[480px] h-[480px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/6 w-[360px] h-[360px] bg-ice-cyan/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* ========================================================= */}
          {/* LEFT COLUMN: Strategic Typography & Action CTAs           */}
          {/* ========================================================= */}
          <motion.div
            className="lg:col-span-6 flex flex-col items-start space-y-7"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Introductory Pill */}
            <Badge variant="accent">
              <span className="w-1.5 h-1.5 rounded-full bg-accent mr-1.5 animate-pulse" />
              THE FUTURE OF TOUCHLESS INTERACTION
            </Badge>

            {/* Main Headline */}
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground font-display leading-[1.08]">
                Interact Beyond{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-accent-hover to-ice-cyan">
                  Touch.
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-foreground-muted max-w-xl font-normal leading-relaxed pt-2">
                AiR transforms the space in front of your camera into a fluid, tactile canvas.
                Calculate complex mathematical formulas, draw gestures in 3D, and learn interactively—completely zero-touch.
              </p>
            </div>

            {/* Primary & Secondary Call To Actions */}
            <div className="flex flex-wrap items-center gap-4 pt-1 w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                iconTrailing={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto"
                onClick={onExplore}
              >
                Explore AiR
              </Button>

              <Button
                variant="outline"
                size="lg"
                iconLeading={<Play className="w-4 h-4 text-accent fill-accent/20" />}
                className="w-full sm:w-auto"
                onClick={() => {
                  const el = document.getElementById('how-it-works');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                How It Works
              </Button>
            </div>

            {/* Subtle Value Props Indicator */}
            <div className="pt-6 border-t border-border/80 w-full flex items-center gap-8 text-xs text-foreground-muted">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Zero hardware required</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span>100% on-device neural tracking</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: Gesti 3D AI Robot Interactive Highlight     */}
          {/* ========================================================= */}
          <motion.div
            className="lg:col-span-6 flex flex-col items-center justify-center relative"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Robot Container Frame with Subtle Futuristic Backdrop */}
            <div className="relative w-full max-w-[480px] sm:max-w-[520px] aspect-square rounded-3xl border border-border/90 bg-gradient-to-b from-surface via-background-secondary/80 to-surface-elevated p-3 shadow-[0_20px_50px_rgba(0,112,243,0.06)] flex flex-col">
              {/* Top Subheader Tag */}
              <div className="flex items-center justify-between px-3 py-1.5 text-xs text-foreground-muted border-b border-border/50">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-semibold text-foreground font-display">Gesti v1.0</span>
                  <span className="text-[10px] text-foreground-subtle">• AI Companion</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-foreground-subtle">
                  <Eye className="w-3.5 h-3.5 text-accent" />
                  <span>Tracking cursor</span>
                </div>
              </div>

              {/* High-Fidelity 3D Canvas */}
              <div className="relative flex-1 w-full h-full min-h-[340px] sm:min-h-[400px]">
                <GestiScene
                  className="w-full h-full cursor-grab active:cursor-grabbing"
                  pointerPosition={mousePosition}
                />
              </div>

              {/* Bottom Interactive Prompt Pill */}
              <div className="pt-2 pb-1 flex justify-center">
                <div className="bg-background-secondary/90 backdrop-blur-md px-4 py-1.5 rounded-full border border-border text-[11px] font-medium text-foreground-muted shadow-xs flex items-center gap-2">
                  <span className="text-accent">✦</span>
                  <span>Move cursor horizontally & vertically to engage with Gesti</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
