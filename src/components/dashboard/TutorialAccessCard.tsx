import React from 'react';
import { GraduationCap, ArrowRight, Video, Mic, Sparkles } from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

interface TutorialAccessCardProps {
  onExplore: () => void;
}

export const TutorialAccessCard: React.FC<TutorialAccessCardProps> = ({
  onExplore,
}) => {
  return (
    <Card
      variant="glass"
      className="p-8 border border-border/80 bg-gradient-to-r from-background-secondary via-surface to-background-secondary relative overflow-hidden"
    >
      {/* Decorative background radial light */}
      <div className="absolute right-0 top-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Left Column: Heading & Value */}
        <div className="lg:col-span-8 space-y-3">
          <Badge variant="accent">
            <Sparkles className="w-3 h-3 mr-1" />
            Mandatory Onboarding
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-display">
            New to touchless interaction?
          </h2>
          <p className="text-sm text-foreground-muted max-w-2xl leading-relaxed">
            Learn how to use hand gestures, voice commands and air writing through guided interactive tutorials.
            Master camera positioning, finger counting, mathematical operator triggers, and fluid air-drawing in minutes.
          </p>

          {/* Quick Checklist Tags */}
          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-foreground-muted">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border">
              <Video className="w-3.5 h-3.5 text-accent" />
              Camera Positioning
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border">
              <Sparkles className="w-3.5 h-3.5 text-ice-cyan" />
              Finger Count & AirWrite
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border">
              <Mic className="w-3.5 h-3.5 text-accent" />
              Voice Commands
            </span>
          </div>
        </div>

        {/* Right Column: Prominent Action Button */}
        <div className="lg:col-span-4 flex lg:justify-end items-center">
          <Button
            variant="primary"
            size="lg"
            onClick={onExplore}
            iconLeading={<GraduationCap className="w-4 h-4" />}
            iconTrailing={<ArrowRight className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            Explore Tutorials
          </Button>
        </div>
      </div>
    </Card>
  );
};
