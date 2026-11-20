import React from 'react';
import { motion } from 'framer-motion';
import { Calculator, Paintbrush, BookOpen, ArrowUpRight } from 'lucide-react';
import { Card, Badge } from '@/components/ui';

export const FeatureSection: React.FC = () => {
  const features = [
    {
      id: 'calculator',
      icon: <Calculator className="w-5 h-5" />,
      title: 'Mathematical Calculator',
      description:
        'Perform calculations using finger gestures, voice commands, and spatial air writing. Express equations freely mid-air and receive instantaneous verified solutions.',
      tag: 'Dynamic Solver',
      badge: 'Core Feature',
      highlightColor: 'from-accent/15 to-transparent',
    },
    {
      id: 'drawing',
      icon: <Paintbrush className="w-5 h-5" />,
      title: 'Gesture Drawing',
      description:
        'Draw and create using natural hand movements. Switch brushes, adjust line weights with finger spread distance, and export vector-grade spatial artwork.',
      tag: 'Vector Strokes',
      badge: 'Core Feature',
      highlightColor: 'from-ice-cyan/15 to-transparent',
    },
    {
      id: 'learning',
      icon: <BookOpen className="w-5 h-5" />,
      title: 'Interactive Learning',
      description:
        'Experience hands-on learning through gesture-based manipulation of 3D geometry, interactive science models, and guided tactile problem-solving.',
      tag: 'Spatial Knowledge',
      badge: 'Core Feature',
      highlightColor: 'from-accent/15 to-transparent',
    },
  ];

  return (
    <section id="features" className="py-24 bg-background-secondary/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-3">
          <Badge variant="neutral">Platform Capabilities</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground font-display">
            Three Core Modalities
          </h2>
          <p className="text-foreground-muted text-base max-w-xl">
            Engineered with deep neural hand pose tracking for intuitive zero-touch productivity and creative expression.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.12 }}
            >
              <Card
                variant="interactive"
                className="p-8 h-full flex flex-col justify-between group relative overflow-hidden bg-surface"
              >
                {/* Top Subtle Gradient Light */}
                <div
                  className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${feature.highlightColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-accent-subtle text-accent flex items-center justify-center group-hover:scale-105 group-hover:bg-accent group-hover:text-white transition-all duration-300 shadow-xs">
                      {feature.icon}
                    </div>
                    <span className="text-[11px] font-semibold tracking-wider text-accent uppercase px-2.5 py-1 rounded-full bg-accent/10">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-foreground font-display mb-3 group-hover:text-accent transition-colors">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-foreground-muted leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-border/80 flex items-center justify-between text-xs font-semibold text-foreground group-hover:text-accent transition-colors">
                  <span>Explore Modality</span>
                  <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
