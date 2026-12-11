import { useState } from 'react';
import { Eye, EyeOff, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  experimentGeneralRules,
  soundClozeItems,
  tenBottomLines,
} from '../data/summaryData';
import type { PhysicsSection } from '../types/physics';
import { RichMathText } from './MathText';

export function SummaryView({
  allSections,
  quizAnswers,
  revealAll,
  onResetAllQuizzes,
  onJumpToSection,
}: {
  allSections: PhysicsSection[];
  quizAnswers: Record<string, boolean>;
  revealAll: boolean;
  onResetAllQuizzes: () => void;
  onJumpToSection: (sectionId: string) => void;
}) {
  const [revealedBlanks, setRevealedBlanks] = useState<Record<string, boolean>>({});
  const [showAllCloze, setShowAllCloze] = useState(false);

  const allQuestions = allSections.flatMap((sec) =>
    sec.trueFalse.map((q) => ({ ...q, sectionId: sec.id, sectionLabel: `${sec.code} ${sec.title}` }))
  );
  const totalQ = allQuestions.length;
  const answeredQ = allQuestions.filter((q) => quizAnswers[q.id] !== undefined);
  const wrongQ = allQuestions.filter(
    (q) => quizAnswers[q.id] !== undefined && quizAnswers[q.id] !== q.answer
  );
  const correctQ = answeredQ.length - wrongQ.length;
  const accuracy = answeredQ.length > 0 ? Math.round((correctQ / answeredQ.length) * 100) : 0;

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="space-y-2 pb-6 border-b border-slate-200">
        <div className="text-xs font-medium text-sky-700">
          全三章考前终极冲刺 · 零失分底线 · 阅卷规范 · 声现象挖空背诵 · 错题复盘
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          八上物理第 1–3 章考前终极速览
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          考前最后 10 分钟大屏过一遍：背牢 10 条零失分铁律、实验题阅卷得分句式，并用互动挖空板与错题复盘查漏补缺。
        </p>
      </header>

      {/* Quiz Progress Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">全卷过关判断题统计与错题复盘</h2>
            <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
              全 14 节累计 {totalQ} 道过关判断题 · 已作答 {answeredQ.length} 题 · 答对 {correctQ} 题 · 正确率 {accuracy}%
            </p>
          </div>
          <button
            type="button"
            onClick={onResetAllQuizzes}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            清空全卷作答记录
          </button>
        </div>

        {wrongQ.length > 0 ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-rose-700 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              当前错题清单（共 {wrongQ.length} 道，点击小节名可回跳巩固）
            </div>
            <div className="space-y-2.5">
              {wrongQ.map((q) => (
                <div
                  key={q.id}
                  className="bg-rose-50/50 border border-rose-200 rounded-lg p-3.5 text-sm space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpToSection(q.sectionId)}
                      className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                    >
                      来自 {q.sectionLabel} →
                    </button>
                    <span className="text-xs font-semibold text-emerald-700">
                      正确答案：{q.answer ? '✓ 正确' : '✕ 错误'}
                    </span>
                  </div>
                  <p className="text-slate-900 font-medium">
                    <RichMathText text={q.statement} />
                  </p>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    解析：<RichMathText text={q.explanation} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-4 text-sm text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {answeredQ.length === 0
              ? '目前尚未开始判断题作答，在各小节中完成判断题后，系统会自动将错题汇总到此处方便考前集中复盘。'
              : '太棒了！当前已作答的判断题全部正确，零错题！'}
          </div>
        )}
      </section>

      {/* 10 Zero-Error Bottom Lines */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">10 条考前零失分底线</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tenBottomLines.map((item) => (
            <div
              key={item.index}
              className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4"
            >
              <div className="font-mono text-lg font-bold text-sky-700 tabular-nums shrink-0 leading-none pt-0.5">
                {item.index}
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-slate-900">
                  <RichMathText text={item.title} />
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  <RichMathText text={item.content} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Experiment General Scoring Rules */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">实验题通用规范卡（阅卷必写得分句）</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {experimentGeneralRules.map((rule, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">{rule.title}</h3>
              <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
                {rule.items.map((line, i) => (
                  <li key={i} className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                    <RichMathText text={line} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Chapter 2 Cloze Memory Sheet */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              第二章《声现象》知识清单 · 互动挖空背诵板
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              点击任意下划线空格逐个揭示答案，方便课堂点名抽背或自习默写
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !showAllCloze;
              setShowAllCloze(next);
              if (!next) setRevealedBlanks({});
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-sky-600 hover:bg-sky-700 text-white rounded-lg cursor-pointer"
          >
            {showAllCloze || revealAll ? (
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

        <div className="space-y-4">
          {soundClozeItems.map((item) => (
            <div key={item.id} className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="text-xs font-semibold text-sky-700">
                {item.sectionCode} · {item.sectionName}
              </div>
              <p className="text-[15px] text-slate-800 leading-loose">
                {item.segments.map((seg, sIdx) => {
                  if (typeof seg === 'string') return <RichMathText key={sIdx} text={seg} />;
                  const blankKey = `${item.id}-${sIdx}`;
                  const isShown = revealAll || showAllCloze || Boolean(revealedBlanks[blankKey]);
                  return (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() =>
                        setRevealedBlanks((prev) => ({ ...prev, [blankKey]: !prev[blankKey] }))
                      }
                      className={`inline-block mx-1 px-2.5 py-0.5 rounded-md border-b-2 font-semibold transition-colors cursor-pointer align-baseline ${
                        isShown
                          ? 'bg-sky-100/80 border-sky-600 text-sky-900'
                          : 'bg-white border-slate-400 text-transparent hover:bg-sky-50 select-none min-w-[4.5rem]'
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
    </div>
  );
}
