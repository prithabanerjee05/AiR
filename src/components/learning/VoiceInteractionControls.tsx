import React from 'react';
import { Mic, MicOff, Volume2, Sparkles, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui';

interface VoiceInteractionControlsProps {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  interimTranscript?: string;
  errorMessage?: string | null;
  onToggleListening: () => void;
  className?: string;
}

export const VoiceInteractionControls: React.FC<VoiceInteractionControlsProps> = ({
  isListening,
  isSupported,
  transcript,
  interimTranscript,
  errorMessage,
  onToggleListening,
  className = '',
}) => {
  if (!isSupported) {
    return (
      <div className={`p-3.5 rounded-xl border border-border/80 bg-surface/50 text-foreground-muted flex items-center justify-between text-xs ${className}`}>
        <div className="flex items-center gap-2">
          <MicOff className="w-4 h-4 text-foreground-subtle" />
          <span>Speech Recognition is not supported on this browser (use Chrome or Edge for voice navigation).</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-3.5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isListening
          ? 'border-accent/40 bg-accent-subtle/30 shadow-sm'
          : 'border-border/80 bg-surface'
      } ${className}`}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleListening}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer ${
            isListening
              ? 'bg-red-500 text-white ring-4 ring-red-500/20'
              : 'bg-accent hover:bg-accent-hover text-white'
          }`}
          title={isListening ? 'Stop listening' : 'Start voice navigation'}
        >
          {isListening ? (
            <MicOff className="w-4 h-4 animate-pulse" />
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </button>

        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-foreground font-display flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-accent" />
              Voice Controls
            </span>
            <Badge variant={isListening ? 'accent' : 'neutral'}>
              {isListening ? 'Active Listening' : 'Muted'}
            </Badge>
          </div>
          <p className="text-[11px] text-foreground-muted">
            {isListening
              ? 'Speak: "Next", "Back", "Repeat", "Option A", "Ten", or "Pause"'
              : 'Enable voice to answer questions and navigate touchlessly'}
          </p>
        </div>
      </div>

      {/* Recognized text preview */}
      {(transcript || interimTranscript) && (
        <div className="px-3 py-1.5 rounded-lg bg-surface border border-border/80 text-xs font-medium text-foreground flex items-center gap-1.5 animate-fadeIn">
          <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
          <span className="text-foreground-muted text-[11px]">Heard:</span>
          <span className="font-bold text-accent truncate max-w-xs">
            "{transcript || interimTranscript}"
          </span>
        </div>
      )}

      {errorMessage && (
        <div className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-600 text-[11px] flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
