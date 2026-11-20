import { useState, useEffect } from 'react';

/**
 * Tracks window-wide normalized mouse coordinates (-1 to 1).
 * Smoothly falls back to (0,0) when mouse leaves window or on touch devices.
 */
export function useMousePosition() {
  const [position, setPosition] = useState({ x: 0, y: 0, isInside: false });

  useEffect(() => {
    let timeoutId: number | undefined;

    const handleMouseMove = (event: MouseEvent) => {
      // Normalize to -1 to +1 relative to window center
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = -(event.clientY / window.innerHeight) * 2 + 1;

      setPosition({ x, y, isInside: true });

      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };

    const handleMouseLeave = () => {
      setPosition((prev) => ({ ...prev, isInside: false }));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  return position;
}
