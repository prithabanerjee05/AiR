import React from 'react';
import { TutorialHome } from '@/components/tutorials';
import { AppRoute } from '@/hooks/useRouter';

interface TutorialPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const TutorialPage: React.FC<TutorialPageProps> = ({ onNavigate }) => {
  return (
    <TutorialHome
      onBackToDashboard={() => onNavigate('dashboard')}
      onOpenCalculator={() => onNavigate('calculator')}
    />
  );
};

export default TutorialPage;
