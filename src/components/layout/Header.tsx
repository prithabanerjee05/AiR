import React from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-sm shadow-accent/30">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold tracking-tight text-foreground font-display">
              AiR
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-accent px-1.5 py-0.5 rounded bg-accent-subtle">
              Beta
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-foreground-muted">
          <a
            href="#modules"
            className="hover:text-foreground transition-colors duration-150"
          >
            Modules
          </a>
          <a
            href="#features"
            className="hover:text-foreground transition-colors duration-150"
          >
            Capabilities
          </a>
          <a
            href="#technology"
            className="hover:text-foreground transition-colors duration-150"
          >
            Technology
          </a>
          <a
            href="#about"
            className="hover:text-foreground transition-colors duration-150"
          >
            Vision
          </a>
        </nav>

        {/* Action */}
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
            Documentation
          </Button>
          <Button variant="primary" size="sm">
            Launch Experience
          </Button>
        </div>
      </div>
    </header>
  );
};
