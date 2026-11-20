import { useState, useEffect, useCallback } from 'react';

export type AppRoute =
  | 'home'
  | 'dashboard'
  | 'calculator'
  | 'drawing'
  | 'learning'
  | 'tutorials'
  | 'history'
  | 'settings';

export function useRouter() {
  const getInitialRoute = (): AppRoute => {
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
    if (
      [
        'home',
        'dashboard',
        'calculator',
        'drawing',
        'learning',
        'tutorials',
        'history',
        'settings',
      ].includes(hash)
    ) {
      return hash as AppRoute;
    }
    return 'home';
  };

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(getInitialRoute);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      if (
        [
          'home',
          'dashboard',
          'calculator',
          'drawing',
          'learning',
          'tutorials',
          'history',
          'settings',
        ].includes(hash)
      ) {
        setCurrentRoute(hash as AppRoute);
      } else if (!hash) {
        setCurrentRoute('home');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((route: AppRoute) => {
    window.location.hash = route === 'home' ? '' : `#/${route}`;
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { currentRoute, navigate };
}
