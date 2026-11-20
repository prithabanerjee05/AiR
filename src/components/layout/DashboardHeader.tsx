import React, { useState } from 'react';
import { Menu, Camera, ShieldCheck, Sparkles, User as UserIcon, LogOut } from 'lucide-react';
import { Badge } from '@/components/ui';
import { ThemeSelectorDropdown } from '@/components/theme';
import { useAuth } from '@/context/AuthContext';
import { AuthModal } from '@/components/auth/AuthModal';

interface DashboardHeaderProps {
  onOpenMobileNav: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  onOpenMobileNav,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-border/70 bg-background/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
      {/* Mobile Menu Button & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileNav}
          className="md:hidden p-2 rounded-lg text-foreground-muted hover:text-foreground hover:bg-background-secondary focus:outline-none"
          aria-label="Open sidebar navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <Badge variant="accent" className="hidden sm:inline-flex">
            <Sparkles className="w-3 h-3 mr-1" />
            Active Workspace
          </Badge>
          <span className="text-xs text-foreground-subtle hidden md:inline">
            Spatial Computing Engine Ready
          </span>
        </div>
      </div>

      {/* Right Status Indicators */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* User Account Capsule / Login Trigger */}
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-xs font-semibold text-accent">
              <UserIcon className="w-3.5 h-3.5" />
              <span className="max-w-[100px] truncate">{user.name}</span>
            </div>
            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-1.5 rounded-full hover:bg-rose-500/10 text-foreground-muted hover:text-rose-500 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAuthModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-muted hover:bg-accent/10 border border-border hover:border-accent/30 text-xs font-bold text-foreground hover:text-accent transition-all cursor-pointer"
          >
            <UserIcon className="w-3.5 h-3.5 text-accent" />
            <span>Sign In</span>
          </button>
        )}

        {/* Camera Permission Readiness */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-background-secondary border border-border text-xs text-foreground-muted">
          <Camera className="w-3.5 h-3.5 text-accent" />
          <span className="hidden md:inline">Camera:</span>
          <span className="font-semibold text-foreground flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Ready
          </span>
        </div>

        {/* Client Privacy Badge */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs text-foreground-subtle">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>On-Device Neural</span>
        </div>

        {/* Theme Customizer Dropdown */}
        <ThemeSelectorDropdown />
      </div>

      {/* Auth Modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </header>
  );
};
