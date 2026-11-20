import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Sparkles,
  Trophy,
  ArrowRight,
  CheckCircle2,
  Clock,
  Play,
  Target,
  GraduationCap,
  Building,
  Gamepad2,
} from 'lucide-react';
import {
  LearningLesson,
  ExamCategoryType,
  ExamInfo,
} from '@/types/learningTypes';
import { LEARNING_SUBJECTS, EXAM_PROGRAMS } from '@/lib/learningData';
import { ExamCategoryCard } from './ExamCategoryCard';
import { Card, Badge } from '@/components/ui';

interface LearningDashboardProps {
  completedLessonIds: string[];
  recentlyAccessedLessonIds: string[];
  onSelectLesson: (lesson: LearningLesson, categoryTitle: string) => void;
  onOpenPractice: () => void;
  onOpenArcade: () => void;
  onSelectExamProgram: (exam: ExamInfo) => void;
}

export const LearningDashboard: React.FC<LearningDashboardProps> = ({
  completedLessonIds,
  recentlyAccessedLessonIds,
  onSelectLesson,
  onOpenPractice,
  onOpenArcade,
  onSelectExamProgram,
}) => {
  const [selectedMainTab, setSelectedMainTab] = useState<ExamCategoryType>('academic');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Lessons across all subjects
  const allLessons = LEARNING_SUBJECTS.flatMap((s) =>
    s.lessons.map((l) => ({ ...l, subjectTitle: s.title, categoryType: s.categoryType }))
  );

  // Filter lessons
  const filteredLessons = allLessons.filter((lesson) => {
    const matchesCategory =
      selectedMainTab === 'academic'
        ? lesson.categoryType === 'academic'
        : selectedMainTab === 'cat-mba'
        ? lesson.categoryType === 'cat-mba'
        : lesson.categoryType === 'govt-exams';

    const matchesSubject =
      selectedSubjectFilter === 'all' || lesson.subjectId === selectedSubjectFilter;
    const matchesSearch =
      lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lesson.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSubject && matchesSearch;
  });

  // Recent lessons
  const recentLessons = allLessons.filter((l) =>
    recentlyAccessedLessonIds.includes(l.id)
  );

  const completedCount = allLessons.filter((l) =>
    completedLessonIds.includes(l.id)
  ).length;
  const completionRate = Math.round((completedCount / allLessons.length) * 100);

  // Filter exam programs for tabs
  const catExams = EXAM_PROGRAMS.filter((e) => e.category === 'cat-mba');
  const govtExams = EXAM_PROGRAMS.filter((e) => e.category === 'govt-exams');

  return (
    <div className="space-y-10">
      {/* 1. Welcome & Headline Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border/80">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="accent">
              <Sparkles className="w-3 h-3 mr-1" />
              National Examinations & Concept Academy
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight font-display">
            Interactive Learning.
          </h1>
          <p className="text-sm sm:text-base text-foreground-muted max-w-xl">
            Master Academic Subjects, CAT & MBA Entrance, and Government Examinations through touchless gesture-controlled lessons and quizzes.
          </p>
        </div>

        {/* Right Action Cards: Arcade & Practice Arena */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Learning Arcade Launcher Card */}
          <Card
            variant="interactive"
            onClick={onOpenArcade}
            className="p-4 flex items-center justify-between gap-5 bg-gradient-to-br from-indigo-500/10 via-surface to-purple-500/10 border-indigo-500/30 shadow-sm cursor-pointer group"
            data-quiz-interactive="arcade-launcher-card"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-500 flex items-center justify-center shrink-0">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground font-display flex items-center gap-1.5">
                  Learning Arcade
                  <Badge variant="accent" className="text-[10px] py-0 bg-indigo-500/20 text-indigo-400 border-indigo-500/30">
                    2D + 3D
                  </Badge>
                </div>
                <p className="text-xs text-foreground-muted">
                  8 Gesture-controlled games
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-1 transition-transform" />
          </Card>

          {/* Practice Arena Launcher Card */}
          <Card
            variant="interactive"
            onClick={onOpenPractice}
            className="p-4 flex items-center justify-between gap-5 bg-surface border-accent/30 shadow-sm cursor-pointer group"
            data-quiz-interactive="practice-arena-card"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-subtle text-accent flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground font-display flex items-center gap-1.5">
                  Practice Mode
                  <Badge variant="accent" className="text-[10px] py-0">
                    Arena
                  </Badge>
                </div>
                <p className="text-xs text-foreground-muted">
                  Timed practice bank
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-accent group-hover:translate-x-1 transition-transform" />
          </Card>
        </div>
      </div>

      {/* 2. Progress Overview Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-surface flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-subtle text-accent flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-foreground-muted">Modules Mastered</div>
            <div className="text-lg font-bold text-foreground">
              {completedCount} / {allLessons.length}
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-surface flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-foreground-muted">Syllabus Completion</div>
            <div className="text-lg font-bold text-foreground">{completionRate}%</div>
          </div>
        </Card>

        <Card className="p-4 bg-surface flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-foreground-muted">Gesture Integration</div>
            <div className="text-xs font-bold text-foreground">Zero-Touch Pinch Quizzes Active</div>
          </div>
        </Card>
      </div>

      {/* 3. Three Primary Category Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-surface-muted/60 border border-border/80 w-fit">
        <button
          onClick={() => {
            setSelectedMainTab('academic');
            setSelectedSubjectFilter('all');
          }}
          className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            selectedMainTab === 'academic'
              ? 'bg-surface text-accent shadow-sm border border-border/80'
              : 'text-foreground-muted hover:text-foreground'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          General Academic
        </button>

        <button
          onClick={() => {
            setSelectedMainTab('cat-mba');
            setSelectedSubjectFilter('all');
          }}
          className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            selectedMainTab === 'cat-mba'
              ? 'bg-surface text-accent shadow-sm border border-border/80'
              : 'text-foreground-muted hover:text-foreground'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          CAT & MBA Entrance
        </button>

        <button
          onClick={() => {
            setSelectedMainTab('govt-exams');
            setSelectedSubjectFilter('all');
          }}
          className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            selectedMainTab === 'govt-exams'
              ? 'bg-surface text-accent shadow-sm border border-border/80'
              : 'text-foreground-muted hover:text-foreground'
          }`}
        >
          <Building className="w-4 h-4" />
          Government Examinations
        </button>
      </div>

      {/* 4. Examination Programs Cards (When CAT or Govt tab active) */}
      {selectedMainTab === 'cat-mba' && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-foreground font-display">
              MBA Entrance Examination Hubs
            </h2>
            <p className="text-xs text-foreground-muted">
              Select an examination to view specific syllabi, section distributions, and interactive modules
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {catExams.map((exam) => (
              <ExamCategoryCard
                key={exam.id}
                exam={exam}
                onSelectExam={onSelectExamProgram}
              />
            ))}
          </div>
        </section>
      )}

      {selectedMainTab === 'govt-exams' && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-foreground font-display">
              Government Examination Cadres
            </h2>
            <p className="text-xs text-foreground-muted">
              Staff Selection Commission, Public Sector Banks, Indian Railways, Civil Services & Defence
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {govtExams.map((exam) => (
              <ExamCategoryCard
                key={exam.id}
                exam={exam}
                onSelectExam={onSelectExamProgram}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. Recently Accessed Lessons */}
      {recentLessons.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground font-display flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent" />
            Continue Learning & Quizzing
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentLessons.slice(0, 2).map((lesson) => (
              <Card
                key={lesson.id}
                variant="interactive"
                onClick={() => onSelectLesson(lesson, lesson.subjectTitle)}
                className="p-5 flex items-center justify-between gap-4 bg-surface cursor-pointer group"
                data-quiz-interactive={`recent-${lesson.id}`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-accent font-mono">
                    {lesson.subjectTitle}
                  </span>
                  <div className="text-sm font-bold text-foreground group-hover:text-accent transition-colors">
                    {lesson.title}
                  </div>
                  <div className="text-xs text-foreground-muted flex items-center gap-2">
                    <span>{lesson.estimatedMinutes} mins</span>
                    <span>•</span>
                    <span>{lesson.steps.length} Concepts • Pinch Quiz</span>
                  </div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-surface-muted border border-border/80 flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-all">
                  <Play className="w-4 h-4 fill-current" />
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* 6. Filterable Topic Modules Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground font-display">
              {selectedMainTab === 'academic'
                ? 'Academic Modules'
                : selectedMainTab === 'cat-mba'
                ? 'CAT & MBA Curriculum Topics'
                : 'Government Exam Topics'}
            </h2>
            <p className="text-xs text-foreground-muted">
              Explore lessons with visual explanations and zero-touch quizzes
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground-subtle" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search concepts, syllabi, topics..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface border border-border/80 focus:border-accent outline-none text-foreground"
            />
          </div>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson) => {
            const isDone = completedLessonIds.includes(lesson.id);
            return (
              <Card
                key={lesson.id}
                variant="interactive"
                onClick={() => onSelectLesson(lesson, lesson.subjectTitle)}
                className="p-6 flex flex-col justify-between space-y-4 bg-surface cursor-pointer group"
                data-quiz-interactive={`lesson-${lesson.id}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-accent font-mono">
                      {lesson.subjectTitle}
                    </span>
                    {isDone ? (
                      <Badge variant="accent" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Mastered
                      </Badge>
                    ) : (
                      <span className="text-[11px] text-foreground-muted font-medium">
                        {lesson.estimatedMinutes} min
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-foreground group-hover:text-accent transition-colors font-display">
                    {lesson.title}
                  </h3>

                  <p className="text-xs text-foreground-muted leading-relaxed line-clamp-2">
                    {lesson.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs font-bold text-foreground-muted group-hover:text-accent transition-colors">
                  <span>{lesson.steps.length} Concepts • Pinch Quiz</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};
