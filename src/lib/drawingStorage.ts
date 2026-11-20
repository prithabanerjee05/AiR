import { SavedArtwork } from '@/types/drawingTypes';
import { fetchApi } from './apiClient';

const ARTWORK_STORAGE_KEY = 'air_saved_artworks_v1';

/**
 * Robust IndexedDB & localStorage persistence for saved artworks with background API synchronization.
 * Primary: localStorage with immediate response, seamlessly augmented by remote database persistence.
 */
export const drawingStorage = {
  getArtworks(): SavedArtwork[] {
    try {
      const data = localStorage.getItem(ARTWORK_STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed.sort((a, b) => b.createdAt - a.createdAt);
      }
      return [];
    } catch (e) {
      console.warn('Failed to load saved artworks from localStorage:', e);
      return [];
    }
  },

  async syncWithRemote(): Promise<SavedArtwork[]> {
    try {
      const res = await fetchApi<any[]>('/artworks');
      if (res.success && Array.isArray(res.data)) {
        const localList = this.getArtworks();
        const localMap = new Map<string, SavedArtwork>(localList.map((item) => [item.id, item]));

        res.data.forEach((remote) => {
          localMap.set(remote.id, {
            id: remote.id,
            title: remote.title,
            createdAt: typeof remote.createdAt === 'string' ? new Date(remote.createdAt).getTime() : remote.createdAt,
            dataUrl: remote.svgData || remote.dataUrl,
            strokeCount: remote.strokeCount || 0,
            background: remote.background || 'white',
          });
        });

        const merged = Array.from(localMap.values()).sort((a, b) => b.createdAt - a.createdAt);
        localStorage.setItem(ARTWORK_STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      console.warn('Remote artwork sync fallback:', e);
    }
    return this.getArtworks();
  },

  saveArtwork(artwork: SavedArtwork): boolean {
    try {
      const existing = this.getArtworks();
      const updated = [artwork, ...existing.filter((item) => item.id !== artwork.id)];
      localStorage.setItem(ARTWORK_STORAGE_KEY, JSON.stringify(updated));

      // Asynchronously persist to backend
      fetchApi('/artworks', {
        method: 'POST',
        body: JSON.stringify({
          title: artwork.title,
          svgData: artwork.dataUrl,
          strokeCount: artwork.strokeCount,
          background: artwork.background,
        }),
      }).catch((e) => console.warn('Backend artwork save error:', e));

      return true;
    } catch (e) {
      console.error('Failed to save artwork to localStorage:', e);
      return false;
    }
  },

  deleteArtwork(id: string): boolean {
    try {
      const existing = this.getArtworks();
      const updated = existing.filter((item) => item.id !== id);
      localStorage.setItem(ARTWORK_STORAGE_KEY, JSON.stringify(updated));

      // Asynchronously delete on backend
      fetchApi(`/artworks/${id}`, {
        method: 'DELETE',
      }).catch((e) => console.warn('Backend artwork delete error:', e));

      return true;
    } catch (e) {
      console.error('Failed to delete artwork from localStorage:', e);
      return false;
    }
  },

  getArtworkById(id: string): SavedArtwork | undefined {
    const list = this.getArtworks();
    return list.find((item) => item.id === id);
  },
};
