import React, { useState, useEffect } from 'react';
import {
  HeroSection,
  IntroSection,
  FeatureSection,
  HowItWorks,
  FinalCTA,
} from '@/components/layout';
import { WelcomeThemeModal } from '@/components/theme';
import { useTheme } from '@/context/ThemeContext';

interface LandingPageProps {
  onExplore: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onExplore }) => {
  const { hasCompletedOnboarding } = useTheme();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  useEffect(() => {
    // Show modal automatically only on first visit if onboarding not yet completed
    if (!hasCompletedOnboarding) {
      const timer = setTimeout(() => {
        setShowWelcomeModal(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [hasCompletedOnboarding]);

  return (
    <div className="flex flex-col w-full relative">
      {/* First-Visit Theme Selection Welcome Popup */}
      <WelcomeThemeModal
        isOpen={showWelcomeModal}
        onClose={() => setShowWelcomeModal(false)}
      />

      {/* 1. Hero Section with Gesti 3D AI Robot */}
      <HeroSection onExplore={onExplore} />

      {/* 2. Short Introduction Section */}
      <IntroSection />

      {/* 3. Three Core Feature Modules */}
      <FeatureSection />

      {/* 4. How It Works */}
      <HowItWorks />

      {/* 5. Final CTA */}
      <FinalCTA onExplore={onExplore} />
    </div>
  );
};
