import React from 'react';
import { motion } from 'framer-motion';
import {
  Image as ImageIcon,
  Trash2,
  FolderOpen,
  Calendar,
  Layers,
  ArrowLeft,
  Download,
} from 'lucide-react';
import { SavedArtwork } from '@/types/drawingTypes';
import { Badge } from '@/components/ui';

interface ArtworkGalleryProps {
  artworks: SavedArtwork[];
  onReopen: (artwork: SavedArtwork) => void;
  onDelete: (id: string) => void;
  onBackToStudio: () => void;
}

export const ArtworkGallery: React.FC<ArtworkGalleryProps> = ({
  artworks,
  onReopen,
  onDelete,
  onBackToStudio,
}) => {
  const handleDownload = (artwork: SavedArtwork) => {
    const link = document.createElement('a');
    link.download = `${artwork.title.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = artwork.dataUrl;
    link.click();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/80">
        <div>
          <button
            onClick={onBackToStudio}
            className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground font-semibold mb-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Drawing Studio
          </button>
          <div className="flex items-center gap-2">
            <Badge variant="accent">
              <ImageIcon className="w-3.5 h-3.5 mr-1" />
              Local Storage Archive
            </Badge>
            <Badge variant="neutral">
              {artworks.length} {artworks.length === 1 ? 'Piece' : 'Pieces'}
            </Badge>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight font-display mt-1">
            Artwork Gallery
          </h2>
          <p className="text-xs sm:text-sm text-foreground-muted">
            All spatial drawings and sketches saved privately in your local browser storage.
          </p>
        </div>

        <button
          onClick={onBackToStudio}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all shadow-xs cursor-pointer"
        >
          New Drawing +
        </button>
      </div>

      {/* Empty State */}
      {artworks.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-surface border border-border/80 p-8 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-surface-muted border border-border/80 flex items-center justify-center mx-auto text-foreground-muted">
            <ImageIcon className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-foreground font-display">
              No saved artwork yet
            </h3>
            <p className="text-xs text-foreground-muted max-w-sm mx-auto">
              Create a freehand sketch in the Gesture Drawing Studio and click "Save Artwork" to preserve your creations here.
            </p>
          </div>
          <button
            onClick={onBackToStudio}
            className="px-4 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            Start Drawing
          </button>
        </div>
      ) : (
        /* Artwork Cards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {artworks.map((artwork) => (
            <motion.div
              key={artwork.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="group rounded-2xl bg-surface border border-border/80 hover:border-accent/40 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
            >
              {/* Artwork Canvas Thumbnail */}
              <div
                className={`relative aspect-video w-full flex items-center justify-center p-3 border-b border-border/60 ${
                  artwork.background === 'dark'
                    ? 'bg-[#0b192c]'
                    : artwork.background === 'icy-blue'
                    ? 'bg-sky-50/50'
                    : 'bg-white'
                }`}
              >
                <img
                  src={artwork.dataUrl}
                  alt={artwork.title}
                  className="max-h-full max-w-full object-contain rounded-lg shadow-xs"
                />

                {/* Quick Action Overlay on hover */}
                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-xs">
                  <button
                    onClick={() => onReopen(artwork)}
                    className="p-2.5 rounded-xl bg-white text-slate-900 hover:bg-sky-50 text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                    title="Open on Canvas"
                  >
                    <FolderOpen className="w-4 h-4 text-accent" />
                    Open
                  </button>
                  <button
                    onClick={() => handleDownload(artwork)}
                    className="p-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-all cursor-pointer"
                    title="Download PNG"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${artwork.title}"?`)) {
                        onDelete(artwork.id);
                      }
                    }}
                    className="p-2.5 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-white text-xs font-bold transition-all cursor-pointer"
                    title="Delete Artwork"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Artwork Metadata */}
              <div className="p-4 space-y-3">
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-foreground group-hover:text-accent transition-colors font-display truncate">
                    {artwork.title}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-foreground-muted">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(artwork.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      {artwork.strokeCount} {artwork.strokeCount === 1 ? 'stroke' : 'strokes'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                  <button
                    onClick={() => onReopen(artwork)}
                    className="text-xs font-bold text-accent hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Load into Studio →
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${artwork.title}"?`)) {
                        onDelete(artwork.id);
                      }
                    }}
                    className="text-foreground-muted hover:text-rose-500 p-1 transition-colors cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
