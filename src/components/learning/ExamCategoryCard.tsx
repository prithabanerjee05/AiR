import React from 'react';
import {
  GraduationCap,
  Award,
  Zap,
  Building,
  Landmark,
  Train,
  Shield,
  Compass,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { ExamInfo } from '@/types/learningTypes';
import { Card, Badge } from '@/components/ui';

interface ExamCategoryCardProps {
  exam: ExamInfo;
  onSelectExam: (exam: ExamInfo) => void;
}

export const ExamCategoryCard: React.FC<ExamCategoryCardProps> = ({
  exam,
  onSelectExam,
}) => {
  const getExamIcon = (iconName: string) => {
    switch (iconName) {
      case 'GraduationCap':
        return <GraduationCap className="w-6 h-6 text-blue-500" />;
      case 'Award':
        return <Award className="w-6 h-6 text-purple-500" />;
      case 'Zap':
        return <Zap className="w-6 h-6 text-amber-500" />;
      case 'Building':
        return <Building className="w-6 h-6 text-emerald-500" />;
      case 'Landmark':
        return <Landmark className="w-6 h-6 text-cyan-500" />;
      case 'Train':
        return <Train className="w-6 h-6 text-rose-500" />;
      case 'Shield':
        return <Shield className="w-6 h-6 text-indigo-500" />;
      default:
        return <Compass className="w-6 h-6 text-accent" />;
    }
  };

  return (
    <Card
      variant="interactive"
      onClick={() => onSelectExam(exam)}
      className="p-6 flex flex-col justify-between space-y-4 bg-surface cursor-pointer group"
      data-quiz-interactive={`exam-card-${exam.id}`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl bg-surface-muted border border-border/80 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            {getExamIcon(exam.iconName)}
          </div>
          <Badge variant="accent">{exam.badge}</Badge>
        </div>

        <div>
          <h3 className="text-base sm:text-lg font-bold text-foreground font-display group-hover:text-accent transition-colors">
            {exam.title}
          </h3>
          <p className="text-xs text-foreground-muted mt-1 leading-relaxed line-clamp-2">
            {exam.description}
          </p>
        </div>

        {/* Section Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {exam.testPattern.sections.map((sec, i) => (
            <span
              key={i}
              className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-surface-muted border border-border/60 text-foreground-muted"
            >
              {sec}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs font-bold text-foreground-muted group-hover:text-accent transition-colors">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {exam.testPattern.durationMinutes} mins • {exam.lessonsCount} Modules
        </span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </div>
    </Card>
  );
};
