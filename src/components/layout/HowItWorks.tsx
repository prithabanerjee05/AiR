import React from 'react';
import { motion } from 'framer-motion';
import { Video, HandMetal, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      number: '01',
      icon: <Video className="w-6 h-6 text-accent" />,
      title: 'Enable Your Camera',
      description:
        'Grant one-click camera access. AiR begins streaming standard RGB frames to a secure, client-side neural worker. No video is ever recorded or uploaded.',
    },
    {
      number: '02',
      icon: <HandMetal className="w-6 h-6 text-accent" />,
      title: 'Make Natural Hand Gestures',
      description:
        'Raise your hand in front of the lens. Pinch to grab, point to write, swipe to switch tools, or raise your palm to invoke Gesti assistant shortcuts.',
    },
    {
      number: '03',
      icon: <Sparkles className="w-6 h-6 text-accent" />,
      title: 'Interact with AiR',
      description:
        'Experience real-time mid-air computing. Watch mathematical proofs evaluate live, paint spatial diagrams, and control interfaces without touching a surface.',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-background border-t border-border/70 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16 space-y-3">
          <Badge variant="neutral">Seamless Onboarding</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground font-display">
            How It Works
          </h2>
          <p className="text-foreground-muted text-base max-w-lg">
            Zero specialized equipment. Zero cumbersome drivers. Instant touchless workflow in three effortless steps.
          </p>
        </div>

        {/* 3 Step Visual Sequence */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Subtle connecting connector line (hidden on mobile) */}
          <div className="hidden md:block absolute top-1/2 left-[18%] right-[18%] h-[1px] bg-gradient-to-r from-border via-accent/30 to-border -translate-y-12 z-0" />

          {steps.map((step, idx) => (
            <motion.div
              key={step.number}
              className="relative z-10 flex flex-col items-center text-center p-6 bg-surface rounded-2xl border border-border/80 shadow-xs"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
            >
              {/* Step Numeric Indicator */}
              <div className="w-14 h-14 rounded-2xl bg-background-secondary border border-border flex items-center justify-center text-accent mb-6 shadow-xs relative">
                {step.icon}
                <span className="absolute -top-2.5 -right-2.5 bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full font-display">
                  {step.number}
                </span>
              </div>

              <h3 className="text-lg font-bold text-foreground font-display mb-2.5">
                {step.title}
              </h3>

              <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
