import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Delete,
  Sparkles,
  Check,
  Edit2,
  AlertTriangle,
  History,
  Camera,
  Undo2,
  VideoOff,
  CheckCircle2,
  Play,
} from 'lucide-react';
import { Button, Card, Badge } from '@/components/ui';
import { AirWriteStatus } from '@/types/calculatorTypes';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import {
  buildAirStroke,
  processFullExpression,
  AirStroke,
  StrokePoint,
  RecognizedSymbol,
} from '@/lib/airWriteRecognizer';

interface AirWriteWorkspaceProps {
  onCommitExpression: (expr: string) => void;
  onCalculate: () => void;
}

export const AirWriteWorkspace: React.FC<AirWriteWorkspaceProps> = ({
  onCommitExpression,
  onCalculate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  const [writeStatus, setWriteStatus] = useState<AirWriteStatus>('idle');
  const [confidence, setConfidence] = useState<number>(0);
  const [recognizedText, setRecognizedText] = useState('');
  const [recognizedSymbols, setRecognizedSymbols] = useState<RecognizedSymbol[]>([]);
  const [isEditingRecognized, setIsEditingRecognized] = useState(false);
  const [isExpressionFinalized, setIsExpressionFinalized] = useState(false);

  // Stroke memory
  const [strokes, setStrokes] = useState<AirStroke[]>([]);
  const currentStrokePointsRef = useRef<StrokePoint[]>([]);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; isWriting: boolean } | null>(null);

  // Timing controls for pause & auto-expression completion
  const penUpTimeRef = useRef<number | null>(null);
  const autoFinishTimerRef = useRef<any>(null);

  // AirWrite History
  const [airWriteHistory, setAirWriteHistory] = useState([
    { id: '1', expr: '25 + 15 × 2', res: '55', time: 'Example' },
    { id: '2', expr: '125 ÷ 5', res: '25', time: '10:42 AM' },
    { id: '3', expr: '3.5 × 4', res: '14', time: 'Yesterday' },
  ]);

  // Shared Hand Tracking
  const {
    isCameraActive,
    trackingStatus,
    startCamera,
    stopCamera,
    primaryIndexFinger,
    isFist,
    attachVideoElement,
    stream,
  } = useSharedHandTracking();

  const wasInkingRef = useRef(false);

  // Attach background PIP video preview to shared camera stream
  useEffect(() => {
    if (previewVideoRef.current) {
      attachVideoElement(previewVideoRef.current);
    }
  }, [attachVideoElement, stream]);

  // Sync canvas width and height to its displayed client bounding box
  const syncCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dWidth = Math.floor(rect.width);
    const dHeight = Math.floor(rect.height);

    if (dWidth > 0 && dHeight > 0 && (canvas.width !== dWidth || canvas.height !== dHeight)) {
      canvas.width = dWidth;
      canvas.height = dHeight;
    }
  }, []);

  useEffect(() => {
    syncCanvasDimensions();
    window.addEventListener('resize', syncCanvasDimensions);
    return () => window.removeEventListener('resize', syncCanvasDimensions);
  }, [syncCanvasDimensions]);

  // Redraw strokes onto canvas with smooth curves and glowing cyan style
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#00b4d8';
    ctx.shadowColor = 'rgba(0, 180, 216, 0.5)';
    ctx.shadowBlur = 8;

    for (const stroke of strokes) {
      if (!stroke.points || stroke.points.length === 0) continue;
      if (stroke.points.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke.points[0].x, stroke.points[0].y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#00b4d8';
        ctx.fill();
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

      for (let i = 1; i < stroke.points.length - 1; i++) {
        const p1 = stroke.points[i];
        const p2 = stroke.points[i + 1];
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
      }

      const last = stroke.points[stroke.points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
  }, [strokes]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  // Run full segmented expression recognition on completed stroke array
  const runRecognition = useCallback((strokeList: AirStroke[]) => {
    const res = processFullExpression(strokeList);
    setRecognizedText(res.formattedExpression);
    setRecognizedSymbols(res.symbols);
    setConfidence(res.overallConfidence);
  }, []);

  // Handle Pen-Up & Stroke Completion
  const completeCurrentStroke = useCallback(() => {
    if (currentStrokePointsRef.current.length >= 2) {
      const newStroke = buildAirStroke([...currentStrokePointsRef.current]);
      setStrokes((prev) => {
        const nextList = [...prev, newStroke];
        runRecognition(nextList);
        return nextList;
      });
    }
    currentStrokePointsRef.current = [];
    wasInkingRef.current = false;
    setWriteStatus('paused');
    penUpTimeRef.current = performance.now();

    // Expression auto-finish timeout: If user stops writing for 2.2 seconds, mark expression as ready
    if (autoFinishTimerRef.current) clearTimeout(autoFinishTimerRef.current);
    autoFinishTimerRef.current = setTimeout(() => {
      setIsExpressionFinalized(true);
    }, 2200);
  }, [runRecognition]);

  // AirWrite Hand Tracking Stylus Connection
  useEffect(() => {
    if (!isCameraActive || !canvasRef.current) {
      if (wasInkingRef.current) {
        completeCurrentStroke();
      }
      setCursorPos(null);
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fist gesture: Erase recent stroke or clear
    if (isFist) {
      if (strokes.length > 0) {
        setStrokes((prev) => {
          const updated = prev.slice(0, prev.length - 1);
          runRecognition(updated);
          return updated;
        });
      }
      currentStrokePointsRef.current = [];
      wasInkingRef.current = false;
      setWriteStatus('idle');
      setCursorPos(null);
      return;
    }

    if (!primaryIndexFinger) {
      if (wasInkingRef.current) {
        completeCurrentStroke();
      }
      setCursorPos(null);
      return;
    }

    // Map mirrored normalized coords directly to canvas coordinates
    const canvasX = primaryIndexFinger.x * canvas.width;
    const canvasY = primaryIndexFinger.y * canvas.height;
    const isExtended = primaryIndexFinger.isExtended;

    setCursorPos({
      x: canvasX,
      y: canvasY,
      isWriting: isExtended,
    });

    if (isExtended) {
      // Inking state: Resuming active writing cancels auto-completion
      if (autoFinishTimerRef.current) {
        clearTimeout(autoFinishTimerRef.current);
        autoFinishTimerRef.current = null;
      }
      setIsExpressionFinalized(false);
      setWriteStatus('writing');

      const point: StrokePoint = { x: canvasX, y: canvasY, time: performance.now() };

      if (!wasInkingRef.current) {
        wasInkingRef.current = true;
        currentStrokePointsRef.current = [point];
      } else {
        const pts = currentStrokePointsRef.current;
        const prev = pts[pts.length - 1];
        if (prev && Math.hypot(canvasX - prev.x, canvasY - prev.y) > 2) {
          pts.push(point);

          // Draw active segment on live canvas with smoothing
          ctx.save();
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = '#00b4d8';
          ctx.shadowColor = 'rgba(0, 180, 216, 0.5)';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(canvasX, canvasY);
          ctx.stroke();
          ctx.restore();
        }
      }
    } else {
      // Hand lowered / pen-up
      if (wasInkingRef.current) {
        completeCurrentStroke();
      }
    }
  }, [
    isCameraActive,
    primaryIndexFinger,
    isFist,
    strokes.length,
    completeCurrentStroke,
    runRecognition,
  ]);

  const handleClearCanvas = () => {
    if (autoFinishTimerRef.current) clearTimeout(autoFinishTimerRef.current);
    setStrokes([]);
    currentStrokePointsRef.current = [];
    setWriteStatus('idle');
    setRecognizedText('');
    setRecognizedSymbols([]);
    setConfidence(0);
    setIsExpressionFinalized(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const handleUndo = () => {
    setStrokes((prev) => {
      const updated = prev.slice(0, prev.length - 1);
      runRecognition(updated);
      return updated;
    });
  };

  // Allow updating individual symbol
  const handleUpdateSymbol = (symIndex: number, newChar: string) => {
    setRecognizedSymbols((prev) => {
      const updated = [...prev];
      if (updated[symIndex]) {
        updated[symIndex] = { ...updated[symIndex], char: newChar, isUncertain: false };
      }

      // Reformat expression
      let formatted = '';
      for (let i = 0; i < updated.length; i++) {
        const s = updated[i].char;
        const isOp = ['+', '−', '×', '÷', '='].includes(s);
        if (i === 0) formatted += s;
        else {
          const prevS = updated[i - 1].char;
          const prevIsOp = ['+', '−', '×', '÷', '='].includes(prevS);
          if (isOp || prevIsOp) formatted += ` ${s}`;
          else formatted += s;
        }
      }
      setRecognizedText(formatted);
      return updated;
    });
  };

  // Delete an individual symbol and remove its associated strokes
  const handleDeleteSymbol = (symIndex: number) => {
    const symToDelete = recognizedSymbols[symIndex];
    if (!symToDelete) return;

    setStrokes((prev) => {
      const remainingStrokes = prev.filter((s) => !symToDelete.strokeIds.includes(s.id));
      runRecognition(remainingStrokes);
      return remainingStrokes;
    });
  };

  // Finish Writing Button
  const handleFinishWriting = () => {
    if (autoFinishTimerRef.current) clearTimeout(autoFinishTimerRef.current);
    setIsExpressionFinalized(true);
    setWriteStatus('paused');
  };

  const handleConfirmAndEvaluate = () => {
    if (!recognizedText.trim()) return;
    onCommitExpression(recognizedText);
    onCalculate();

    // Add to history
    setAirWriteHistory((prev) => [
      {
        id: String(Date.now()),
        expr: recognizedText,
        res: 'Solved',
        time: 'Just now',
      },
      ...prev,
    ]);
  };

  // Detailed UI status indicator for AirWrite
  const getAirWriteStatusBadge = () => {
    if (!isCameraActive) {
      return {
        badge: 'Camera off',
        variant: 'neutral' as const,
        description: 'Click Enable Camera to write mid-air gestures',
      };
    }
    if (trackingStatus === 'initializing') {
      return {
        badge: 'Initializing',
        variant: 'accent' as const,
        description: 'Calibrating neural hand landmark model...',
      };
    }
    if (!primaryIndexFinger) {
      return {
        badge: 'Hand detected',
        variant: 'neutral' as const,
        description: 'Raise your hand in front of the camera',
      };
    }
    if (writeStatus === 'writing') {
      return {
        badge: 'Writing active',
        variant: 'success' as const,
        description: 'Index extended — Drawing in air',
      };
    }
    if (isExpressionFinalized) {
      return {
        badge: 'Expression complete',
        variant: 'accent' as const,
        description: 'Expression recognized — Review and solve below',
      };
    }
    if (writeStatus === 'paused') {
      return {
        badge: 'Pen lifted (Symbol pause)',
        variant: 'neutral' as const,
        description: 'Stroke segmented — Continue writing or finish',
      };
    }
    return {
      badge: 'Ready to write',
      variant: 'neutral' as const,
      description: 'Extend index finger to write formulas',
    };
  };

  const statusBadge = getAirWriteStatusBadge();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: AirWrite Canvas & Camera Overlay */}
        <div className="lg:col-span-7 space-y-4">
          <Card variant="glass" className="p-6 bg-surface space-y-4">
            {/* Top Bar: Live Hand State Protocol */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
              <div className="flex items-center gap-2">
                <Badge variant={statusBadge.variant}>
                  <Sparkles className="w-3 h-3 mr-1" />
                  {statusBadge.badge}
                </Badge>
                <span className="text-xs text-foreground-muted hidden sm:inline">
                  {statusBadge.description}
                </span>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={isCameraActive ? stopCamera : startCamera}
                  iconLeading={<Camera className="w-3.5 h-3.5 text-accent" />}
                  className="text-xs"
                >
                  {isCameraActive ? 'Disable Camera' : 'Enable Camera'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleUndo}
                  disabled={strokes.length === 0}
                  iconLeading={<Undo2 className="w-3.5 h-3.5" />}
                  className="text-xs"
                >
                  Undo
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearCanvas}
                  iconLeading={<Delete className="w-3.5 h-3.5" />}
                  className="text-xs text-foreground-muted hover:text-foreground"
                >
                  Clear Canvas
                </Button>
              </div>
            </div>

            {/* AirWrite Canvas Frame with PIP camera background */}
            <div
              ref={containerRef}
              className="relative aspect-[16/9] w-full rounded-2xl bg-gradient-to-b from-background to-background-secondary/90 border border-border overflow-hidden shadow-inner flex items-center justify-center select-none"
            >
              {/* Subtle Mirrored Video Background Preview for spatial feedback */}
              <video
                ref={previewVideoRef}
                autoPlay
                muted
                playsInline
                className={`absolute inset-0 w-full h-full object-cover transform -scale-x-100 opacity-20 pointer-events-none transition-opacity duration-300 ${
                  isCameraActive ? 'block' : 'hidden'
                }`}
              />

              {/* Subtle grid lines aiding spatial alignment */}
              <div className="absolute inset-0 bg-subtle-grid opacity-30 pointer-events-none" />

              <canvas
                ref={canvasRef}
                className="w-full h-full cursor-crosshair relative z-10 block"
              />

              {/* Spatial Stylus Pointer Cursor following actual fingertip directly inside canvas */}
              {cursorPos && (
                <div
                  className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 z-20"
                  style={{
                    left: `${cursorPos.x}px`,
                    top: `${cursorPos.y}px`,
                  }}
                >
                  <div
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                      cursorPos.isWriting
                        ? 'border-emerald-400 bg-emerald-400/20 shadow-lg ring-4 ring-emerald-400/40'
                        : 'border-accent bg-accent/20 ring-2 ring-accent/30'
                    }`}
                  >
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        cursorPos.isWriting ? 'bg-emerald-400' : 'bg-accent'
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* Idle Overlay when camera is off */}
              {!isCameraActive && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xs p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-accent-subtle text-accent flex items-center justify-center shadow-xs">
                    <VideoOff className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground font-display">
                      AirWrite Optical Engine Standby
                    </h4>
                    <p className="text-xs text-foreground-muted max-w-sm mt-1">
                      Activate the camera to write math formulas in 3D space with your index finger.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={startCamera}
                    iconLeading={<Camera className="w-4 h-4" />}
                  >
                    Enable Camera Tracking
                  </Button>
                </div>
              )}

              {/* Bottom Guideline HUD */}
              {isCameraActive && (
                <div className="absolute bottom-3 inset-x-0 flex justify-center pointer-events-none z-20">
                  <div className="bg-surface/85 backdrop-blur-md px-3 py-1 rounded-full border border-border text-[11px] font-medium text-foreground-muted shadow-xs flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                    <span>Index writes in air • Lift finger to separate symbols • Clench fist to erase</span>
                  </div>
                </div>
              )}
            </div>

            {/* Gesture Protocol Summary & Expression Completion Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <div className="grid grid-cols-3 gap-2 text-center text-xs text-foreground-muted flex-1 w-full">
                <div className="p-2 rounded-lg bg-background-secondary/70 border border-border">
                  <div className="font-bold text-foreground text-[11px]">☝ Index Extended</div>
                  <div className="text-[10px] text-accent">Active Inking</div>
                </div>
                <div className="p-2 rounded-lg bg-background-secondary/70 border border-border">
                  <div className="font-bold text-foreground text-[11px]">✋ Pen-Up Lift</div>
                  <div className="text-[10px] text-amber-600">Next Character</div>
                </div>
                <div className="p-2 rounded-lg bg-background-secondary/70 border border-border">
                  <div className="font-bold text-foreground text-[11px]">✊ Make Fist</div>
                  <div className="text-[10px] text-red-500">Quick Erase</div>
                </div>
              </div>

              {/* Finish Writing Trigger */}
              <Button
                variant={isExpressionFinalized ? 'secondary' : 'primary'}
                size="sm"
                onClick={handleFinishWriting}
                disabled={strokes.length === 0}
                iconLeading={isExpressionFinalized ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Play className="w-3.5 h-3.5" />}
                className="shrink-0 text-xs w-full sm:w-auto"
              >
                {isExpressionFinalized ? 'Expression Completed' : 'Finish Writing'}
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column: PHASE 4 & 5 — Segmented Live Symbol Preview & Confirmation */}
        <div className="lg:col-span-5 space-y-4">
          <Card variant="default" className="p-6 bg-surface space-y-5">
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <span className="text-xs font-bold text-foreground font-display uppercase tracking-wider">
                Segmented Symbol Sequence
              </span>
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <span>Confidence:</span>
                <span>{confidence > 0 ? `${confidence}%` : '—'}</span>
              </div>
            </div>

            {/* PHASE 4: Live Symbol-by-Symbol Interactive Preview Cards */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-foreground-muted">
                  Recognized Individual Symbols ({recognizedSymbols.length})
                </label>
                <button
                  onClick={() => setIsEditingRecognized(!isEditingRecognized)}
                  className="text-xs text-accent hover:underline flex items-center gap-1 cursor-pointer font-medium"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>{isEditingRecognized ? 'Done Editing' : 'Manual Text Mode'}</span>
                </button>
              </div>

              {/* Symbol Chips List */}
              {recognizedSymbols.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-accent-subtle/50 border border-accent/20 min-h-[58px]">
                  {recognizedSymbols.map((sym, sIdx) => (
                    <div
                      key={sym.id}
                      className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono font-bold text-lg transition-all ${
                        sym.isUncertain
                          ? 'border-amber-400 bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-2 ring-amber-400/30'
                          : ['+', '−', '×', '÷', '='].includes(sym.char)
                          ? 'border-accent bg-accent/15 text-accent'
                          : 'border-border bg-surface text-foreground shadow-xs'
                      }`}
                    >
                      <span
                        onClick={() => {
                          const input = prompt('Correct character:', sym.char);
                          if (input !== null && input.trim()) {
                            handleUpdateSymbol(sIdx, input.trim());
                          }
                        }}
                        className="cursor-pointer hover:underline"
                        title="Click to correct this character"
                      >
                        {sym.char}
                      </span>

                      {/* Micro actions: Edit or Delete symbol */}
                      <button
                        onClick={() => handleDeleteSymbol(sIdx)}
                        className="opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-opacity text-xs cursor-pointer ml-1"
                        title="Delete this character"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-background-secondary/70 border border-border text-center text-xs text-foreground-muted">
                  Write characters in air with your index finger. Consecutive strokes will be separated into individual symbols.
                </div>
              )}

              {/* Full Expression String Preview */}
              {isEditingRecognized ? (
                <input
                  type="text"
                  value={recognizedText}
                  onChange={(e) => setRecognizedText(e.target.value)}
                  placeholder="e.g. 25 + 15 × 2"
                  className="w-full text-xl font-mono font-bold bg-background-secondary p-3 rounded-xl border border-accent outline-none text-foreground"
                />
              ) : (
                <div className="p-3.5 rounded-xl bg-surface border border-border/80 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-foreground-muted block tracking-wider">
                      Reconstructed Formula
                    </span>
                    <span className="font-mono text-2xl font-bold text-accent tracking-tight">
                      {recognizedText || '—'}
                    </span>
                  </div>
                  {recognizedText && (
                    <Badge variant={isExpressionFinalized ? 'success' : 'accent'}>
                      {isExpressionFinalized ? 'Expression Ready' : 'Active Inking'}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* Safety Confirmation Notice */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Symbols are segmented using spatial gaps. Click a symbol's × button or Manual Text Mode to correct any misrecognized character.
              </span>
            </div>

            {/* Confirm & Calculate Primary Button */}
            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center"
              onClick={handleConfirmAndEvaluate}
              disabled={!recognizedText.trim()}
              iconTrailing={<Check className="w-4 h-4" />}
            >
              Confirm & Solve Equation
            </Button>
          </Card>

          {/* Local Session History */}
          <Card variant="glass" className="p-4 bg-surface space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-foreground font-display">
              <span className="flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-accent" />
                AirWrite History
              </span>
              <button
                onClick={() => setAirWriteHistory([])}
                className="text-[10px] text-foreground-muted hover:text-rose-500 transition-colors"
              >
                Clear
              </button>
            </div>

            <div className="space-y-1.5 text-xs max-h-36 overflow-y-auto">
              {airWriteHistory.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setRecognizedText(item.expr)}
                  className="p-2 rounded-lg bg-background-secondary/60 hover:bg-surface border border-border flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span className="font-mono text-accent font-semibold">{item.expr}</span>
                  <span className="text-[11px] text-foreground-muted font-mono">{item.res}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
