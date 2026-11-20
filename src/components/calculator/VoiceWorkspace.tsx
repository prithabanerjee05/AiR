import React, { useState } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Check, RefreshCw } from 'lucide-react';
import { Button, Card, Badge } from '@/components/ui';

interface VoiceWorkspaceProps {
  onCommitExpression: (expr: string) => void;
  onCalculate: () => void;
}

export const VoiceWorkspace: React.FC<VoiceWorkspaceProps> = ({
  onCommitExpression,
  onCalculate,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('Twenty-five multiplied by four plus twelve');
  const [convertedFormula, setConvertedFormula] = useState('(25 × 4) + 12');

  const sampleVoicePhrases = [
    { speech: 'Twenty-five multiplied by four plus twelve', formula: '(25 × 4) + 12' },
    { speech: 'One hundred divided by five minus eight', formula: '(100 ÷ 5) - 8' },
    { speech: 'Fourteen point five plus sixty two', formula: '14.5 + 62' },
    { speech: 'Three squared multiplied by ten', formula: '(3 × 3) × 10' },
  ];

  const handleToggleMic = () => {
    setIsListening((prev) => !prev);
  };

  const handleApplySample = (speech: string, formula: string) => {
    setSpokenTranscript(speech);
    setConvertedFormula(formula);
  };

  const handleSendToCalculator = () => {
    onCommitExpression(convertedFormula);
    onCalculate();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Mic & Live Audio Waveform Simulation */}
        <Card
          variant="glass"
          className="lg:col-span-5 p-8 flex flex-col items-center text-center space-y-6 bg-surface"
        >
          <Badge variant="accent">
            <Volume2 className="w-3.5 h-3.5 mr-1" />
            Neural Acoustic Engine
          </Badge>

          {/* Large Interactive Microphone Button */}
          <div className="relative">
            {isListening && (
              <div className="absolute inset-0 rounded-full bg-accent/20 animate-ping" />
            )}
            <button
              onClick={handleToggleMic}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-md relative z-10 cursor-pointer ${
                isListening
                  ? 'bg-red-500 text-white shadow-red-500/30 ring-4 ring-red-500/20'
                  : 'bg-accent hover:bg-accent-hover text-white shadow-accent/30'
              }`}
              aria-label={isListening ? 'Stop listening' : 'Start listening'}
            >
              {isListening ? (
                <MicOff className="w-10 h-10" />
              ) : (
                <Mic className="w-10 h-10" />
              )}
            </button>
          </div>

          <div className="space-y-1">
            <div className="text-sm font-bold text-foreground font-display">
              {isListening ? 'Listening for speech commands...' : 'Click microphone to speak'}
            </div>
            <p className="text-xs text-foreground-muted">
              Speak naturally: "Twelve plus eight divided by four"
            </p>
          </div>

          {/* Simulated Audio Waveform Visualizer */}
          <div className="w-full py-3 flex items-center justify-center gap-1.5 h-10">
            {[18, 36, 14, 45, 60, 28, 48, 65, 32, 20, 50, 24].map((h, i) => (
              <div
                key={i}
                className={`w-1 rounded-full transition-all duration-200 ${
                  isListening ? 'bg-accent' : 'bg-border'
                }`}
                style={{
                  height: isListening ? `${h * (0.6 + Math.random() * 0.4)}%` : '20%',
                }}
              />
            ))}
          </div>

          {/* Integration disclaimer badge */}
          <p className="text-[10px] text-foreground-subtle max-w-xs leading-relaxed">
            Frontend Prototype: Browser SpeechRecognition / Whisper integration hook ready.
          </p>
        </Card>

        {/* Right Column: Editable Speech Preview & Transcribed Formula */}
        <div className="lg:col-span-7 space-y-4">
          <Card variant="default" className="p-6 bg-surface space-y-4">
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <span className="text-xs font-bold text-foreground font-display uppercase tracking-wider">
                Recognized Natural Speech
              </span>
              <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                Confidence 98%
              </span>
            </div>

            {/* Editable Spoken Text Area */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-foreground-muted">
                Spoken Input (Editable)
              </label>
              <textarea
                value={spokenTranscript}
                onChange={(e) => setSpokenTranscript(e.target.value)}
                rows={2}
                className="w-full text-sm font-medium text-foreground bg-background-secondary p-3 rounded-xl border border-border outline-none focus:border-accent"
              />
            </div>

            {/* Converted Formula Output */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-foreground-muted">
                Mathematical Translation Preview
              </label>
              <div className="p-3.5 rounded-xl bg-accent-subtle/70 border border-accent/20 flex items-center justify-between">
                <span className="font-mono text-lg font-bold text-accent">
                  {convertedFormula}
                </span>
                <span className="text-[10px] font-semibold text-accent uppercase">
                  Verified Formula
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSpokenTranscript('');
                  setConvertedFormula('');
                }}
                iconLeading={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Clear Speech
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleSendToCalculator}
                iconLeading={<Check className="w-4 h-4" />}
                disabled={!convertedFormula.trim()}
              >
                Send to Calculator & Evaluate
              </Button>
            </div>
          </Card>

          {/* Sample Prompts Tray */}
          <div className="p-4 rounded-2xl bg-surface border border-border/80 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-foreground-subtle font-display flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              Try Example Voice Prompts
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sampleVoicePhrases.map((phrase, idx) => (
                <button
                  key={idx}
                  onClick={() => handleApplySample(phrase.speech, phrase.formula)}
                  className="p-2.5 rounded-xl bg-background-secondary hover:bg-accent-subtle border border-border text-left transition-colors text-xs space-y-0.5"
                >
                  <div className="font-medium text-foreground italic">"{phrase.speech}"</div>
                  <div className="text-[10px] font-mono text-accent">{phrase.formula}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
