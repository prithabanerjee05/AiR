import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, X, Sparkles } from 'lucide-react';

interface SaveArtworkDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSave: (title: string) => void;
  previewDataUrl: string | null;
}

export const SaveArtworkDialog: React.FC<SaveArtworkDialogProps> = ({
  isOpen,
  onClose,
  onConfirmSave,
  previewDataUrl,
}) => {
  const [title, setTitle] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || `Spatial Sketch ${new Date().toLocaleDateString()}`;
    onConfirmSave(finalTitle);
    setTitle('');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-md p-6 rounded-3xl bg-surface border border-border shadow-2xl space-y-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <h3 className="text-base font-bold text-foreground font-display">
                Save Artwork to Gallery
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-xl text-foreground-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Thumbnail Preview */}
          {previewDataUrl && (
            <div className="relative aspect-video w-full rounded-2xl bg-surface-muted border border-border/80 overflow-hidden flex items-center justify-center p-2 shadow-inner">
              <img
                src={previewDataUrl}
                alt="Artwork Preview"
                className="max-h-full max-w-full object-contain rounded-xl"
              />
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-foreground-muted block">
                Artwork Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Celestial Orbit, Vector Geometry..."
                autoFocus
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border focus:border-accent focus:outline-none text-sm text-foreground placeholder:text-foreground-muted/60"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save to Gallery
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
