import React from 'react';
import { ArrowLeft, Settings as SettingsIcon, ShieldCheck } from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { ThemeSettingsSection } from '@/components/theme';
import { AppRoute } from '@/hooks/useRouter';

interface SettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4">
      {/* Back button */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('dashboard')}
          iconLeading={<ArrowLeft className="w-4 h-4" />}
        >
          Return to Dashboard
        </Button>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="accent">
              <SettingsIcon className="w-3.5 h-3.5 mr-1" />
              AiR Preferences
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight font-display">
            System & Engine Settings
          </h1>
          <p className="text-sm text-foreground-muted mt-1">
            Configure your personalized colour theme, spatial interaction thresholds, and local device preferences.
          </p>
        </div>
      </div>

      {/* 1. Pastel Theme System Section */}
      <ThemeSettingsSection />

      {/* 2. Privacy & Camera Calibration Info Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-border/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-bold text-foreground font-display">
            Client-Side Privacy & Optical Calibration
          </h3>
        </div>
        <p className="text-xs text-foreground-muted leading-relaxed">
          AiR processes 100% of spatial landmark coordinates and audio waveforms directly in your browser. No camera video streams or raw microphone recordings are ever transmitted across external servers.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-background-secondary border border-border text-xs space-y-1">
            <strong className="block text-foreground font-semibold">Webcam Resolution</strong>
            <span className="text-foreground-muted text-[11px] block">
              Configured for 1280 × 720 @ 60fps local MediaStream.
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-background-secondary border border-border text-xs space-y-1">
            <strong className="block text-foreground font-semibold">Gesture Anti-Jitter Filter</strong>
            <span className="text-foreground-muted text-[11px] block">
              800ms hold-and-commit debounce threshold.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
