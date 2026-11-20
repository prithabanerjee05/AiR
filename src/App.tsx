import React, { useEffect } from 'react';
import { Layout } from '@/components/layout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LandingPage } from '@/pages/LandingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import { CalculatorPage } from '@/pages/CalculatorPage';
import { TutorialPage } from '@/pages/TutorialPage';
import { DrawingStudioPage } from '@/pages/DrawingStudioPage';
import { LearningPage } from '@/pages/LearningPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { ThemeProvider } from '@/context/ThemeContext';
import { HandTrackingProvider, useSharedHandTracking } from '@/context/HandTrackingContext';
import { AuthProvider } from '@/context/AuthContext';
import { useRouter } from '@/hooks/useRouter';
import {
  Calculator,
  Paintbrush,
  BookOpen,
  GraduationCap,
  History,
  Settings,
} from 'lucide-react';

export const AppContent: React.FC = () => {
  const { currentRoute, navigate } = useRouter();
  const { stopCamera, isCameraActive } = useSharedHandTracking();

  // Lifecycle check: whenever the user navigates back to 'home' (Landing Page) or 'settings',
  // ensure camera resources are cleanly and automatically released if left active.
  useEffect(() => {
    if ((currentRoute === 'home' || currentRoute === 'settings') && isCameraActive) {
      stopCamera();
    }
  }, [currentRoute, isCameraActive, stopCamera]);

  // 1. Landing Page View
  if (currentRoute === 'home') {
    return (
      <Layout onExplore={() => navigate('dashboard')}>
        <LandingPage onExplore={() => navigate('dashboard')} />
      </Layout>
    );
  }

  // 2. Main Dashboard View
  if (currentRoute === 'dashboard') {
    return (
      <DashboardLayout currentRoute={currentRoute} onNavigate={navigate}>
        <DashboardPage onNavigate={navigate} />
      </DashboardLayout>
    );
  }

  // 3. Mathematical Calculator View (Full Dedicated Interface)
  if (currentRoute === 'calculator') {
    return <CalculatorPage onNavigate={navigate} />;
  }

  // 4. Interactive Tutorial Centre View (Full Dedicated Curriculum & Practice Mode)
  if (currentRoute === 'tutorials') {
    return (
      <DashboardLayout currentRoute={currentRoute} onNavigate={navigate}>
        <TutorialPage onNavigate={navigate} />
      </DashboardLayout>
    );
  }

  // 5. Gesture Drawing Studio View (Full Dedicated Canvas & Gallery)
  if (currentRoute === 'drawing') {
    return (
      <DashboardLayout currentRoute={currentRoute} onNavigate={navigate}>
        <DrawingStudioPage onNavigate={navigate} />
      </DashboardLayout>
    );
  }

  // 6. Interactive Learning Academy View (Full Dedicated Lessons, Practice & Voice/Hand Gestures)
  if (currentRoute === 'learning') {
    return (
      <DashboardLayout currentRoute={currentRoute} onNavigate={navigate}>
        <LearningPage onNavigate={navigate} />
      </DashboardLayout>
    );
  }

  // 7. System & Engine Settings (with Pastel Theme Selection)
  if (currentRoute === 'settings') {
    return (
      <DashboardLayout currentRoute={currentRoute} onNavigate={navigate}>
        <SettingsPage onNavigate={navigate} />
      </DashboardLayout>
    );
  }

  // 3. Module & Preference Views (Tasteful Coming-Soon / Placeholder Screens)
  const modulePlaceholders: Record<
    string,
    {
      title: string;
      tagline: string;
      phase: string;
      description: string;
      icon: React.ReactNode;
      previewCapabilities?: string[];
    }
  > = {
    calculator: {
      title: 'Mathematical Calculator',
      tagline: 'Zero-touch equation evaluation & air writing',
      phase: 'Phase 3.0 — Coming Soon',
      description:
        'The mathematical gesture solver is actively being prepared for engine integration. You will be able to perform calculations using finger gestures, voice commands and air writing directly in front of your camera.',
      icon: <Calculator className="w-8 h-8" />,
      previewCapabilities: [
        'Single & Multi-Finger Count',
        'Operator Symbol Triggers (+, -, ×, ÷)',
        'Live AirWrite OCR',
        'Voice Speech-to-Formula',
      ],
    },
    drawing: {
      title: 'Gesture Drawing Studio',
      tagline: 'Mid-air vector drawing & tactile strokes',
      phase: 'Phase 4.0 — Coming Soon',
      description:
        'Transform spatial hand movements into clean digital drawings. Features pressure emulation via finger distance, Bezier curve smoothing, and exportable vector layers.',
      icon: <Paintbrush className="w-8 h-8" />,
      previewCapabilities: [
        'Index-Tip Spatial Stylus',
        'Pinch-to-Erase Gesture',
        'Color Palette Air-Pills',
        'SVG & PNG High-Res Export',
      ],
    },
    learning: {
      title: 'Interactive Learning Academy',
      tagline: '3D spatial geometry & interactive manipulation',
      phase: 'Phase 5.0 — Coming Soon',
      description:
        'Explore physical concepts and mathematical theorems through gesture-based 3D model rotation, tactile volume scaling, and step-by-step interactive lessons.',
      icon: <BookOpen className="w-8 h-8" />,
      previewCapabilities: [
        'Two-Handed 3D Mesh Scaling',
        'Interactive Physics Labs',
        'Guided Lesson Quizzes',
        'Spatial Concept Library',
      ],
    },
    tutorials: {
      title: 'Tutorial Centre',
      tagline: 'Interactive touchless gesture onboarding',
      phase: 'Phase 6.0 — Mandatory Guide',
      description:
        'The Tutorial Centre will teach camera positioning, Finger Count Mode, Operator gestures, Voice Mode, Combined Mode, AirWrite Mode, Gesture Drawing, and Interactive Learning through interactive hands-on feedback.',
      icon: <GraduationCap className="w-8 h-8" />,
      previewCapabilities: [
        'Camera Calibration & Angle Test',
        'Finger Gesture Recognition Trainer',
        'AirWrite Stroke Practice Pad',
        'Voice Audio Test & Microphone Check',
      ],
    },
    history: {
      title: 'Interaction History',
      tagline: 'Saved formulas, sketches & interaction logs',
      phase: 'Workspace Feature — Coming Soon',
      description:
        'Review your past touchless calculations, export saved air drawings, and audit spatial gesture session timestamps with total local privacy.',
      icon: <History className="w-8 h-8" />,
      previewCapabilities: [
        'Encrypted Local Storage',
        'Export Calculation Proofs (PDF)',
        'Vector Drawing Replay',
        'Session Analytics',
      ],
    },
    settings: {
      title: 'System & Engine Settings',
      tagline: 'Camera sensitivity, gesture thresholds & preferences',
      phase: 'Workspace Feature — Coming Soon',
      description:
        'Calibrate webcam resolution, tweak neural landmark confidence filters, choose light/dark themes, and adjust audio feedback preferences.',
      icon: <Settings className="w-8 h-8" />,
      previewCapabilities: [
        'Webcam Device Selector',
        'Hand Detection Confidence Threshold',
        'Audio Cue Volume & Sounds',
        'Theme: Light / Dark / System',
      ],
    },
  };

  const moduleData = modulePlaceholders[currentRoute] || modulePlaceholders.calculator;

  return (
    <DashboardLayout currentRoute={currentRoute} onNavigate={navigate}>
      <PlaceholderPage
        title={moduleData.title}
        tagline={moduleData.tagline}
        phase={moduleData.phase}
        description={moduleData.description}
        icon={moduleData.icon}
        previewCapabilities={moduleData.previewCapabilities}
        onBackToDashboard={() => navigate('dashboard')}
        onExploreTutorials={() => navigate('tutorials')}
      />
    </DashboardLayout>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HandTrackingProvider>
          <AppContent />
        </HandTrackingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
