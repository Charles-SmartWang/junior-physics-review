import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Eye,
  EyeOff,
  ZoomIn,
  X,
} from 'lucide-react';
import type {
  ExamQuestion,
  KnowledgeCard,
  MisconceptionItem,
  TrueFalseQuestion,
} from '../types/physics';
import { MathFormula, RichMathText } from './MathText';

export function KnowledgeCardBlock({ card }: { card: KnowledgeCard }) {
  return (
    <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">
          <RichMathText text={card.title} />
        </h3>
        {card.subtitle && (
          <p className="text-sm text-slate-500 mt-1">
            <RichMathText text={card.subtitle} />
          </p>
        )}
      </div>

      {card.formulas && card.formulas.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {card.formulas.map((f, idx) => (
            <div
              key={idx}
              className={`bg-[#FCFDFE] border border-slate-200/90 rounded-xl px-5 py-4 flex flex-col justify-between gap-2.5 ${
                f.wide || card.formulas!.length === 1 ? 'md:col-span-2' : ''
              }`}
            >
              <div className="py-1 flex items-center justify-center min-h-[2.75rem] overflow-x-auto">
                <MathFormula
                  latex={f.expr}
                  displayMode
                  className="text-[1.06rem] sm:text-[1.14rem] text-slate-900"
                />
              </div>
              <div className="text-xs text-slate-500 border-t border-slate-100 pt-2.5 text-center leading-relaxed">
                <RichMathText text={f.note} />
              </div>
            </div>
          ))}
        </div>
      )}

      {card.bullets && card.bullets.length > 0 && (
        <ul className="space-y-2.5 text-[15px] leading-relaxed text-slate-700">
          {card.bullets.map((b, idx) => (
            <li
              key={idx}
              className={`rounded-lg px-3.5 py-2.5 border ${
                b.emphasis === 'warning'
                  ? 'bg-rose-50/60 border-rose-200 text-slate-800'
                  : b.emphasis === 'highlight'
                    ? 'bg-sky-50/70 border-sky-200 text-slate-800'
                    : 'bg-slate-50/50 border-slate-100'
              }`}
            >
              {b.label && (
                <strong
                  className={`mr-1.5 font-semibold ${
                    b.emphasis === 'warning'
                      ? 'text-rose-800'
                      : b.emphasis === 'highlight'
                        ? 'text-sky-900'
                        : 'text-slate-950'
                  }`}
                >
                  <RichMathText text={b.label} />：
                </strong>
              )}
              <RichMathText text={b.text} />
            </li>
          ))}
        </ul>
      )}

      {card.table && (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          {card.table.caption && (
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <RichMathText text={card.table.caption} />
            </div>
          )}
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {card.table.headers.map((h, idx) => (
                  <th
                    key={idx}
                    className="px-4 py-2.5 font-semibold text-slate-800 whitespace-nowrap"
                  >
                    <RichMathText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {card.table.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-2.5 leading-relaxed ${
                        cIdx === 0 ? 'font-medium text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      <RichMathText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {card.tip && (
        <div className="bg-amber-50/80 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-950 leading-relaxed">
          <RichMathText text={card.tip} />
        </div>
      )}
    </article>
  );
}

export function MisconceptionGrid({
  items,
  revealAll,
}: {
  items: MisconceptionItem[];
  revealAll: boolean;
}) {
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});

  const toggleCard = (id: string) => {
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((item, idx) => {
        const isRevealed = revealAll || Boolean(flippedMap[item.id]);
        return (
          <div
            key={item.id}
            className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-slate-300"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  易错纠偏 {String(idx + 1).padStart(2, '0')}
                  {item.tag ? ` · ${item.tag}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => toggleCard(item.id)}
                  className="inline-flex items-center gap-1 text-sky-700 hover:text-sky-900 font-medium cursor-pointer"
                >
                  {isRevealed ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      收起纠偏
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      点击揭示真相
                    </>
                  )}
                </button>
              </div>

              <div className="bg-rose-50/70 border border-rose-200 rounded-lg p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 mb-1">
                  <XCircle className="w-4 h-4 shrink-0" />
                  常见误区
                </div>
                <p className="text-[15px] font-medium text-slate-900 leading-relaxed">
                  <RichMathText text={item.wrong} />
                </p>
              </div>

              {isRevealed ? (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    科学事实与纠偏
                  </div>
                  <p className="text-[15px] font-semibold text-slate-900 leading-relaxed">
                    <RichMathText text={item.right} />
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    <RichMathText text={item.explanation} />
                  </p>
                  {item.example && (
                    <p className="text-xs text-slate-600 pt-1.5 border-t border-emerald-200/70">
                      实例：<RichMathText text={item.example} />
                    </p>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleCard(item.id)}
                  className="w-full py-4 border border-dashed border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:border-sky-400 hover:text-sky-700 hover:bg-sky-50/40 transition-colors cursor-pointer"
                >
                  授课提问后，点击此处翻转揭示科学事实
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TrueFalseQuizBlock({
  questions,
  answers,
  revealAll,
  onSelect,
  onResetSection,
}: {
  questions: TrueFalseQuestion[];
  answers: Record<string, boolean>;
  revealAll: boolean;
  onSelect: (questionId: string, choice: boolean) => void;
  onResetSection: (questionIds: string[]) => void;
}) {
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.answer).length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="text-sm text-slate-600 tabular-nums">
          本节共 {questions.length} 题 · 已作答 {answeredCount} 题 · 答对 {correctCount} 题
        </div>
        <button
          type="button"
          onClick={() => onResetSection(questions.map((q) => q.id))}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          重置本节判断
        </button>
      </div>

      <div className="space-y-3.5">
        {questions.map((q, idx) => {
          const userChoice = answers[q.id];
          const isAnswered = userChoice !== undefined;
          const isCorrect = isAnswered && userChoice === q.answer;
          const showExplanation = isAnswered || revealAll;

          return (
            <div
              key={q.id}
              className={`rounded-xl border p-4 transition-colors ${
                isAnswered
                  ? isCorrect
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-rose-50/40 border-rose-200'
                  : 'bg-slate-50/50 border-slate-200'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <p className="text-[15px] text-slate-900 leading-relaxed flex-1">
                  <span className="font-mono font-semibold text-slate-500 mr-2 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <RichMathText text={q.statement} />
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelect(q.id, true)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      userChoice === true
                        ? q.answer === true
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-sky-500 hover:text-sky-700'
                    }`}
                  >
                    ✓ 正确
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect(q.id, false)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      userChoice === false
                        ? q.answer === false
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-sky-500 hover:text-sky-700'
                    }`}
                  >
                    ✕ 错误
                  </button>
                </div>
              </div>

              {showExplanation && (
                <div className="mt-3 pt-3 border-t border-slate-200/70 flex items-start gap-2 text-sm leading-relaxed">
                  {isAnswered ? (
                    isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )
                  ) : null}
                  <div className="text-slate-700">
                    <strong className={q.answer ? 'text-emerald-700 mr-2' : 'text-rose-700 mr-2'}>
                      标准答案：{q.answer ? '✓ 正确' : '✕ 错误'}
                    </strong>
                    <RichMathText text={q.explanation} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ExamQuestionList({
  questions,
  revealAll,
}: {
  questions: ExamQuestion[];
  revealAll: boolean;
}) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [lightboxImg, setLightboxImg] = useState<{ src: string; alt: string; caption: string } | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      {questions.map((eq, idx) => {
        const isOpen = revealAll || Boolean(openMap[eq.id]);
        return (
          <article key={eq.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900">真题 {idx + 1}</span>
                <span aria-hidden="true">·</span>
                <span className={eq.priority === 1 ? 'text-sky-700 font-semibold' : 'text-slate-600'}>
                  {eq.priority === 1 ? '第一优先级主力真题' : '第二优先级联考拔高'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{eq.source}</span>
                <span aria-hidden="true">·</span>
                <span>{eq.questionType}</span>
              </div>
            </div>

            <p className="text-[15.5px] text-slate-900 leading-relaxed">
              <RichMathText text={eq.stem} />
            </p>

            {eq.image && !imgErrors[eq.id] && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 inline-block max-w-full">
                <button
                  type="button"
                  onClick={() => setLightboxImg(eq.image!)}
                  className="group relative block cursor-zoom-in text-left"
                >
                  <img
                    src={eq.image.src}
                    alt={eq.image.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((prev) => ({ ...prev, [eq.id]: true }))}
                    className="max-h-60 w-auto rounded object-contain bg-white"
                  />
                  <div className="mt-2 flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>{eq.image.caption}</span>
                    <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                      <ZoomIn className="w-3.5 h-3.5" />
                      点击放大原图
                    </span>
                  </div>
                </button>
              </div>
            )}

            {eq.table && (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-sm text-center border-collapse tabular-nums">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      {eq.table.headers.map((h, i) => (
                        <th key={i} className="px-3 py-2 font-semibold text-slate-800 whitespace-nowrap">
                          <RichMathText text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {eq.table.rows.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((c, ci) => (
                          <td key={ci} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                            <RichMathText text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {eq.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {eq.options.map((opt, oi) => (
                  <div
                    key={oi}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800"
                  >
                    <RichMathText text={opt} />
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOpenMap((prev) => ({ ...prev, [eq.id]: !prev[eq.id] }))}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                {isOpen ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    收起答案与分步板书推导
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    展开标准答案与分步板书推导
                  </>
                )}
              </button>

              {isOpen && (
                <div className="mt-3 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2.5">
                  <div className="text-sm font-bold text-emerald-800">
                    标准答案：<RichMathText text={eq.answer} />
                  </div>
                  <div className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    {eq.steps.map((st, si) => (
                      <p key={si}>
                        <RichMathText text={st} />
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        );
      })}

      {/* Lightbox modal for classroom big-screen projection */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">{lightboxImg.caption}</span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                aria-label="关闭大图"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={lightboxImg.src}
                alt={lightboxImg.alt}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[68vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
