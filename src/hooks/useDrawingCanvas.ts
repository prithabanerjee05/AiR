import { useState, useRef, useCallback, useEffect } from 'react';
import {
  DrawingStroke,
  DrawingTool,
  StrokePoint,
  CanvasBackground,
} from '@/types/drawingTypes';

interface UseDrawingCanvasProps {
  initialBackground?: CanvasBackground;
  initialColor?: string;
  initialBrushSize?: number;
}

export function useDrawingCanvas({
  initialBackground = 'white',
  initialColor = '#0b192c',
  initialBrushSize = 5,
}: UseDrawingCanvasProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<DrawingTool>('brush');
  const [color, setColor] = useState<string>(initialColor);
  const [brushSize, setBrushSize] = useState<number>(initialBrushSize);
  const [background, setBackground] = useState<CanvasBackground>(initialBackground);
  const [showGrid, setShowGrid] = useState<boolean>(false);

  // Undo / Redo Stacks of Completed Strokes
  const [strokes, setStrokes] = useState<DrawingStroke[]>([]);
  const [redoStack, setRedoStack] = useState<DrawingStroke[]>([]);

  // In-progress stroke
  const isDrawingRef = useRef<boolean>(false);
  const currentPointsRef = useRef<StrokePoint[]>([]);

  // Get background fill color for canvas
  const getBgColorHex = useCallback((bg: CanvasBackground) => {
    switch (bg) {
      case 'white':
        return '#ffffff';
      case 'icy-blue':
        return '#f0f9ff';
      case 'dark':
        return '#0b192c';
      case 'transparent':
        return null;
      default:
        return '#ffffff';
    }
  }, []);

  // Redraw the entire canvas from stroke history
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset transform & clear
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply Background Fill
    const bgFill = getBgColorHex(background);
    if (bgFill) {
      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Draw Subtle Designer Grid if enabled
    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = background === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(11, 25, 44, 0.05)';
      ctx.lineWidth = 1;
      const gridSize = 24;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Render Completed Strokes with smooth Bezier interpolation
    for (const stroke of strokes) {
      renderStroke(ctx, stroke);
    }
  }, [strokes, background, showGrid, getBgColorHex]);

  // Helper to render one smooth stroke
  const renderStroke = (ctx: CanvasRenderingContext2D, stroke: DrawingStroke) => {
    if (stroke.points.length === 0) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = stroke.size;

    if (stroke.tool === 'eraser') {
      const bgHex = getBgColorHex(background);
      if (bgHex) {
        ctx.strokeStyle = bgHex;
      } else {
        ctx.globalCompositeOperation = 'destination-out';
      }
    } else {
      ctx.strokeStyle = stroke.color;
    }

    if (stroke.points.length === 1) {
      ctx.beginPath();
      ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.size / 2, 0, Math.PI * 2);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

    for (let i = 1; i < stroke.points.length - 1; i++) {
      const p1 = stroke.points[i];
      const p2 = stroke.points[i + 1];
      const midPoint = {
        x: (p1.x + p2.x) / 2,
        y: (p1.y + p2.y) / 2,
      };
      ctx.quadraticCurveTo(p1.x, p1.y, midPoint.x, midPoint.y);
    }

    const lastPoint = stroke.points[stroke.points.length - 1];
    ctx.lineTo(lastPoint.x, lastPoint.y);
    ctx.stroke();
    ctx.restore();
  };

  // Keep canvas synced with strokes
  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  // Handle Resize smoothly while keeping content
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.parentElement) return;

    const rect = canvas.parentElement.getBoundingClientRect();

    // Set actual display size
    const displayWidth = Math.floor(rect.width);
    const displayHeight = Math.max(480, Math.floor(rect.height));

    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth;
      canvas.height = displayHeight;
      redrawCanvas();
    }
  }, [redrawCanvas]);

  useEffect(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  // Pointer event coordinate extractor
  const getCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ): StrokePoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  // Start Drawing
  const startDrawing = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const coords = getCoordinates(e);
      if (!coords) return;

      isDrawingRef.current = true;
      currentPointsRef.current = [coords];

      // Draw immediate dot
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.fillStyle = tool === 'eraser' ? (getBgColorHex(background) || '#ffffff') : color;
      ctx.beginPath();
      ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    [color, brushSize, tool, background, getBgColorHex]
  );

  // Move Drawing
  const draw = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      e.preventDefault();
      const coords = getCoordinates(e);
      if (!coords) return;

      const points = currentPointsRef.current;
      const prevCoord = points[points.length - 1];

      // Distance threshold to avoid redundant dense points
      const dist = Math.hypot(coords.x - prevCoord.x, coords.y - prevCoord.y);
      if (dist < 2) return;

      points.push(coords);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw active segment
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = brushSize;
      if (tool === 'eraser') {
        const bgHex = getBgColorHex(background);
        if (bgHex) {
          ctx.strokeStyle = bgHex;
        } else {
          ctx.globalCompositeOperation = 'destination-out';
        }
      } else {
        ctx.strokeStyle = color;
      }

      ctx.beginPath();
      ctx.moveTo(prevCoord.x, prevCoord.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      ctx.restore();
    },
    [brushSize, color, tool, background, getBgColorHex]
  );

  // End Drawing & Commit Stroke to Stack
  const stopDrawing = useCallback(() => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    if (currentPointsRef.current.length > 0) {
      const newStroke: DrawingStroke = {
        id: `stroke-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        points: [...currentPointsRef.current],
        color,
        size: brushSize,
        tool,
      };

      setStrokes((prev) => [...prev, newStroke]);
      setRedoStack([]); // New action clears redo stack
      currentPointsRef.current = [];
    }
  }, [color, brushSize, tool]);

  // Undo Last Stroke
  const undo = useCallback(() => {
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((redo) => [last, ...redo]);
      return prev.slice(0, prev.length - 1);
    });
  }, []);

  // Redo Last Stroke
  const redo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const nextStroke = prev[0];
      setStrokes((strokesList) => [...strokesList, nextStroke]);
      return prev.slice(1);
    });
  }, []);

  // Clear Canvas
  const clearCanvas = useCallback(() => {
    setStrokes([]);
    setRedoStack([]);
  }, []);

  // Load a Saved Artwork onto the canvas
  const loadArtworkDataUrl = useCallback(
    (dataUrl: string, bg: CanvasBackground) => {
      setBackground(bg);
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const bgHex = getBgColorHex(bg);
        if (bgHex) {
          ctx.fillStyle = bgHex;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = dataUrl;
    },
    [getBgColorHex]
  );

  // Export as PNG Data URL
  const exportAsPng = useCallback((): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.toDataURL('image/png');
  }, []);

  // Programmatic spatial stroke API for Hand Tracking Stylus
  const addSpatialPoint = useCallback(
    (x: number, y: number, isNewStroke: boolean = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const coords: StrokePoint = { x, y };

      if (isNewStroke || !isDrawingRef.current) {
        // Start stroke
        if (isDrawingRef.current) {
          stopDrawing();
        }
        isDrawingRef.current = true;
        currentPointsRef.current = [coords];

        ctx.save();
        ctx.lineCap = 'round';
        ctx.fillStyle = tool === 'eraser' ? (getBgColorHex(background) || '#ffffff') : color;
        ctx.beginPath();
        ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Continue stroke
        const points = currentPointsRef.current;
        const prevCoord = points[points.length - 1];
        if (!prevCoord) return;

        const dist = Math.hypot(coords.x - prevCoord.x, coords.y - prevCoord.y);
        if (dist < 2.5) return;

        points.push(coords);

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = brushSize;
        if (tool === 'eraser') {
          const bgHex = getBgColorHex(background);
          if (bgHex) {
            ctx.strokeStyle = bgHex;
          } else {
            ctx.globalCompositeOperation = 'destination-out';
          }
        } else {
          ctx.strokeStyle = color;
        }

        ctx.beginPath();
        ctx.moveTo(prevCoord.x, prevCoord.y);
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();
        ctx.restore();
      }
    },
    [brushSize, color, tool, background, getBgColorHex, stopDrawing]
  );

  return {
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
    canUndo: strokes.length > 0,
    canRedo: redoStack.length > 0,
    undo,
    redo,
    clearCanvas,
    loadArtworkDataUrl,
    exportAsPng,
    startDrawing,
    draw,
    stopDrawing,
    addSpatialPoint,
  };
}
