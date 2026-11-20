import React from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  Paintbrush,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui';
import {
  ModuleCard,
  TutorialAccessCard,
  QuickAccess,
} from '@/components/dashboard';
import { ZeroTouchDashboardController } from '@/components/dashboard/ZeroTouchDashboardController';
import { AppRoute } from '@/hooks/useRouter';

interface DashboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-10">
      {/* ======================================================== */}
      {/* 1. WELCOME SECTION                                       */}
      {/* ======================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/80"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="accent">
              <Sparkles className="w-3 h-3 mr-1" />
              Touchless Interaction Hub
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground font-display">
            Welcome to AiR.
          </h1>
          <p className="text-sm sm:text-base text-foreground-muted max-w-xl">
            Your space to calculate, create and learn beyond touch.
          </p>
        </div>

        {/* Dynamic & Functional Zero-Touch Spatial Active Controller */}
        <ZeroTouchDashboardController onNavigate={onNavigate} />
      </motion.section>

      {/* ======================================================== */}
      {/* 2. THREE PRIMARY MODULE CARDS                            */}
      {/* ======================================================== */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground font-display">
            Interaction Modalities
          </h2>
          <p className="text-xs text-foreground-muted">
            Select a specialized spatial workspace to launch
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* CARD 1 — MATHEMATICAL CALCULATOR */}
          <ModuleCard
            title="Mathematical Calculator"
            description="Calculate naturally using finger gestures, voice commands and air writing."
            tag="Equation Solver"
            buttonText="Open Calculator"
            icon={<Calculator className="w-6 h-6" />}
            spatialModuleId="calculator"
            onClick={() => onNavigate('calculator')}
          />

          {/* CARD 2 — GESTURE DRAWING */}
          <ModuleCard
            title="Gesture Drawing"
            description="Transform natural hand movements into digital drawings and creative expressions."
            tag="Vector Studio"
            buttonText="Open Drawing Studio"
            icon={<Paintbrush className="w-6 h-6" />}
            spatialModuleId="drawing"
            onClick={() => onNavigate('drawing')}
          />

          {/* CARD 3 — INTERACTIVE LEARNING */}
          <ModuleCard
            title="Interactive Learning"
            description="Explore concepts and learn through engaging gesture-based interactions."
            tag="Spatial Academy"
            buttonText="Start Learning"
            icon={<BookOpen className="w-6 h-6" />}
            spatialModuleId="learning"
            onClick={() => onNavigate('learning')}
          />
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. TUTORIAL CENTRE ENTRY POINT                           */}
      {/* ======================================================== */}
      <section>
        <TutorialAccessCard onExplore={() => onNavigate('tutorials')} />
      </section>

      {/* ======================================================== */}
      {/* 4. WORKSPACE & QUICK ACCESS                              */}
      {/* ======================================================== */}
      <section>
        <QuickAccess onNavigate={onNavigate} />
      </section>
    </div>
  );
};
