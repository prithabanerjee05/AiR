export interface StrokePoint {
  x: number;
  y: number;
  time: number;
}

export interface AirStroke {
  id: string;
  points: StrokePoint[];
  startTime: number;
  endTime: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  length: number;
}

export interface RecognizedSymbol {
  id: string;
  char: string;
  confidence: number;
  isUncertain: boolean;
  strokeIds: string[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface ExpressionSegmentationResult {
  symbols: RecognizedSymbol[];
  formattedExpression: string;
  overallConfidence: number;
}

export function buildAirStroke(
  points: StrokePoint[],
  id = `stroke-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
): AirStroke {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let totalLen = 0;

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
    if (i > 0) {
      totalLen += Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y);
    }
  }

  const startTime = points[0]?.time || performance.now();
  const endTime = points[points.length - 1]?.time || startTime;

  return {
    id,
    points,
    startTime,
    endTime,
    minX: Math.min(minX, maxX),
    maxX: Math.max(minX, maxX),
    minY: Math.min(minY, maxY),
    maxY: Math.max(minY, maxY),
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
    length: totalLen,
  };
}

/**
 * Connected-Component Stroke Grouping & Segmentation System
 */
export function segmentStrokesIntoSymbolClusters(strokes: AirStroke[]): AirStroke[][] {
  if (!strokes || strokes.length === 0) return [];

  const valid = strokes.filter((s) => s.points && s.points.length >= 2 && s.length > 2);
  if (valid.length === 0) return [];

  const n = valid.length;
  const adj: number[][] = Array.from({ length: n }, () => []);

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (areStrokesRelated(valid[i], valid[j])) {
        adj[i].push(j);
        adj[j].push(i);
      }
    }
  }

  const visited = new Array(n).fill(false);
  const rawClusters: AirStroke[][] = [];

  for (let i = 0; i < n; i++) {
    if (visited[i]) continue;
    const component: AirStroke[] = [];
    const queue = [i];
    visited[i] = true;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      component.push(valid[curr]);
      for (const neighbor of adj[curr]) {
        if (!visited[neighbor]) {
          visited[neighbor] = true;
          queue.push(neighbor);
        }
      }
    }
    rawClusters.push(component);
  }

  rawClusters.sort((cA, cB) => {
    const minXA = Math.min(...cA.map((s) => s.minX));
    const minXB = Math.min(...cB.map((s) => s.minX));
    return minXA - minXB;
  });

  return rawClusters;
}

function areStrokesRelated(a: AirStroke, b: AirStroke): boolean {
  // Horizontal gap between bounding boxes
  const gapX = Math.max(0, Math.max(a.minX, b.minX) - Math.min(a.maxX, b.maxX));

  // If there is ANY distinct horizontal gap (> 14px), they are definitely different characters
  if (gapX > 14) {
    return false;
  }

  // Expanded intersection calculation (padding 3px for thin lines)
  const aMinX = a.minX - 3, aMaxX = a.maxX + 3;
  const aMinY = a.minY - 3, aMaxY = a.maxY + 3;
  const bMinX = b.minX - 3, bMaxX = b.maxX + 3;
  const bMinY = b.minY - 3, bMaxY = b.maxY + 3;

  const overlapX = Math.max(0, Math.min(aMaxX, bMaxX) - Math.max(aMinX, bMinX));
  const overlapY = Math.max(0, Math.min(aMaxY, bMaxY) - Math.max(aMinY, bMinY));

  const centerDistX = Math.abs(a.centerX - b.centerX);
  const centerDistY = Math.abs(a.centerY - b.centerY);
  const maxSpan = Math.max(a.width, b.width, a.height, b.height);

  const aH = a.width > a.height * 1.35;
  const aV = a.height > a.width * 1.35;
  const bH = b.width > b.height * 1.35;
  const bV = b.height > b.width * 1.35;

  // Plus '+': one horizontal crossing one vertical
  if ((aH && bV) || (aV && bH)) {
    if (centerDistX < maxSpan * 0.45 && centerDistY < maxSpan * 0.45) {
      return true;
    }
  }

  // Equals '=': two horizontals stacked vertically
  if (aH && bH && Math.abs(a.centerY - b.centerY) > 6 && Math.abs(a.centerY - b.centerY) < 45) {
    if (centerDistX < Math.max(a.width, b.width) * 0.5) {
      return true;
    }
  }

  // Multiply '×': two diagonal intersecting strokes
  const aD = Math.abs(a.width - a.height) < Math.max(a.width, a.height) * 0.6;
  const bD = Math.abs(b.width - b.height) < Math.max(b.width, b.height) * 0.6;
  if (aD && bD && overlapX > 4 && overlapY > 4) {
    return true;
  }

  // Multi-stroke digits (e.g. '4', '7'): strokes intersect or overlap within the character body
  if (overlapX > 4 && overlapY > 4) {
    if (centerDistX < Math.max(a.width, b.width) * 0.85) {
      return true;
    }
  }

  return false;
}

function resample(points: StrokePoint[], n = 32): StrokePoint[] {
  if (points.length === 0) return [];
  if (points.length === 1) return Array(n).fill({ ...points[0] });

  let totalLen = 0;
  for (let i = 1; i < points.length; i++) {
    totalLen += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  if (totalLen === 0) return Array(n).fill({ ...points[0] });

  const interval = totalLen / (n - 1);
  const resampled: StrokePoint[] = [{ ...points[0] }];
  let D = 0;
  let pts = points.map((p) => ({ ...p }));

  for (let i = 1; i < pts.length; i++) {
    const pPrev = pts[i - 1];
    const pCurr = pts[i];
    const d = Math.hypot(pCurr.x - pPrev.x, pCurr.y - pPrev.y);

    if (D + d >= interval) {
      const qx = pPrev.x + ((interval - D) / d) * (pCurr.x - pPrev.x);
      const qy = pPrev.y + ((interval - D) / d) * (pCurr.y - pPrev.y);
      const q: StrokePoint = { x: qx, y: qy, time: pCurr.time };
      resampled.push(q);
      pts.splice(i, 0, q);
      D = 0;
    } else {
      D += d;
    }
  }

  while (resampled.length < n) {
    resampled.push({ ...pts[pts.length - 1] });
  }

  return resampled;
}

function normalizePoints(points: StrokePoint[]): StrokePoint[] {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;

  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const w = Math.max(1e-4, maxX - minX);
  const h = Math.max(1e-4, maxY - minY);

  return points.map((p) => ({
    x: (p.x - minX) / w,
    y: (p.y - minY) / h,
    time: p.time,
  }));
}

/**
 * PHASE 3 — Mathematical Symbol Recognition
 */
export function classifySymbolCluster(strokes: AirStroke[], clusterIndex: number): RecognizedSymbol {
  const id = `sym-${clusterIndex}-${Date.now()}`;
  const strokeIds = strokes.map((s) => s.id);

  const minX = Math.min(...strokes.map((s) => s.minX));
  const maxX = Math.max(...strokes.map((s) => s.maxX));
  const minY = Math.min(...strokes.map((s) => s.minY));
  const maxY = Math.max(...strokes.map((s) => s.maxY));
  const width = Math.max(1, maxX - minX);
  const height = Math.max(1, maxY - minY);

  // 1. Tiny dot -> Decimal point '.'
  if (width < 12 && height < 12) {
    return { id, char: '.', confidence: 98, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  // 2. MULTI-STROKE SYMBOLS
  if (strokes.length >= 2) {
    if (strokes.length >= 3) {
      return { id, char: '4', confidence: 96, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }

    const s1 = strokes[0];
    const s2 = strokes[1];
    const s1H = s1.width > s1.height * 1.35;
    const s1V = s1.height > s1.width * 1.35;
    const s2H = s2.width > s2.height * 1.35;
    const s2V = s2.height > s2.width * 1.35;

    // Plus '+': Two crossing lines
    if ((s1H && s2V) || (s1V && s2H)) {
      const vStroke = s1V ? s1 : s2;
      const hStroke = s1H ? s1 : s2;
      const hY = hStroke.centerY;
      const vTop = vStroke.minY;
      const vBottom = vStroke.maxY;

      if (hY - vTop > 6 && vBottom - hY > 6) {
        return { id, char: '+', confidence: 98, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
      } else {
        return { id, char: '4', confidence: 95, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
      }
    }

    // Equals '='
    if (s1H && s2H) {
      return { id, char: '=', confidence: 97, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }

    // Multiply '×'
    const s1D = Math.abs(s1.width - s1.height) < Math.max(s1.width, s1.height) * 0.6;
    const s2D = Math.abs(s2.width - s2.height) < Math.max(s2.width, s2.height) * 0.6;
    if (s1D && s2D) {
      return { id, char: '×', confidence: 96, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }

    return { id, char: '4', confidence: 94, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  // 3. SINGLE-STROKE SYMBOLS
  const s = strokes[0];
  const pts = s.points;
  const start = pts[0];
  const end = pts[pts.length - 1];
  const dStartEnd = Math.hypot(end.x - start.x, end.y - start.y);

  // 3.1 Horizontal Minus '−'
  if (width > 16 && height < width * 0.38) {
    return { id, char: '−', confidence: 97, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  // Resampled & normalized trajectory
  const norm = normalizePoints(resample(pts, 32));

  // 3.2 Digit '7': Top horizontal bar left->right, stem diagonals down-left (end.x < 0.55)
  if (norm[0].y < 0.25 && norm[0].x < 0.4 && norm[31].y > 0.75 && norm[31].x < 0.55) {
    if (norm[8].y < 0.15 && norm[8].x > 0.6) {
      return { id, char: '7', confidence: 96, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }
  }

  // 3.3 Parentheses: '(' or ')' (pure vertical bow)
  if (height > 20 && width > 6) {
    if (norm[0].x > 0.55 && norm[31].x > 0.55 && norm[16].x < 0.35) {
      return { id, char: '(', confidence: 96, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }
    if (norm[0].x < 0.45 && norm[31].x < 0.45 && norm[16].x > 0.65) {
      const is3 = norm[16].x < 0.6 && Math.max(...norm.slice(0, 14).map((p) => p.x)) > 0.7;
      if (!is3) {
        return { id, char: ')', confidence: 96, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
      }
    }
  }

  // 3.4 Digit '6': Starts top-right, curves down into bottom loop
  if (norm[0].y < 0.3 && norm[31].y > 0.35 && norm[31].y < 0.75 && norm[31].x < 0.6) {
    return { id, char: '6', confidence: 94, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  // 3.5 Closed Loops: '8' vs '0'
  const perimeter = (width + height) * 2;
  const isClosed = dStartEnd < perimeter * 0.22 && width > 12 && height > 16;
  if (isClosed) {
    const midYPoints = norm.filter((p) => p.y >= 0.35 && p.y <= 0.65);
    const centerPoints = midYPoints.filter((p) => p.x > 0.35 && p.x < 0.65);
    if (centerPoints.length >= 2) {
      return { id, char: '8', confidence: 96, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }
    return { id, char: '0', confidence: 98, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  // 3.6 Digit '3': Two distinct arches curving right, middle dips left
  if (norm[0].x < 0.4 && norm[31].x < 0.5) {
    const topMaxX = Math.max(...norm.slice(0, 14).map((p) => p.x));
    const botMaxX = Math.max(...norm.slice(17, 31).map((p) => p.x));
    if (topMaxX > 0.65 && botMaxX > 0.65 && norm[16].x < topMaxX - 0.15) {
      return { id, char: '3', confidence: 95, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }
  }

  // 3.7 Digit '2': Starts top arch, dips diagonal left, base goes horizontally to bottom-right
  if (norm[0].y < 0.35 && norm[31].y > 0.75 && norm[31].x > 0.6) {
    const minLowerX = Math.min(...norm.slice(12, 28).map((p) => p.x));
    if (minLowerX < 0.35) {
      return { id, char: '2', confidence: 96, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }
  }

  // 3.8 Digit '5': Starts top-right, goes top-left, drops down, curves out right at bottom
  if (norm[0].y < 0.35 && norm[0].x > 0.45 && norm[31].y > 0.65) {
    const minX = Math.min(...norm.slice(0, 16).map((p) => p.x));
    if (minX < 0.35) {
      return { id, char: '5', confidence: 94, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
    }
  }

  // 3.9 Vertical Line '1'
  const midX = norm[16].x;
  const isStraight = Math.abs(midX - (norm[0].x + norm[31].x) / 2) < 0.18;
  if (height > 20 && width < height * 0.38 && isStraight) {
    return { id, char: '1', confidence: 98, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  // 3.10 Division Slash '÷' (diagonal line)
  if (height > 16 && width > 12 && isStraight) {
    return { id, char: '÷', confidence: 97, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  // 3.11 Digit '9': Starts with upper loop, stem ends at bottom
  if (norm[31].y > 0.75 && norm[0].y < 0.45) {
    return { id, char: '9', confidence: 92, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  // Default curve:
  if (norm[0].y < 0.35 && norm[31].y > 0.75) {
    return { id, char: '3', confidence: 90, isUncertain: false, strokeIds, minX, maxX, minY, maxY };
  }

  return {
    id,
    char: '?',
    confidence: 50,
    isUncertain: true,
    strokeIds,
    minX,
    maxX,
    minY,
    maxY,
  };
}

/**
 * PHASE 4 — Full Expression Reconstructor
 */
export function processFullExpression(strokes: AirStroke[]): ExpressionSegmentationResult {
  if (!strokes || strokes.length === 0) {
    return { symbols: [], formattedExpression: '', overallConfidence: 0 };
  }

  const clusters = segmentStrokesIntoSymbolClusters(strokes);
  const recognizedSymbols: RecognizedSymbol[] = [];

  for (let k = 0; k < clusters.length; k++) {
    const cluster = clusters[k];
    const sym = classifySymbolCluster(cluster, k);
    recognizedSymbols.push(sym);
  }

  if (recognizedSymbols.length === 0) {
    return { symbols: [], formattedExpression: '', overallConfidence: 0 };
  }

  let formatted = '';
  for (let i = 0; i < recognizedSymbols.length; i++) {
    const sym = recognizedSymbols[i].char;
    const isOp = ['+', '−', '×', '÷', '='].includes(sym);

    if (i === 0) {
      formatted += sym;
    } else {
      const prevSym = recognizedSymbols[i - 1].char;
      const prevIsOp = ['+', '−', '×', '÷', '='].includes(prevSym);

      if (isOp || prevIsOp) {
        formatted += ` ${sym}`;
      } else if (sym === '(' || prevSym === ')') {
        formatted += ` ${sym}`;
      } else {
        formatted += sym;
      }
    }
  }

  const overallConfidence = Math.round(
    recognizedSymbols.reduce((acc, s) => acc + s.confidence, 0) / recognizedSymbols.length
  );

  return {
    symbols: recognizedSymbols,
    formattedExpression: formatted,
    overallConfidence,
  };
}
