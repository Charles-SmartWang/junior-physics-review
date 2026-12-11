import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FlaskConical,
  AlertTriangle,
  CheckSquare,
  FileText,
  Eye,
  EyeOff,
  FileDiff,
  PenLine,
} from 'lucide-react';
import type { ClozeItem, PhysicsSection } from '../types/physics';
import {
  DiffOriginLabel,
  ExamQuestionList,
  KnowledgeCardBlock,
  MisconceptionGrid,
  TrueFalseQuizBlock,
} from './SectionWidgets';
import { RichMathText } from './MathText';
import { LabMotionGraphs } from './labs/LabMotionGraphs';
import { LabMovingEchoAndDualMedium } from './labs/LabMovingEchoAndDualMedium';

type ChapterFilter = 'all' | 1 | 2;
type TypeFilter = 'all' | 'knowledge' | 'lab' | 'misconception' | 'tf' | 'exam' | 'cloze';

interface PatchDiffViewProps {
  sections: PhysicsSection[]; // chapter1Sections + chapter2Sections
  clozeItems: ClozeItem[];
  quizAnswers: Record<string, boolean>;
  revealAll: boolean;
  revealedBlanks: Record<string, boolean>;
  onSelectQuiz: (questionId: string, choice: boolean) => void;
  onResetQuiz: (questionIds: string[]) => void;
  onToggleBlank: (blankKey: string) => void;
  onSetManyBlanks: (keys: string[], value: boolean) => void;
  onJumpToSection: (sectionId: string) => void;
}

function renderPatchLab(sec: PhysicsSection) {
  if (sec.labId === 'motion-graphs') {
    return <LabMotionGraphs onlyTranslate />;
  }
  if (sec.labId === 'moving-echo-dual-medium') {
    return <LabMovingEchoAndDualMedium />;
  }
  return null;
}

export function PatchDiffView({
  sections,
  clozeItems,
  quizAnswers,
  revealAll,
  revealedBlanks,
  onSelectQuiz,
  onResetQuiz,
  onToggleBlank,
  onSetManyBlanks,
  onJumpToSection,
}: PatchDiffViewProps) {
  const [chapterFilter, setChapterFilter] = useState<ChapterFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');

  // Single-source totals across Chapter 1 + Chapter 2
  const stats = useMemo(() => {
    let knowledge = 0;
    let labs = 0;
    let misconceptions = 0;
    let tf = 0;
    let exams = 0;
    for (const sec of sections) {
      knowledge += sec.knowledgeCards.filter((c) => c.isPatchNew).length;
      if (sec.isLabPatchNew && sec.labId) labs += 1;
      misconceptions += sec.misconceptions.filter((m) => m.isPatchNew).length;
      tf += sec.trueFalse.filter((q) => q.isPatchNew).length;
      exams += sec.examQuestions.filter((e) => e.isPatchNew).length;
    }
    const cloze = clozeItems.filter((c) => c.isPatchNew).length;
    return {
      knowledge,
      labs,
      misconceptions,
      tf,
      exams,
      cloze,
      total: knowledge + labs + misconceptions + tf + exams + cloze,
    };
  }, [sections, clozeItems]);

  // Sections matching current chapter filter, preserving strict 1.1 -> 2.5 order
  const filteredSections = useMemo(
    () => sections.filter((s) => chapterFilter === 'all' || s.chapterId === chapterFilter),
    [sections, chapterFilter]
  );

  // Cloze items matching current chapter filter & isPatchNew
  const filteredCloze = useMemo(
    () =>
      clozeItems.filter(
        (c) =>
          c.isPatchNew &&
          (chapterFilter === 'all' || (c.chapterId ?? 2) === chapterFilter)
      ),
    [clozeItems, chapterFilter]
  );

  // Aggregated flat slices (for single-type focused drill views)
  const flatData = useMemo(() => {
    const knowledge: { card: PhysicsSection['knowledgeCards'][number]; sectionCode: string; sectionId: string }[] = [];
    const labs: PhysicsSection[] = [];
    const misconceptions: PhysicsSection['misconceptions'] = [];
    const misconceptionOrigin: Record<string, string> = {};
    const tf: PhysicsSection['trueFalse'] = [];
    const tfOrigin: Record<string, string> = {};
    const exams: PhysicsSection['examQuestions'] = [];
    const examOrigin: Record<string, string> = {};

    for (const sec of filteredSections) {
      for (const c of sec.knowledgeCards) {
        if (c.isPatchNew) knowledge.push({ card: c, sectionCode: sec.code, sectionId: sec.id });
      }
      if (sec.isLabPatchNew && sec.labId) {
        labs.push(sec);
      }
      for (const m of sec.misconceptions) {
        if (m.isPatchNew) {
          misconceptions.push(m);
          misconceptionOrigin[m.id] = sec.code;
        }
      }
      for (const q of sec.trueFalse) {
        if (q.isPatchNew) {
          tf.push(q);
          tfOrigin[q.id] = sec.code;
        }
      }
      for (const eq of sec.examQuestions) {
        if (eq.isPatchNew) {
          exams.push(eq);
          examOrigin[eq.id] = sec.code;
        }
      }
    }

    return {
      knowledge,
      labs,
      misconceptions,
      misconceptionOrigin,
      tf,
      tfOrigin,
      exams,
      examOrigin,
    };
  }, [filteredSections]);

  // Per-section grouped diff entries (used when typeFilter === 'all')
  const sectionDiffBlocks = useMemo(() => {
    return filteredSections
      .map((sec) => {
        const knowledge = sec.knowledgeCards.filter((c) => c.isPatchNew);
        const hasLab = Boolean(sec.isLabPatchNew && sec.labId);
        const misconceptions = sec.misconceptions.filter((m) => m.isPatchNew);
        const tf = sec.trueFalse.filter((q) => q.isPatchNew);
        const exams = sec.examQuestions.filter((e) => e.isPatchNew);
        const count =
          knowledge.length +
          (hasLab ? 1 : 0) +
          misconceptions.length +
          tf.length +
          exams.length;

        const originMap: Record<string, string> = {};
        misconceptions.forEach((m) => (originMap[m.id] = sec.code));
        tf.forEach((q) => (originMap[q.id] = sec.code));
        exams.forEach((e) => (originMap[e.id] = sec.code));

        return {
          sec,
          knowledge,
          hasLab,
          misconceptions,
          tf,
          exams,
          originMap,
          count,
        };
      })
      .filter((b) => b.count > 0);
  }, [filteredSections]);

  const ch1Blocks = sectionDiffBlocks.filter((b) => b.sec.chapterId === 1);
  const ch2Blocks = sectionDiffBlocks.filter((b) => b.sec.chapterId === 2);

  // Cloze helpers (shared state with SummaryView)
  const clozeKeys = useMemo(() => {
    const keys: string[] = [];
    filteredCloze.forEach((item) => {
      item.segments.forEach((seg, sIdx) => {
        if (typeof seg !== 'string') {
          keys.push(`${item.id}-${sIdx}`);
        }
      });
    });
    return keys;
  }, [filteredCloze]);

  const allClozeRevealed =
    revealAll || (clozeKeys.length > 0 && clozeKeys.every((k) => Boolean(revealedBlanks[k])));

  // TF quiz summary across all new TF items (shared with quizAnswers)
  const allNewTf = useMemo(
    () => sections.flatMap((s) => s.trueFalse.filter((q) => q.isPatchNew)),
    [sections]
  );
  const newTfAnswered = allNewTf.filter((q) => quizAnswers[q.id] !== undefined).length;
  const newTfCorrect = allNewTf.filter((q) => quizAnswers[q.id] === q.answer).length;

  const renderClozeSection = () => {
    if (filteredCloze.length === 0) return null;
    return (
      <section className="bg-white border border-emerald-200/90 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <DiffOriginLabel sectionCode="第 1 章总览" />
              <span className="text-xs text-slate-500">与「考前终极速览」互动挖空板完全同步</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <PenLine className="w-4 h-4 text-emerald-700 shrink-0" />
              第一章《机械运动》核心概念与常数 · 互动挖空背诵板
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onSetManyBlanks(clozeKeys, !allClozeRevealed)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg cursor-pointer"
          >
            {allClozeRevealed ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                恢复全部挖空
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                一键显示全部答案
              </>
            )}
          </button>
        </div>

        <div className="space-y-3.5">
          {filteredCloze.map((item) => (
            <div
              key={item.id}
              className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <DiffOriginLabel sectionCode={item.sectionCode} />
                  <span className="text-xs font-semibold text-slate-700">
                    {item.sectionName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToSection(item.sectionCode.replace('.', '-'))}
                  className="text-xs text-sky-700 hover:underline cursor-pointer"
                >
                  回看 {item.sectionCode} 原小节 →
                </button>
              </div>
              <p className="text-[15px] text-slate-800 leading-loose">
                {item.segments.map((seg, sIdx) => {
                  if (typeof seg === 'string') return <RichMathText key={sIdx} text={seg} />;
                  const blankKey = `${item.id}-${sIdx}`;
                  const isShown = revealAll || Boolean(revealedBlanks[blankKey]);
                  return (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => onToggleBlank(blankKey)}
                      className={`inline-block mx-1 px-2.5 py-0.5 rounded-md border-b-2 font-semibold transition-colors cursor-pointer align-baseline ${
                        isShown
                          ? 'bg-emerald-100/80 border-emerald-600 text-emerald-950'
                          : 'bg-white border-slate-400 text-transparent hover:bg-emerald-50 select-none min-w-[4.5rem]'
                      }`}
                      title="点击揭示或隐藏该空"
                    >
                      <span className={isShown ? '' : 'opacity-0'}>
                        <RichMathText text={seg.blank} />
                      </span>
                    </button>
                  );
                })}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderSectionDiffGroup = (block: (typeof sectionDiffBlocks)[number]) => {
    const { sec, knowledge, hasLab, misconceptions, tf, exams, originMap } = block;
    return (
      <section key={sec.id} className="space-y-5 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2.5">
            <DiffOriginLabel sectionCode={sec.code} />
            <h2 className="text-xl font-bold text-slate-900">
              {sec.code} {sec.title}
            </h2>
            <span className="text-xs text-slate-500">
              {sec.chapterTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onJumpToSection(sec.id)}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
          >
            跳转完整 {sec.code} 原讲义
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {knowledge.length > 0 && (
          <div className="space-y-4">
            {knowledge.map((card) => (
              <KnowledgeCardBlock key={card.id} card={card} diffOriginCode={sec.code} />
            ))}
          </div>
        )}

        {hasLab && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-slate-900">
              <DiffOriginLabel sectionCode={sec.code} />
              <FlaskConical className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                新增交互实验台 ·{' '}
                <RichMathText text={sec.patchLabTag ?? sec.labTitle ?? ''} />
              </span>
            </div>
            <div className="bg-white border border-emerald-200/90 rounded-2xl p-4 sm:p-5">
              {renderPatchLab(sec)}
            </div>
          </div>
        )}

        {misconceptions.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>新增易错纠偏（{misconceptions.length} 条）</span>
            </div>
            <MisconceptionGrid
              items={misconceptions}
              revealAll={revealAll}
              originCodeMap={originMap}
            />
          </div>
        )}

        {tf.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>新增过关判断题（{tf.length} 道 · 作答自动同步至原小节与错题本）</span>
            </div>
            <TrueFalseQuizBlock
              questions={tf}
              answers={quizAnswers}
              revealAll={revealAll}
              onSelect={onSelectQuiz}
              onResetSection={onResetQuiz}
              originCodeMap={originMap}
            />
          </div>
        )}

        {exams.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText className="w-4 h-4 text-sky-600 shrink-0" />
              <span>新增压轴母题 / 联考真题（{exams.length} 道）</span>
            </div>
            <ExamQuestionList
              questions={exams}
              revealAll={revealAll}
              originCodeMap={originMap}
            />
          </div>
        )}
      </section>
    );
  };

  const TYPE_TABS: { id: TypeFilter; label: string; count: number }[] = [
    { id: 'all', label: '按小节顺序看全部', count: stats.total },
    { id: 'knowledge', label: '知识卡', count: stats.knowledge },
    { id: 'lab', label: '交互实验台', count: stats.labs },
    { id: 'misconception', label: '易错纠偏', count: stats.misconceptions },
    { id: 'tf', label: '过关判断', count: stats.tf },
    { id: 'exam', label: '压轴真题', count: stats.exams },
    { id: 'cloze', label: '第 1 章挖空', count: stats.cloze },
  ];

  return (
    <div className="space-y-8">
      {/* Diff Changelog Header */}
      <header className="space-y-4 pb-6 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold text-emerald-800">
          <FileDiff className="w-4 h-4 text-emerald-700" />
          <span>GIT DIFF 增量视图 · CH1 &amp; CH2 PATCH CHANGELOG</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            前两章补漏 · 本次新增 (Diff)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            本页采用<strong>单源镜像机制</strong>，自动提取第 1–2 章及总览挖空板中所有本次补漏新增条目，按{' '}
            <span className="font-mono text-slate-800">1.1 → 2.5</span>{' '}
            顺序原样呈现。旧讲义未改动内容不重复出现，且判断题作答、错题本与挖空进度与原小节完全实时互通。
          </p>
        </div>

        {/* Live Diff Summary Stats Strip */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
          <div className="text-emerald-950 leading-relaxed tabular-nums">
            <strong className="font-semibold text-emerald-900 mr-1.5">本次前两章共新增：</strong>
            知识卡 <strong>{stats.knowledge}</strong> 条 · 交互实验台 <strong>{stats.labs}</strong> 个 ·
            易错点 <strong>{stats.misconceptions}</strong> 条 · 判断题 <strong>{stats.tf}</strong> 道 ·
            压轴真题 <strong>{stats.exams}</strong> 道 · 挖空 <strong>{stats.cloze}</strong> 条
          </div>
          <div className="font-mono text-xs text-emerald-800 shrink-0 tabular-nums">
            新增判断进度 {newTfAnswered}/{allNewTf.length}（答对 {newTfCorrect}）
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">章节范围：</span>
            {(
              [
                { id: 'all', label: '全部前两章 (1.1–2.5)' },
                { id: 1, label: '仅第 1 章 机械运动' },
                { id: 2, label: '仅第 2 章 声现象' },
              ] as const
            ).map((opt) => (
              <button
                key={String(opt.id)}
                type="button"
                onClick={() => setChapterFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  chapterFilter === opt.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1">内容筛选：</span>
            {TYPE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer tabular-nums ${
                  typeFilter === tab.id
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-emerald-900'
                }`}
              >
                {tab.label}
                <span className={`ml-1.5 font-mono text-[11px] ${typeFilter === tab.id ? 'text-emerald-100' : 'text-slate-400'}`}>
                  +{tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Body: Full Section-Ordered Diff OR Focused Type Slice */}
      {typeFilter === 'all' ? (
        <div className="space-y-12">
          {ch1Blocks.map(renderSectionDiffGroup)}
          {chapterFilter !== 2 && renderClozeSection()}
          {ch2Blocks.map(renderSectionDiffGroup)}
        </div>
      ) : typeFilter === 'knowledge' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <BookOpen className="w-5 h-5 text-emerald-700 shrink-0" />
            <h2>全部新增知识卡（共 {flatData.knowledge.length} 条）</h2>
          </div>
          {flatData.knowledge.length > 0 ? (
            flatData.knowledge.map(({ card, sectionCode }) => (
              <KnowledgeCardBlock key={card.id} card={card} diffOriginCode={sectionCode} />
            ))
          ) : (
            <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
              当前章节筛选下无新增知识卡。
            </div>
          )}
        </div>
      ) : typeFilter === 'lab' ? (
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <FlaskConical className="w-5 h-5 text-emerald-700 shrink-0" />
            <h2>全部新增交互物理实验台（共 {flatData.labs.length} 个）</h2>
          </div>
          {flatData.labs.length > 0 ? (
            flatData.labs.map((sec) => (
              <div key={sec.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-slate-900">
                    <DiffOriginLabel sectionCode={sec.code} />
                    <span>
                      <RichMathText text={sec.patchLabTag ?? sec.labTitle ?? ''} />
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToSection(sec.id)}
                    className="text-xs font-medium text-sky-700 hover:underline cursor-pointer"
                  >
                    前往 {sec.code} 原小节 →
                  </button>
                </div>
                <div className="bg-white border border-emerald-200/90 rounded-2xl p-4 sm:p-5">
                  {renderPatchLab(sec)}
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
              当前章节筛选下无新增交互实验台。
            </div>
          )}
        </div>
      ) : typeFilter === 'misconception' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <h2>全部新增易错纠偏翻卡（共 {flatData.misconceptions.length} 条）</h2>
          </div>
          {flatData.misconceptions.length > 0 ? (
            <MisconceptionGrid
              items={flatData.misconceptions}
              revealAll={revealAll}
              originCodeMap={flatData.misconceptionOrigin}
            />
          ) : (
            <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
              当前章节筛选下无新增易错纠偏条目。
            </div>
          )}
        </div>
      ) : typeFilter === 'tf' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0" />
            <h2>全部新增过关判断题（共 {flatData.tf.length} 道 · 与原小节共用进度）</h2>
          </div>
          {flatData.tf.length > 0 ? (
            <TrueFalseQuizBlock
              questions={flatData.tf}
              answers={quizAnswers}
              revealAll={revealAll}
              onSelect={onSelectQuiz}
              onResetSection={onResetQuiz}
              originCodeMap={flatData.tfOrigin}
            />
          ) : (
            <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
              当前章节筛选下无新增判断题。
            </div>
          )}
        </div>
      ) : typeFilter === 'exam' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <FileText className="w-5 h-5 text-sky-600 shrink-0" />
            <h2>全部新增压轴母题 / 联考真题（共 {flatData.exams.length} 道）</h2>
          </div>
          {flatData.exams.length > 0 ? (
            <ExamQuestionList
              questions={flatData.exams}
              revealAll={revealAll}
              originCodeMap={flatData.examOrigin}
            />
          ) : (
            <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
              当前章节筛选下无新增真题。
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCloze.length > 0 ? (
            renderClozeSection()
          ) : (
            <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
              本次新增的互动挖空条目全部属于第 1 章《机械运动》，请切换至「全部前两章」或「仅第 1 章」查看。
            </div>
          )}
        </div>
      )}
    </div>
  );
}
