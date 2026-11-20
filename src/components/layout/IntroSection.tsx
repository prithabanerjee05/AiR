import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Cpu, Layers } from 'lucide-react';
import { Card } from '@/components/ui';

export const IntroSection: React.FC = () => {
  return (
    <section id="about" className="py-20 md:py-28 bg-background border-y border-border/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Section Heading & Core Philosophy */}
          <motion.div
            className="lg:col-span-5 space-y-4"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-xs font-bold uppercase tracking-widest text-accent">
              Spatial Paradigm
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground font-display leading-tight">
              A New Grammar of Human-Computer Interaction
            </h2>
            <p className="text-base text-foreground-muted leading-relaxed">
              Traditional input hardware restricts our natural cognitive expression to flat screens, mechanical clicks, and glass smudges. 
              AiR liberates your workflow by understanding the nuanced spatial kinematics of your hands in free space.
            </p>
          </motion.div>

          {/* Conceptual Pillar Cards */}
          <motion.div
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {/* Pillar 1 */}
            <Card variant="glass" className="p-5 flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-lg bg-accent/10 text-accent flex items-center justify-center mb-3">
                  <Cpu className="w-4 h-4" />
                </div>
                <h4 className="font-semibold text-foreground text-sm mb-1">
                  Edge Intelligence
                </h4>
                <p className="text-xs text-foreground-muted leading-relaxed">
                  Real-time 21-point hand skeleton tracking processed locally in browser WebAssembly with microsecond response.
                </p>
              </div>
            </Card>

            {/* Pillar 2 */}
            <Card variant="glass" className="p-5 flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-lg bg-ice-cyan/15 text-ice-cyan flex items-center justify-center mb-3">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h4 className="font-semibold text-foreground text-sm mb-1">
                  Fluid Air-Drawing
                </h4>
                <p className="text-xs text-foreground-muted leading-relaxed">
                  Mathematical Bezier curve smoothing reproduces organic handwriting and freehand sketches mid-air.
                </p>
              </div>
            </Card>

            {/* Pillar 3 */}
            <Card variant="glass" className="p-5 flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-lg bg-accent/10 text-accent flex items-center justify-center mb-3">
                  <Layers className="w-4 h-4" />
                </div>
                <h4 className="font-semibold text-foreground text-sm mb-1">
                  Zero Calibration
                </h4>
                <p className="text-xs text-foreground-muted leading-relaxed">
                  Instant launch directly through standard standard webcams—no specialized gloves, rings, or depth sensors.
                </p>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
