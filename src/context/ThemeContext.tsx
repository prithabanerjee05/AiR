import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PastelThemeId, PASTEL_THEMES, ThemeConfig } from '@/types/themeTypes';
import { fetchApi } from '@/lib/apiClient';

const THEME_STORAGE_KEY = 'air_selected_pastel_theme_v1';
const THEME_ONBOARDED_KEY = 'air_theme_onboarding_completed_v1';

interface ThemeContextType {
  currentTheme: PastelThemeId;
  themeConfig: ThemeConfig;
  setTheme: (themeId: PastelThemeId) => void;
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<PastelThemeId>(() => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (
        stored === 'blue' ||
        stored === 'baby-pink' ||
        stored === 'pastel-yellow' ||
        stored === 'pastel-green' ||
        stored === 'pastel-red'
      ) {
        return stored as PastelThemeId;
      }
    } catch (e) {
      console.warn('Failed to load theme from localStorage:', e);
    }
    return 'blue';
  });

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_ONBOARDED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // On mount, synchronize with backend preferences if available
  useEffect(() => {
    let isMounted = true;
    async function loadRemotePreferences() {
      try {
        const res = await fetchApi<{ themeId?: string }>('/preferences');
        if (isMounted && res.success && res.data?.themeId) {
          const remoteTheme = res.data.themeId as PastelThemeId;
          if (
            remoteTheme === 'blue' ||
            remoteTheme === 'baby-pink' ||
            remoteTheme === 'pastel-yellow' ||
            remoteTheme === 'pastel-green' ||
            remoteTheme === 'pastel-red'
          ) {
            setCurrentTheme(remoteTheme);
          }
        }
      } catch (err) {
        console.warn('Backend preferences sync fallback:', err);
      }
    }

    loadRemotePreferences();
    return () => {
      isMounted = false;
    };
  }, []);

  // Apply data-theme attribute on document root
  useEffect(() => {
    const root = document.documentElement;
    if (currentTheme === 'blue') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', currentTheme);
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch (e) {
      console.warn('Failed to persist theme:', e);
    }
  }, [currentTheme]);

  const setTheme = useCallback((themeId: PastelThemeId) => {
    setCurrentTheme(themeId);
    // Asynchronously update remote preferences
    fetchApi('/preferences', {
      method: 'PUT',
      body: JSON.stringify({ themeId }),
    }).catch((err) => {
      console.warn('Failed to persist theme to backend:', err);
    });
  }, []);

  const completeOnboarding = useCallback(() => {
    setHasCompletedOnboarding(true);
    try {
      localStorage.setItem(THEME_ONBOARDED_KEY, 'true');
    } catch (e) {
      console.warn('Failed to persist onboarding state:', e);
    }
  }, []);

  const themeConfig = PASTEL_THEMES.find((t) => t.id === currentTheme) || PASTEL_THEMES[0];

  return (
    <ThemeContext.Provider
      value={{
        currentTheme,
        themeConfig,
        setTheme,
        hasCompletedOnboarding,
        completeOnboarding,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
