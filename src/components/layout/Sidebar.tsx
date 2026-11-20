import React from 'react';
import {
  Sparkles,
  LayoutDashboard,
  Calculator,
  Paintbrush,
  BookOpen,
  GraduationCap,
  History,
  Settings,
  ArrowLeft,
  X,
} from 'lucide-react';
import { AppRoute } from '@/hooks/useRouter';
import { cn } from '@/lib/utils';

interface SidebarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItemConfig {
  id: AppRoute;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  onNavigate,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const mainNavItems: NavItemConfig[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'calculator',
      label: 'Calculator',
      icon: <Calculator className="w-4 h-4" />,
      badge: 'Touchless',
    },
    {
      id: 'drawing',
      label: 'Drawing Studio',
      icon: <Paintbrush className="w-4 h-4" />,
    },
    {
      id: 'learning',
      label: 'Learning',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'tutorials',
      label: 'Tutorial Centre',
      icon: <GraduationCap className="w-4 h-4" />,
      badge: 'Guide',
    },
  ];

  const secondaryNavItems: NavItemConfig[] = [
    {
      id: 'history',
      label: 'History',
      icon: <History className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  const handleItemClick = (route: AppRoute) => {
    onNavigate(route);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-surface border-r border-border select-none">
      {/* Top Header & Logo */}
      <div className="h-16 px-5 border-b border-border/80 flex items-center justify-between">
        <button
          onClick={() => handleItemClick('dashboard')}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-xs group-hover:bg-accent-hover transition-colors">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold tracking-tight text-foreground font-display">
              AiR
            </span>
            <span className="text-[10px] uppercase font-semibold text-accent px-1.5 py-0.2 rounded bg-accent-subtle">
              App
            </span>
          </div>
        </button>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-foreground-muted hover:text-foreground hover:bg-background-secondary"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-foreground-subtle font-display">
            Workspace
          </div>
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150',
                    active
                      ? 'bg-accent text-white shadow-xs font-semibold'
                      : 'text-foreground-muted hover:text-foreground hover:bg-background-secondary'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={active ? 'text-white' : 'text-foreground-muted'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={cn(
                        'text-[9px] uppercase px-1.5 py-0.5 rounded font-bold tracking-wide',
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-accent/10 text-accent'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-foreground-subtle font-display">
            Preferences
          </div>
          <nav className="space-y-1">
            {secondaryNavItems.map((item) => {
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150',
                    active
                      ? 'bg-accent text-white shadow-xs font-semibold'
                      : 'text-foreground-muted hover:text-foreground hover:bg-background-secondary'
                  )}
                >
                  <span className={active ? 'text-white' : 'text-foreground-muted'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Footer Action: Return to Landing Page */}
      <div className="p-3 border-t border-border/80 bg-background-secondary/40">
        <button
          onClick={() => handleItemClick('home')}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-foreground-muted hover:text-foreground hover:bg-background-secondary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to Landing Page</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-foreground/20 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
