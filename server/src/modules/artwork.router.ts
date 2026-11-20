import { Router, Response, NextFunction } from 'express';
import { db } from '../db/index.js';
import { ApiResponse, SavedArtwork } from '../types/index.js';
import { optionalAuth, AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const artworkRouter = Router();

// Sanitizer for SVG markup to prevent XSS / malicious scripts injection
function sanitizeSvg(content: string): string {
  if (!content) return '';
  // If it's a data URL image/png, return as-is
  if (content.startsWith('data:image/')) {
    return content;
  }
  // Strip out <script> tags, onload, onerror, javascript: protocols
  return content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\bon\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, 'blocked:');
}

// GET /api/artworks
artworkRouter.get('/', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const artworks = await db.getArtworks(targetUserId);

    const response: ApiResponse<SavedArtwork[]> = {
      success: true,
      data: artworks,
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
});

// GET /api/artworks/:id
artworkRouter.get('/:id', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || undefined);

    const artwork = await db.getArtworkById(rawId, targetUserId);
    if (!artwork) {
      res.status(404).json({
        success: false,
        error: `Artwork not found or access denied: ${rawId}`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: artwork,
      timestamp: new Date().toISOString(),
    } as ApiResponse<SavedArtwork>);
  } catch (err) {
    next(err);
  }
});

// POST /api/artworks
artworkRouter.post('/', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { title, svgData, thumbnail, strokeCount, background } = req.body;

    if (!title || !svgData) {
      res.status(400).json({
        success: false,
        error: 'Missing required attributes: title and svgData are mandatory',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Size limit check (max 8MB payload)
    if (typeof svgData === 'string' && svgData.length > 8 * 1024 * 1024) {
      res.status(413).json({
        success: false,
        error: 'Artwork data exceeds maximum allowable size (8MB)',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const sanitizedSvg = sanitizeSvg(svgData);
    const sanitizedThumbnail = thumbnail ? sanitizeSvg(thumbnail) : undefined;
    const effectiveUserId = req.user ? req.user.id : (req.body.userId || 'demo-user-1');

    const artwork: SavedArtwork = {
      id: `art-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: effectiveUserId,
      title: String(title).trim(),
      svgData: sanitizedSvg,
      thumbnail: sanitizedThumbnail,
      strokeCount: typeof strokeCount === 'number' ? strokeCount : 0,
      background: background || 'white',
      createdAt: Date.now(),
    };

    const saved = await db.saveArtwork(artwork);

    const response: ApiResponse<SavedArtwork> = {
      success: true,
      data: saved,
      timestamp: new Date().toISOString(),
    };
    res.status(201).json(response);
  } catch (err) {
    next(err);
  }
});

// PUT /api/artworks/:id
artworkRouter.put('/:id', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { title, svgData, thumbnail, strokeCount, background } = req.body;
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || undefined);

    const sanitizedSvg = svgData ? sanitizeSvg(svgData) : undefined;
    const sanitizedThumbnail = thumbnail ? sanitizeSvg(thumbnail) : undefined;

    const updated = await db.updateArtwork(
      rawId,
      {
        title: title ? String(title).trim() : undefined,
        svgData: sanitizedSvg,
        thumbnail: sanitizedThumbnail,
        strokeCount,
        background,
      },
      targetUserId
    );

    if (!updated) {
      res.status(404).json({
        success: false,
        error: `Artwork not found or unauthorized to update (${rawId})`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: updated,
      timestamp: new Date().toISOString(),
    } as ApiResponse<SavedArtwork>);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/artworks/:id
artworkRouter.delete('/:id', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || undefined);

    const success = await db.deleteArtwork(rawId, targetUserId);
    if (!success) {
      res.status(404).json({
        success: false,
        error: `Artwork not found or unauthorized to delete (${rawId})`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Artwork deleted successfully',
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});
