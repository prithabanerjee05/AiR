import React, { useState, useEffect, useRef } from 'react';
import {
  Paintbrush,
  Image as ImageIcon,
  GraduationCap,
  Sparkles,
  ArrowLeft,
  Settings,
} from 'lucide-react';
import { useDrawingCanvas } from '@/hooks/useDrawingCanvas';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { drawingStorage } from '@/lib/drawingStorage';
import { SavedArtwork } from '@/types/drawingTypes';
import {
  DrawingCanvas,
  DrawingToolbar,
  GestureControlPanel,
  ArtworkGallery,
  SaveArtworkDialog,
} from '@/components/drawing';
import { Badge } from '@/components/ui';
import { AppRoute } from '@/hooks/useRouter';

interface DrawingStudioPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const DrawingStudioPage: React.FC<DrawingStudioPageProps> = ({
  onNavigate,
}) => {
  const [currentView, setCurrentView] = useState<'studio' | 'gallery'>('studio');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [savedArtworks, setSavedArtworks] = useState<SavedArtwork[]>(() =>
    drawingStorage.getArtworks()
  );

  // Sync artworks from backend on mount and view switch
  useEffect(() => {
    let isMounted = true;
    drawingStorage.syncWithRemote().then((synced) => {
      if (isMounted && synced.length > 0) {
        setSavedArtworks(synced);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [currentView]);

  const {
    canvasRef,
    tool,
    setTool,
    color,
    setColor,
    brushSize,
    setBrushSize,
    background,
    setBackground,
    showGrid,
    setShowGrid,
    strokes,
    canUndo,
    canRedo,
    undo,
    redo,
    clearCanvas,
    loadArtworkDataUrl,
    exportAsPng,
    startDrawing,
    draw,
    stopDrawing,
    addSpatialPoint,
  } = useDrawingCanvas();

  // Shared Hand Tracking Integration
  const {
    isCameraActive,
    primaryIndexFinger,
    isFist,
  } = useSharedHandTracking();

  const [spatialCursor, setSpatialCursor] = useState<{ x: number; y: number; isDrawing: boolean } | null>(null);
  const wasDrawingRef = useRef(false);

  // Map fingertip coordinates directly to drawing canvas & draw
  useEffect(() => {
    if (!isCameraActive || !canvasRef.current) {
      if (wasDrawingRef.current) {
        stopDrawing();
        wasDrawingRef.current = false;
      }
      setSpatialCursor(null);
      return;
    }

    // Fist gesture: Erase recent stroke or rollback
    if (isFist) {
      if (canUndo) {
        undo();
      }
      stopDrawing();
      wasDrawingRef.current = false;
      setSpatialCursor(null);
      return;
    }

    if (!primaryIndexFinger) {
      if (wasDrawingRef.current) {
        stopDrawing();
        wasDrawingRef.current = false;
      }
      setSpatialCursor(null);
      return;
    }

    const canvas = canvasRef.current;

    // Map normalized 0..1 coordinates to canvas pixel coordinates
    const canvasX = primaryIndexFinger.x * canvas.width;
    const canvasY = primaryIndexFinger.y * canvas.height;

    const isDrawingState = primaryIndexFinger.isExtended;

    setSpatialCursor({
      x: canvasX,
      y: canvasY,
      isDrawing: isDrawingState,
    });

    if (isDrawingState) {
      addSpatialPoint(canvasX, canvasY, !wasDrawingRef.current);
      wasDrawingRef.current = true;
    } else {
      if (wasDrawingRef.current) {
        stopDrawing();
        wasDrawingRef.current = false;
      }
    }
  }, [
    isCameraActive,
    primaryIndexFinger,
    isFist,
    canUndo,
    undo,
    stopDrawing,
    addSpatialPoint,
    canvasRef,
  ]);

  // Handle Save Trigger
  const handleOpenSaveDialog = () => {
    setSaveDialogOpen(true);
  };

  const handleConfirmSave = (title: string) => {
    const dataUrl = exportAsPng();
    if (!dataUrl) return;

    const newArtwork: SavedArtwork = {
      id: `art-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      title,
      createdAt: Date.now(),
      dataUrl,
      strokeCount: strokes.length,
      background,
    };

    const success = drawingStorage.saveArtwork(newArtwork);
    if (success) {
      setSavedArtworks(drawingStorage.getArtworks());
      setSaveDialogOpen(false);
    }
  };

  // Handle Reopening Artwork from Gallery
  const handleReopenArtwork = (artwork: SavedArtwork) => {
    loadArtworkDataUrl(artwork.dataUrl, artwork.background);
    setCurrentView('studio');
  };

  // Handle Deleting Artwork
  const handleDeleteArtwork = (id: string) => {
    drawingStorage.deleteArtwork(id);
    setSavedArtworks(drawingStorage.getArtworks());
  };

  // Handle Export PNG
  const handleExportPng = () => {
    const dataUrl = exportAsPng();
    if (!dataUrl) return;

    const link = document.createElement('a');
    link.download = `air-drawing-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  // Handle Clear with confirmation
  const handleClearWithConfirm = () => {
    if (strokes.length === 0) return;
    if (window.confirm('Clear the entire canvas? Unsaved progress will be lost.')) {
      clearCanvas();
    }
  };

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* 1. STUDIO HEADER                                         */}
      {/* ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="w-9 h-9 rounded-xl border border-border/80 flex items-center justify-center text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
                Creative Studio
              </span>
              <span className="text-border">•</span>
              <Badge variant="accent">
                <Sparkles className="w-3 h-3 mr-1" />
                Zero-Touch Vector Inking
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight font-display">
              Gesture Drawing Studio
            </h1>
          </div>
        </div>

        {/* Top Actions: Gallery, Tutorials, Settings */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {currentView === 'studio' ? (
            <button
              onClick={() => setCurrentView('gallery')}
              className="px-3.5 py-2 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-surface-muted transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <ImageIcon className="w-3.5 h-3.5 text-accent" />
              Gallery ({savedArtworks.length})
            </button>
          ) : (
            <button
              onClick={() => setCurrentView('studio')}
              className="px-3.5 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Paintbrush className="w-3.5 h-3.5" />
              Return to Canvas
            </button>
          )}

          <button
            onClick={() => onNavigate('tutorials')}
            className="px-3 py-2 rounded-xl border border-border text-xs font-semibold text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors flex items-center gap-1.5 cursor-pointer"
            title="View Gesture Drawing Tutorials"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tutorials</span>
          </button>

          <button
            onClick={() => onNavigate('settings')}
            className="p-2 rounded-xl border border-border text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. MAIN VIEW SWITCHER: GALLERY vs STUDIO WORKSPACE       */}
      {/* ======================================================== */}
      {currentView === 'gallery' ? (
        <ArtworkGallery
          artworks={savedArtworks}
          onReopen={handleReopenArtwork}
          onDelete={handleDeleteArtwork}
          onBackToStudio={() => setCurrentView('studio')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Drawing Canvas (8 Columns on desktop) */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            <DrawingCanvas
              canvasRef={canvasRef}
              background={background}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              spatialCursor={spatialCursor}
            />

            {/* Quick Canvas Status Bar */}
            <div className="flex flex-wrap items-center justify-between text-xs text-foreground-muted px-2">
              <div className="flex items-center gap-3">
                <span className="font-mono">
                  Strokes: <strong className="text-foreground">{strokes.length}</strong>
                </span>
                <span>•</span>
                <span>
                  Active Tool:{' '}
                  <strong className="text-accent capitalize">{tool}</strong>
                </span>
                <span>•</span>
                <span>
                  Size: <strong className="text-foreground">{brushSize}px</strong>
                </span>
              </div>
              <span className="text-[11px] font-mono">
                Click & drag to draw • Touch supported
              </span>
            </div>
          </div>

          {/* Right Sidebar Controls (4 Columns on desktop) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Drawing Toolbar (Colors, Tools, Sizes, Undo/Redo, Export) */}
            <DrawingToolbar
              tool={tool}
              onSelectTool={setTool}
              color={color}
              onSelectColor={setColor}
              brushSize={brushSize}
              onSelectBrushSize={setBrushSize}
              canUndo={canUndo}
              canRedo={canRedo}
              onUndo={undo}
              onRedo={redo}
              onClear={handleClearWithConfirm}
              onSave={handleOpenSaveDialog}
              onExport={handleExportPng}
              background={background}
              onSelectBackground={setBackground}
              showGrid={showGrid}
              onToggleGrid={() => setShowGrid((g) => !g)}
            />

            {/* Optical Camera Gesture Preview & Spatial HUD */}
            <GestureControlPanel
              onOpenTutorials={() => onNavigate('tutorials')}
            />
          </div>
        </div>
      )}

      {/* Save Artwork Modal Dialog */}
      <SaveArtworkDialog
        isOpen={saveDialogOpen}
        onClose={() => setSaveDialogOpen(false)}
        onConfirmSave={handleConfirmSave}
        previewDataUrl={exportAsPng()}
      />
    </div>
  );
};

export default DrawingStudioPage;
