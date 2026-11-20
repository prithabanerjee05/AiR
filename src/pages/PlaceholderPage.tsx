import React from 'react';
import { ArrowLeft, Clock, Sparkles } from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

interface PlaceholderPageProps {
  title: string;
  tagline: string;
  phase: string;
  description: string;
  icon: React.ReactNode;
  onBackToDashboard: () => void;
  onExploreTutorials?: () => void;
  previewCapabilities?: string[];
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  tagline,
  phase,
  description,
  icon,
  onBackToDashboard,
  onExploreTutorials,
  previewCapabilities = [],
}) => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto py-4">
      {/* Back button */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onBackToDashboard}
          iconLeading={<ArrowLeft className="w-4 h-4" />}
        >
          Return to Dashboard
        </Button>
      </div>

      <Card
        variant="glass"
        className="p-8 sm:p-12 text-center flex flex-col items-center space-y-6 bg-surface"
      >
        {/* Module Icon */}
        <div className="w-16 h-16 rounded-3xl bg-accent-subtle text-accent flex items-center justify-center shadow-xs">
          {icon}
        </div>

        {/* Phase Pill */}
        <Badge variant="accent">
          <Clock className="w-3.5 h-3.5 mr-1" />
          {phase}
        </Badge>

        {/* Title & Tagline */}
        <div className="space-y-2 max-w-xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground font-display">
            {title}
          </h1>
          <p className="text-base text-accent font-medium">{tagline}</p>
          <p className="text-sm text-foreground-muted leading-relaxed pt-2">
            {description}
          </p>
        </div>

        {/* Preview Capabilities */}
        {previewCapabilities.length > 0 && (
          <div className="w-full max-w-lg pt-4 border-t border-border/70 text-left">
            <div className="text-xs font-bold uppercase tracking-wider text-foreground-subtle font-display mb-3 text-center">
              Planned Engine Features
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {previewCapabilities.map((cap, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-background-secondary border border-border/70 text-xs text-foreground"
                >
                  <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Button variant="primary" size="md" onClick={onBackToDashboard}>
            Go to Dashboard
          </Button>
          {onExploreTutorials && (
            <Button
              variant="secondary"
              size="md"
              onClick={onExploreTutorials}
            >
              Explore Tutorials First
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
