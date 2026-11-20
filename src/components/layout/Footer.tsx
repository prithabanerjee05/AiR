import React from 'react';
import { Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-border/80 bg-background-secondary py-14 text-sm text-foreground-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-border/70">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-foreground font-display">
                AiR
              </span>
            </div>
            <p className="text-xs sm:text-sm text-foreground-muted max-w-sm leading-relaxed">
              Interact Beyond Touch. An AI-powered spatial computing platform designed for zero-touch calculation, illustration, and interactive learning.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground font-display">
              Platform
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#features" className="hover:text-foreground transition-colors">
                  Mathematical Calculator
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-foreground transition-colors">
                  Gesture Drawing
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-foreground transition-colors">
                  Interactive Learning
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-foreground transition-colors">
                  About Gesti AI
                </a>
              </li>
            </ul>
          </div>

          {/* Legal / Social */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground font-display">
              Resources & Privacy
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#" className="hover:text-foreground transition-colors">
                  Documentation & SDK
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">
                  Client-Side Privacy Guarantee
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">
                  System Architecture
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-foreground-subtle">
          <p>&copy; {new Date().getFullYear()} AiR Interactive Platform. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <span>Powered by Client-Side Spatial Neural Networks</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
