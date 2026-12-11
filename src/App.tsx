import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  BookOpen,
  FlaskConical,
  AlertTriangle,
  CheckSquare,
  FileText,
  FileDiff,
} from 'lucide-react';
import { chapter1Sections } from './data/chapter1';
import { chapter2Sections } from './data/chapter2';
import { chapter3Sections } from './data/chapter3';
import { chapter4Sections } from './data/chapter4';
import { chapter5Sections } from './data/chapter5';
import { chapter6Sections } from './data/chapter6';
import { allClozeItems } from './data/summaryData';
import type { LabId, PhysicsSection } from './types/physics';
import { ClassTimer } from './components/ClassTimer';
import {
  ExamQuestionList,
  KnowledgeCardBlock,
  MisconceptionGrid,
  TrueFalseQuizBlock,
} from './components/SectionWidgets';
import { SummaryView } from './components/SummaryView';
import { PatchDiffView } from './components/PatchDiffView';
import { RichMathText } from './components/MathText';
import { LabRulerStopwatch } from './components/labs/LabRulerStopwatch';
import { LabRelativeMotion } from './components/labs/LabRelativeMotion';
import { LabMotionGraphs } from './components/labs/LabMotionGraphs';
import { LabInclinedPlane } from './components/labs/LabInclinedPlane';
import { LabSoundWave } from './components/labs/LabSoundWave';
import { LabSoundproofRoom } from './components/labs/LabSoundproofRoom';
import { LabMovingEchoAndDualMedium } from './components/labs/LabMovingEchoAndDualMedium';
import { LabThermometer } from './components/labs/LabThermometer';
import { LabMeltingPhase } from './components/labs/LabMeltingPhase';
import { LabBoilingBubbles } from './components/labs/LabBoilingBubbles';
import { LabSublimationFog } from './components/labs/LabSublimationFog';
import { LabPinholeImaging } from './components/labs/LabPinholeImaging';
import { LabLightReflection } from './components/labs/LabLightReflection';
import { LabPlaneMirror } from './components/labs/LabPlaneMirror';
import { LabLightRefraction } from './components/labs/LabLightRefraction';
import { LabLightDispersion } from './components/labs/LabLightDispersion';
import { LabLensRays } from './components/labs/LabLensRays';
import { LabConvexLensImaging } from './components/labs/LabConvexLensImaging';
import { LabEyeTelescope } from './components/labs/LabEyeTelescope';
import { LabBalanceDensity } from './components/labs/LabBalanceDensity';
import { LabDensityMeasurement } from './components/labs/LabDensityMeasurement';

const CH1_2_SECTIONS: PhysicsSection[] = [...chapter1Sections, ...chapter2Sections];

const ALL_SECTIONS: PhysicsSection[] = [
  ...CH1_2_SECTIONS,
  ...chapter3Sections,
  ...chapter4Sections,
  ...chapter5Sections,
  ...chapter6Sections,
];

// Strict order: 1.1..1.4 -> 2.1..2.5 -> patch-diff -> 3.1..3.5 -> 4.1..4.5 -> 5.1..5.5 -> 6.1..6.4 -> summary
const NAV_IDS = [
  ...chapter1Sections.map((s) => s.id),
  ...chapter2Sections.map((s) => s.id),
  'patch-diff',
  ...chapter3Sections.map((s) => s.id),
  ...chapter4Sections.map((s) => s.id),
  ...chapter5Sections.map((s) => s.id),
  ...chapter6Sections.map((s) => s.id),
  'summary',
] as const;
type ActiveViewId = (typeof NAV_IDS)[number];

const CHAPTER_GROUPS = [
  { id: 1 as const, label: '第一章 机械运动', topLabel: '1 机械运动', sections: chapter1Sections },
  { id: 2 as const, label: '第二章 声现象', topLabel: '2 声现象', sections: chapter2Sections },
  { id: 3 as const, label: '第三章 物态变化', topLabel: '3 物态变化', sections: chapter3Sections },
  { id: 4 as const, label: '第四章 光现象', topLabel: '4 光现象', sections: chapter4Sections },
  { id: 5 as const, label: '第五章 透镜及其应用', topLabel: '5 透镜', sections: chapter5Sections },
  { id: 6 as const, label: '第六章 质量与密度', topLabel: '6 质量密度', sections: chapter6Sections },
];

const STORAGE_KEY_QUIZ = 'g8-physics-review-quiz-v1';
const STORAGE_KEY_CLOZE = 'g8-physics-review-cloze-v1';

function renderLab(labId: LabId) {
  switch (labId) {
    case 'ruler-stopwatch':
      return <LabRulerStopwatch />;
    case 'relative-motion':
      return <LabRelativeMotion />;
    case 'motion-graphs':
      return <LabMotionGraphs />;
    case 'inclined-plane':
      return <LabInclinedPlane />;
    case 'sound-wave':
      return <LabSoundWave />;
    case 'soundproof-room':
      return <LabSoundproofRoom />;
    case 'moving-echo-dual-medium':
      return <LabMovingEchoAndDualMedium />;
    case 'thermometer':
      return <LabThermometer />;
    case 'melting-phase':
      return <LabMeltingPhase />;
    case 'boiling-bubbles':
      return <LabBoilingBubbles />;
    case 'sublimation-fog':
      return <LabSublimationFog />;
    case 'pinhole-imaging':
      return <LabPinholeImaging />;
    case 'light-reflection':
      return <LabLightReflection />;
    case 'plane-mirror':
      return <LabPlaneMirror />;
    case 'light-refraction':
      return <LabLightRefraction />;
    case 'light-dispersion':
      return <LabLightDispersion />;
    case 'lens-rays':
      return <LabLensRays />;
    case 'convex-lens-imaging':
      return <LabConvexLensImaging />;
    case 'eye-telescope':
      return <LabEyeTelescope />;
    case 'balance-density':
      return <LabBalanceDensity />;
    case 'density-measurement':
      return <LabDensityMeasurement />;
  }
}

export default function App() {
  const [activeId, setActiveId] = useState<ActiveViewId>('1-1');
  const [studyMode, setStudyMode] = useState(false); // false = 授课模式（隐藏答案），true = 自习复盘（全展开）
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_QUIZ);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [revealedBlanks, setRevealedBlanks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_CLOZE);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_QUIZ, JSON.stringify(quizAnswers));
    } catch {
      // Ignore storage errors
    }
  }, [quizAnswers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_CLOZE, JSON.stringify(revealedBlanks));
    } catch {
      // Ignore storage errors
    }
  }, [revealedBlanks]);

  const currentIndex = NAV_IDS.indexOf(activeId);
  const currentSection = useMemo(
    () => ALL_SECTIONS.find((s) => s.id === activeId) ?? null,
    [activeId]
  );

  // Live total diff count for sidebar badge
  const patchDiffTotal = useMemo(() => {
    let total = allClozeItems.filter((c) => c.isPatchNew).length;
    for (const sec of CH1_2_SECTIONS) {
      total += sec.knowledgeCards.filter((c) => c.isPatchNew).length;
      if (sec.isLabPatchNew && sec.labId) total += 1;
      total += sec.misconceptions.filter((m) => m.isPatchNew).length;
      total += sec.trueFalse.filter((q) => q.isPatchNew).length;
      total += sec.examQuestions.filter((e) => e.isPatchNew).length;
    }
    return total;
  }, []);

  // Keyboard ArrowLeft / ArrowRight navigation (respects 2.5 -> patch-diff -> 3.1)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight' && currentIndex < NAV_IDS.length - 1) {
        setActiveId(NAV_IDS[currentIndex + 1]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setActiveId(NAV_IDS[currentIndex - 1]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex]);

  const goToView = (id: ActiveViewId) => {
    setActiveId(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Global quiz statistics
  const allTrueFalse = useMemo(() => ALL_SECTIONS.flatMap((s) => s.trueFalse), []);
  const totalQuizCount = allTrueFalse.length;
  const answeredQuizCount = allTrueFalse.filter((q) => quizAnswers[q.id] !== undefined).length;
  const correctQuizCount = allTrueFalse.filter((q) => quizAnswers[q.id] === q.answer).length;
  const globalAccuracy =
    answeredQuizCount > 0 ? Math.round((correctQuizCount / answeredQuizCount) * 100) : 0;

  const progressPct = Math.round(((currentIndex + 1) / NAV_IDS.length) * 100);

  const handleSelectQuiz = (questionId: string, choice: boolean) => {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: choice }));
  };

  const handleResetSectionQuiz = (ids: string[]) => {
    setQuizAnswers((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
  };

  const handleToggleBlank = (blankKey: string) => {
    setRevealedBlanks((prev) => ({ ...prev, [blankKey]: !prev[blankKey] }));
  };

  const handleSetManyBlanks = (keys: string[], value: boolean) => {
    setRevealedBlanks((prev) => {
      const next = { ...prev };
      keys.forEach((k) => {
        if (value) next[k] = true;
        else delete next[k];
      });
      return next;
    });
  };

  const renderChapterGroupSidebar = (group: (typeof CHAPTER_GROUPS)[number]) => (
    <div key={group.id} className="space-y-1.5">
      <div className="px-2.5 text-xs font-semibold text-slate-500">{group.label}</div>
      <div className="space-y-0.5">
        {group.sections.map((sec) => {
          const isActive = activeId === sec.id;
          const secDone = sec.trueFalse.filter((q) => quizAnswers[q.id] !== undefined).length;
          const hasPatch =
            sec.isLabPatchNew ||
            sec.knowledgeCards.some((c) => c.isPatchNew) ||
            sec.misconceptions.some((m) => m.isPatchNew) ||
            sec.trueFalse.some((q) => q.isPatchNew) ||
            sec.examQuestions.some((e) => e.isPatchNew);
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => goToView(sec.id as ActiveViewId)}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                isActive
                  ? 'bg-sky-50 text-sky-900 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="truncate flex items-center gap-1">
                <span className="font-mono text-xs text-slate-400 mr-0.5 tabular-nums">
                  {sec.code}
                </span>
                <span className="truncate">{sec.title}</span>
                {hasPatch && (
                  <span
                    className="font-mono text-[10px] font-bold text-emerald-700 shrink-0"
                    title="含本次新增补漏内容"
                  >
                    +
                  </span>
                )}
              </span>
              <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
                {secDone}/{sec.trueFalse.length}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const SidebarList = () => (
    <div className="p-4 space-y-5">
      {renderChapterGroupSidebar(CHAPTER_GROUPS[0])}
      {renderChapterGroupSidebar(CHAPTER_GROUPS[1])}

      {/* Special Git Diff Incremental View strictly between 2.5 and 3.1 */}
      <div className="py-2.5 border-y border-emerald-200/80">
        <button
          type="button"
          onClick={() => goToView('patch-diff')}
          className={`w-full text-left px-2.5 py-2.5 rounded-lg text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer ${
            activeId === 'patch-diff'
              ? 'bg-emerald-50 text-emerald-950 font-semibold border border-emerald-200'
              : 'text-emerald-900 hover:bg-emerald-50/70'
          }`}
        >
          <span className="flex items-center gap-1.5 truncate">
            <FileDiff className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="truncate">前两章补漏 · 本次新增</span>
          </span>
          <span className="text-[11px] font-mono font-semibold text-emerald-700 shrink-0 tabular-nums">
            +{patchDiffTotal}
          </span>
        </button>
      </div>

      {renderChapterGroupSidebar(CHAPTER_GROUPS[2])}
      {renderChapterGroupSidebar(CHAPTER_GROUPS[3])}
      {renderChapterGroupSidebar(CHAPTER_GROUPS[4])}
      {renderChapterGroupSidebar(CHAPTER_GROUPS[5])}

      <div className="pt-3 border-t border-slate-200">
        <button
          type="button"
          onClick={() => goToView('summary')}
          className={`w-full text-left px-2.5 py-2.5 rounded-lg text-sm transition-colors flex items-center justify-between cursor-pointer ${
            activeId === 'summary'
              ? 'bg-sky-50 text-sky-900 font-semibold'
              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <span>考前终极速览与错题本</span>
          <span className="text-[11px] font-mono text-slate-400 tabular-nums">20 条</span>
        </button>
      </div>
    </div>
  );

  const formatPagerLabel = (id: ActiveViewId, prefix: '上一节' | '下一节') => {
    if (id === 'patch-diff') return `${prefix}：前两章补漏 · 本次新增 (Diff)`;
    if (id === 'summary') return `${prefix}：考前终极速览`;
    const sec = ALL_SECTIONS.find((s) => s.id === id);
    return sec ? `${prefix}：${sec.code} ${sec.title}` : prefix;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => goToView('1-1')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            八上物理期末复习
          </button>

          {/* Zone 2: Single-line chapter & diff links (1-6 + Diff + Summary) */}
          <nav className="hidden lg:flex items-center gap-3.5 text-[13px] font-medium text-slate-600 overflow-x-auto">
            {CHAPTER_GROUPS.slice(0, 2).map((g) => {
              const inChapter = currentSection?.chapterId === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => goToView(g.sections[0].id as ActiveViewId)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    inChapter
                      ? 'border-sky-600 text-slate-900 font-semibold'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {g.topLabel}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => goToView('patch-diff')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeId === 'patch-diff'
                  ? 'border-emerald-600 text-emerald-900 font-semibold'
                  : 'border-transparent text-emerald-700 hover:text-emerald-900 hover:border-emerald-300'
              }`}
            >
              +新增
            </button>
            {CHAPTER_GROUPS.slice(2).map((g) => {
              const inChapter = currentSection?.chapterId === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => goToView(g.sections[0].id as ActiveViewId)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    inChapter
                      ? 'border-sky-600 text-slate-900 font-semibold'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {g.topLabel}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => goToView('summary')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeId === 'summary'
                  ? 'border-sky-600 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              考前速览
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Teaching vs Self-Study Mode) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStudyMode((m) => !m)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyMode
                  ? 'bg-sky-600 text-white hover:bg-sky-700'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {studyMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {studyMode ? '自习模式 · 全展开' : '授课模式 · 藏答案'}
            </button>
          </div>
        </div>

        {/* Slim course progress bar */}
        <div className="h-[2px] w-full bg-slate-100">
          <div
            className="h-full bg-sky-600 transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main 1440px Classroom Workspace */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 flex relative">
        {/* Desktop Collapsible Chapter Sidebar */}
        {sidebarOpen && (
          <aside className="hidden lg:block w-68 shrink-0 border-r border-slate-200 bg-white/80 sticky top-[58px] h-[calc(100vh-58px)] overflow-y-auto">
            <SidebarList />
          </aside>
        )}

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative w-72 max-w-[85vw] bg-white h-full overflow-y-auto shadow-xl z-10">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">章节目录与增量清单</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
                  aria-label="关闭目录"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <SidebarList />
            </aside>
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-8">
          {/* Workspace Classroom Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                章节目录
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen((o) => !o)}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {sidebarOpen ? (
                  <>
                    <PanelLeftClose className="w-4 h-4" />
                    收起目录
                  </>
                ) : (
                  <>
                    <PanelLeftOpen className="w-4 h-4" />
                    展开目录
                  </>
                )}
              </button>

              {currentSection && (
                <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500 ml-2">
                  <a href="#sec-knowledge" className="hover:text-sky-700 transition-colors">
                    核心知识
                  </a>
                  <span aria-hidden="true">·</span>
                  {currentSection.labId && (
                    <>
                      <a href="#sec-lab" className="hover:text-sky-700 transition-colors">
                        交互实验台
                      </a>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <a href="#sec-misconceptions" className="hover:text-sky-700 transition-colors">
                    易错翻卡
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href="#sec-quiz" className="hover:text-sky-700 transition-colors">
                    过关判断
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href="#sec-exams" className="hover:text-sky-700 transition-colors">
                    四川真题
                  </a>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="text-xs text-slate-500 tabular-nums hidden sm:block">
                进度 {currentIndex + 1}/{NAV_IDS.length} · 累计判断 {answeredQuizCount}/{totalQuizCount} 题
                {answeredQuizCount > 0 ? `（正确率 ${globalAccuracy}%）` : ''}
              </div>
              <ClassTimer />
            </div>
          </div>

          {/* Section / PatchDiff / Summary Body */}
          {activeId === 'patch-diff' ? (
            <div className="max-w-5xl">
              <PatchDiffView
                sections={CH1_2_SECTIONS}
                clozeItems={allClozeItems}
                quizAnswers={quizAnswers}
                revealAll={studyMode}
                revealedBlanks={revealedBlanks}
                onSelectQuiz={handleSelectQuiz}
                onResetQuiz={handleResetSectionQuiz}
                onToggleBlank={handleToggleBlank}
                onSetManyBlanks={handleSetManyBlanks}
                onJumpToSection={(id) => goToView(id as ActiveViewId)}
              />
            </div>
          ) : currentSection ? (
            <div className="space-y-10 max-w-5xl">
              {/* Section Title Header */}
              <header className="space-y-2">
                <div className="text-xs font-medium text-sky-700">
                  {currentSection.chapterTitle} · 第 {currentSection.code} 节
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {currentSection.code} {currentSection.title}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  <RichMathText text={currentSection.subtitle} />
                </p>
              </header>

              {/* 1. Core Knowledge Cards */}
              <section id="sec-knowledge" className="scroll-mt-20 space-y-4">
                <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <BookOpen className="w-5 h-5 text-sky-600 shrink-0" />
                  <h2>一、核心知识全景梳理</h2>
                </div>
                <div className="space-y-4">
                  {currentSection.knowledgeCards.map((card) => (
                    <KnowledgeCardBlock key={card.id} card={card} />
                  ))}
                </div>
              </section>

              {/* 2. Interactive Physics Lab (if present for this section) */}
              {currentSection.labId && (
                <section id="sec-lab" className="scroll-mt-20 space-y-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900">
                      <FlaskConical className="w-5 h-5 text-sky-600 shrink-0" />
                      <h2>
                        二、课堂交互物理实验台 ·{' '}
                        {currentSection.labTitle ? (
                          <RichMathText text={currentSection.labTitle} />
                        ) : null}
                      </h2>
                      {currentSection.isLabPatchNew && (
                        <span className="font-mono text-[11px] font-semibold text-emerald-700">
                          + 含本次新增模块
                        </span>
                      )}
                    </div>
                    {currentSection.labSubtitle && (
                      <p className="text-sm text-slate-600">
                        <RichMathText text={currentSection.labSubtitle} />
                      </p>
                    )}
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                    {renderLab(currentSection.labId)}
                  </div>
                </section>
              )}

              {/* 3. Misconception Flip Cards */}
              <section id="sec-misconceptions" className="scroll-mt-20 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <h2>{currentSection.labId ? '三' : '二'}、易错纠正翻卡（常见误区 vs 科学事实）</h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    {studyMode ? '当前为自习模式：已全部展开' : '当前为授课模式：点击卡片逐条揭示'}
                  </span>
                </div>
                <MisconceptionGrid items={currentSection.misconceptions} revealAll={studyMode} />
              </section>

              {/* 4. Interactive True / False Quiz */}
              <section id="sec-quiz" className="scroll-mt-20 space-y-4">
                <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0" />
                  <h2>{currentSection.labId ? '四' : '三'}、地毯式过关判断题小测</h2>
                </div>
                <TrueFalseQuizBlock
                  questions={currentSection.trueFalse}
                  answers={quizAnswers}
                  revealAll={studyMode}
                  onSelect={handleSelectQuiz}
                  onResetSection={handleResetSectionQuiz}
                />
              </section>

              {/* 5. Prioritized Sichuan Final Exam Questions */}
              <section id="sec-exams" className="scroll-mt-20 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <FileText className="w-5 h-5 text-sky-600 shrink-0" />
                    <h2>{currentSection.labId ? '五' : '四'}、四川最新期末真题实战演练</h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    优先精选凉山州 / 绵阳涪城 / 绵阳安州 2025–2026 真题，辅以成都西昌联考拔高
                  </span>
                </div>
                <ExamQuestionList questions={currentSection.examQuestions} revealAll={studyMode} />
              </section>
            </div>
          ) : (
            <div className="max-w-5xl">
              <SummaryView
                allSections={ALL_SECTIONS}
                quizAnswers={quizAnswers}
                revealAll={studyMode}
                revealedBlanks={revealedBlanks}
                onToggleBlank={handleToggleBlank}
                onSetManyBlanks={handleSetManyBlanks}
                onResetAllQuizzes={() => setQuizAnswers({})}
                onJumpToSection={(id) => goToView(id as ActiveViewId)}
              />
            </div>
          )}

          {/* Bottom Prev / Next Pager */}
          <footer className="max-w-5xl pt-6 mt-10 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => {
                if (currentIndex > 0) goToView(NAV_IDS[currentIndex - 1]);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              {currentIndex > 0 ? formatPagerLabel(NAV_IDS[currentIndex - 1], '上一节') : '已是第一节'}
            </button>

            <span className="text-xs text-slate-400 hidden sm:inline">
              支持键盘 ← / → 快捷翻页
            </span>

            <button
              type="button"
              disabled={currentIndex === NAV_IDS.length - 1}
              onClick={() => {
                if (currentIndex < NAV_IDS.length - 1) goToView(NAV_IDS[currentIndex + 1]);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {currentIndex < NAV_IDS.length - 1
                ? formatPagerLabel(NAV_IDS[currentIndex + 1], '下一节')
                : '已是最后一页'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}
