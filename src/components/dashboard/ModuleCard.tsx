import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Card, Button } from '@/components/ui';

interface ModuleCardProps {
  title: string;
  description: string;
  tag: string;
  buttonText: string;
  icon: React.ReactNode;
  accentColor?: string;
  onClick: () => void;
  spatialModuleId?: string;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({
  title,
  description,
  tag,
  buttonText,
  icon,
  onClick,
  spatialModuleId,
}) => {
  return (
    <Card
      variant="interactive"
      data-spatial-module={spatialModuleId}
      className="p-7 flex flex-col justify-between group bg-surface relative overflow-hidden border-border/80 hover:border-accent/50 hover:shadow-md transition-all duration-300"
    >
      {/* Top Ambient Glow Line on Hover */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-accent via-ice-cyan to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div>
        {/* Card Header: Icon & Category Tag */}
        <div className="flex items-center justify-between mb-6">
          <div className="w-12 h-12 rounded-2xl bg-accent-subtle text-accent flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-all duration-300 shadow-xs">
            {icon}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-accent px-2.5 py-1 rounded-full bg-accent/10">
            {tag}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-foreground font-display mb-2.5 group-hover:text-accent transition-colors">
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm text-foreground-muted leading-relaxed">
          {description}
        </p>
      </div>

      {/* Action CTA Button */}
      <div className="mt-8 pt-5 border-t border-border/70 flex items-center justify-between">
        <Button
          variant="secondary"
          size="sm"
          className="w-full justify-between group-hover:bg-accent group-hover:text-white group-hover:border-accent transition-all"
          onClick={onClick}
          iconTrailing={
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          }
        >
          <span>{buttonText}</span>
        </Button>
      </div>
    </Card>
  );
};
