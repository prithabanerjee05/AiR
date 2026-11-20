import React, { useState } from 'react';
import {
  ChevronLeft,
  ArrowRight,
  Play,
} from 'lucide-react';
import { ExamInfo, LearningSubject, LearningLesson } from '@/types/learningTypes';
import { LEARNING_SUBJECTS } from '@/lib/learningData';
import { Card, Button, Badge } from '@/components/ui';

interface ExamDashboardProps {
  exam: ExamInfo;
  completedLessonIds: string[];
  onSelectLesson: (lesson: LearningLesson, categoryTitle: string) => void;
  onLaunchExamQuiz: (subject: LearningSubject) => void;
  onBack: () => void;
}

export const ExamDashboard: React.FC<ExamDashboardProps> = ({
  exam,
  completedLessonIds,
  onSelectLesson,
  onLaunchExamQuiz,
  onBack,
}) => {
  // Find subjects belonging to this exam category or matching examGroups
  const relevantSubjects = LEARNING_SUBJECTS.filter((s) => {
    if (exam.category === 'cat-mba') {
      return s.categoryType === 'cat-mba';
    }
    if (exam.category === 'govt-exams') {
      return s.categoryType === 'govt-exams';
    }
    return s.categoryType === 'academic';
  });

  const [activeSubjectId, setActiveSubjectId] = useState<string>(
    relevantSubjects[0]?.id || 'cat-qa'
  );

  const currentSubject =
    relevantSubjects.find((s) => s.id === activeSubjectId) || relevantSubjects[0];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* 1. Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl border border-border/80 flex items-center justify-center text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            title="Back to All Programs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent font-mono">
                {exam.category === 'cat-mba' ? 'CAT & MBA Entrance' : 'Government Examination'}
              </span>
              <Badge variant="accent">{exam.badge}</Badge>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-foreground tracking-tight font-display">
              {exam.title}
            </h1>
          </div>
        </div>

        {/* Start Mock Test Button */}
        {currentSubject && (
          <Button
            variant="primary"
            onClick={() => onLaunchExamQuiz(currentSubject)}
            iconTrailing={<Play className="w-4 h-4 fill-current" />}
          >
            Start Topic Mock Quiz
          </Button>
        )}
      </div>

      {/* 2. Examination Overview Hero Card */}
      <Card variant="glass" className="p-6 sm:p-7 space-y-4 bg-surface">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-foreground-muted">Target Aspirants</span>
            <div className="font-bold text-foreground mt-0.5">{exam.targetAspirants}</div>
          </div>
          <div>
            <span className="text-foreground-muted">Official Test Structure</span>
            <div className="font-bold text-foreground mt-0.5">
              {exam.testPattern.durationMinutes} mins • {exam.testPattern.totalMarks} Marks
            </div>
          </div>
          <div>
            <span className="text-foreground-muted">Pedagogy</span>
            <div className="font-bold text-foreground mt-0.5">Zero-Touch Gesture Guided</div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed pt-2 border-t border-border/60">
          {exam.description}
        </p>
      </Card>

      {/* 3. Subjects & Syllabus Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-foreground font-display">
            Syllabus & Topic Breakdown
          </h2>
          <p className="text-xs text-foreground-muted">
            Select a subject area to inspect topics and launch interactive lessons
          </p>
        </div>

        {/* Subject Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {relevantSubjects.map((subject) => (
            <button
              key={subject.id}
              onClick={() => setActiveSubjectId(subject.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                activeSubjectId === subject.id
                  ? 'bg-accent text-white shadow-sm'
                  : 'bg-surface border border-border/80 text-foreground-muted hover:text-foreground'
              }`}
            >
              {subject.title}
            </button>
          ))}
        </div>

        {/* Topic Wise Modules */}
        {currentSubject && (
          <div className="space-y-6">
            {/* Topic Pills */}
            <div className="flex flex-wrap gap-2">
              {currentSubject.topics.map((t) => (
                <span
                  key={t.id}
                  className="px-3 py-1 rounded-lg bg-surface border border-border/80 text-xs font-medium text-foreground-muted flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  {t.name}
                </span>
              ))}
            </div>

            {/* Lessons List in Subject */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentSubject.lessons.map((lesson) => {
                const isDone = completedLessonIds.includes(lesson.id);
                return (
                  <Card
                    key={lesson.id}
                    variant="interactive"
                    onClick={() => onSelectLesson(lesson, currentSubject.title)}
                    className="p-5 flex items-center justify-between gap-4 bg-surface cursor-pointer group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-accent font-mono">
                          {lesson.topicName || currentSubject.title}
                        </span>
                        {isDone && (
                          <Badge variant="accent" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[9px] py-0">
                            Completed
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-foreground group-hover:text-accent transition-colors font-display">
                        {lesson.title}
                      </h3>
                      <p className="text-xs text-foreground-muted line-clamp-1">
                        {lesson.description}
                      </p>
                    </div>

                    <div className="w-9 h-9 rounded-xl bg-surface-muted border border-border/80 flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-all shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
