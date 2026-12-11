import { useState } from 'react';
import { RotateCcw, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import { MathFormula } from '../MathText';

export function LabRulerStopwatch() {
  const [tab, setTab] = useState<'ruler' | 'stopwatch' | 'outlier'>('ruler');

  // Ruler state
  const [division, setDivision] = useState<'1mm' | '1cm'>('1mm');
  const [startCm, setStartCm] = useState(3.0);
  const [lengthCm, setLengthCm] = useState(2.7);
  const endCm = Number((startCm + lengthCm).toFixed(2));

  // Stopwatch state
  const [totalSec, setTotalSec] = useState(228.7);
  const mins = Math.floor(totalSec / 60);
  const remSec = Number((totalSec % 60).toFixed(1));
  const overHalfMin = remSec >= 30;
  const smallDialAngle = ((totalSec / 60) / 15) * 360;
  const largeDialAngle = ((remSec % 30) / 30) * 360;

  // Outlier state (FC Q17)
  const initialMeasurements = [
    { id: 1, val: 6.68 },
    { id: 2, val: 6.66 },
    { id: 3, val: 6.86 },
    { id: 4, val: 6.66 },
  ];
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const validValues = initialMeasurements.filter((m) => !removedIds.includes(m.id));
  const avgTotal =
    validValues.length > 0
      ? validValues.reduce((acc, m) => acc + m.val, 0) / validValues.length
      : 0;
  const wireDiameter = avgTotal / 20;
  const isCorrectOutlier = removedIds.length === 1 && removedIds.includes(3);

  // Ruler SVG helpers (ruler spans 0 to 8 cm -> x = 40 to 600, 70px per cm)
  const cmToX = (cm: number) => 40 + cm * 70;
  const formattedLength =
    division === '1mm' ? `${lengthCm.toFixed(2)} cm` : `${lengthCm.toFixed(1)} cm`;
  const formattedStart =
    division === '1mm' ? `${startCm.toFixed(2)} cm` : `${startCm.toFixed(1)} cm`;
  const formattedEnd =
    division === '1mm' ? `${endCm.toFixed(2)} cm` : `${endCm.toFixed(1)} cm`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'ruler', label: '刻度尺估读放大镜' },
          { id: 'stopwatch', label: '机械停表读数台' },
          { id: 'outlier', label: '异常数据剔除（绵阳涪城第17题）' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'ruler' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <svg viewBox="0 0 640 245" className="w-full h-auto select-none">
              <rect x="0" y="0" width="640" height="245" rx="10" fill="#FFFFFF" />
              {/* Measured wooden block */}
              <rect
                x={cmToX(startCm)}
                y="46"
                width={lengthCm * 70}
                height="48"
                rx="3"
                fill="#D9A760"
                stroke="#855825"
                strokeWidth="2"
              />
              <text
                x={cmToX(startCm) + (lengthCm * 70) / 2}
                y="75"
                textAnchor="middle"
                fill="#451A03"
                fontSize="14"
                fontWeight="600"
              >
                被测木块
              </text>

              {/* Vertical guide lines */}
              <line
                x1={cmToX(startCm)}
                y1="30"
                x2={cmToX(startCm)}
                y2="145"
                stroke="#0284C7"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <line
                x1={cmToX(endCm)}
                y1="30"
                x2={cmToX(endCm)}
                y2="145"
                stroke="#DC2626"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />

              {/* Ruler body */}
              <rect
                x="24"
                y="94"
                width="592"
                height="62"
                rx="4"
                fill="#E0F2FE"
                stroke="#0369A1"
                strokeWidth="2"
              />

              {/* Ticks */}
              {Array.from({ length: 81 }, (_, i) => {
                const cm = i / 10;
                if (division === '1cm' && i % 10 !== 0) return null;
                const x = cmToX(cm);
                const isMajor = i % 10 === 0;
                const isMid = i % 5 === 0 && !isMajor;
                const h = isMajor ? 24 : isMid ? 17 : 11;
                return (
                  <g key={i}>
                    <line
                      x1={x}
                      y1="94"
                      x2={x}
                      y2={94 + h}
                      stroke="#0F172A"
                      strokeWidth={isMajor ? 1.8 : 1}
                    />
                    {isMajor && (
                      <text
                        x={x}
                        y="138"
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="600"
                        fill="#0F172A"
                      >
                        {cm}
                      </text>
                    )}
                  </g>
                );
              })}
              <text x="605" y="138" textAnchor="end" fontSize="12" fontWeight="600" fill="#0369A1">
                cm
              </text>

              {/* Magnifier callout on right edge */}
              <g transform="translate(360, 166)">
                <rect
                  x="0"
                  y="0"
                  width="256"
                  height="68"
                  rx="8"
                  fill="#F8FAFC"
                  stroke="#0284C7"
                  strokeWidth="1.5"
                />
                <text x="12" y="18" fontSize="11" fontWeight="600" fill="#0369A1">
                  右端局部放大镜（分度值：{division === '1mm' ? '1 mm' : '1 cm'}）
                </text>
                {Array.from({ length: 11 }, (_, idx) => {
                  const baseCm = Math.floor(endCm * 10) / 10 - 0.5 + idx * 0.1;
                  if (baseCm < 0 || baseCm > 8) return null;
                  const gx = 20 + idx * 21;
                  const isMajor = Math.round(baseCm * 10) % 10 === 0;
                  if (division === '1cm' && !isMajor) return null;
                  return (
                    <g key={idx}>
                      <line
                        x1={gx}
                        y1="28"
                        x2={gx}
                        y2={isMajor ? 48 : 40}
                        stroke="#0F172A"
                        strokeWidth={isMajor ? 2 : 1.2}
                      />
                      {isMajor && (
                        <text x={gx} y="60" textAnchor="middle" fontSize="11" fill="#0F172A">
                          {Math.round(baseCm)}
                        </text>
                      )}
                    </g>
                  );
                })}
                {/* Red pointer at exact center */}
                <line
                  x1={20 + (endCm - (Math.floor(endCm * 10) / 10 - 0.5)) * 210}
                  y1="24"
                  x2={20 + (endCm - (Math.floor(endCm * 10) / 10 - 0.5)) * 210}
                  y2="56"
                  stroke="#DC2626"
                  strokeWidth="2"
                />
              </g>

              {/* Equation annotation */}
              <text x="32" y="196" fontSize="13" fill="#475569">
                起点：{formattedStart}　终点：{formattedEnd}
              </text>
              <text x="32" y="220" fontSize="15" fontWeight="700" fill="#0F172A">
                读数结果 L = {formattedEnd} − {formattedStart} = {formattedLength}
              </text>
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-medium text-slate-500 mb-2">切换刻度尺分度值</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDivision('1mm')}
                    className={`py-2 px-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      division === '1mm'
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    1 mm（留两位小数）
                  </button>
                  <button
                    type="button"
                    onClick={() => setDivision('1cm')}
                    className={`py-2 px-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      division === '1cm'
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    1 cm（留一位小数）
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">左端起始刻度</span>
                  <span className="font-mono font-semibold text-sky-700 tabular-nums">{formattedStart}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="4"
                  step="0.5"
                  value={startCm}
                  onChange={(e) => setStartCm(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">物体真实长度</span>
                  <span className="font-mono font-semibold text-rose-700 tabular-nums">{formattedLength}</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="3.8"
                  step="0.05"
                  value={lengthCm}
                  onChange={(e) => setLengthCm(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="text-xs font-medium text-slate-500">一键课堂典型示范</div>
                <button
                  type="button"
                  onClick={() => {
                    setDivision('1mm');
                    setStartCm(3.0);
                    setLengthCm(2.7);
                  }}
                  className="w-full text-left px-3 py-2 text-sm bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  还原凉山州第 11 题：3.00 cm → 5.70 cm（2.70 cm）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDivision('1mm');
                    setStartCm(0);
                    setLengthCm(2.5);
                  }}
                  className="w-full text-left px-3 py-2 text-sm bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  整刻线补零示范：0.00 cm → 2.50 cm（末位补 0）
                </button>
              </div>
            </div>

            <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-3 text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-sky-900">估读铁律：</span>
              分度值 {division === '1mm' ? '1 mm' : '1 cm'} 时须估读到下一位（
              {division === '1mm' ? '0.1 mm = 0.01 cm' : '0.1 cm'}），即使刚好对齐整刻度线，末位{' '}
              <span className="font-mono font-bold text-rose-600">0</span> 也绝不可省！
            </div>
          </div>
        </div>
      )}

      {tab === 'stopwatch' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-center">
            <svg viewBox="0 0 360 320" className="w-full max-w-[340px] h-auto select-none">
              {/* Top crown button */}
              <rect x="164" y="8" width="32" height="18" rx="4" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
              <rect x="172" y="26" width="16" height="14" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
              {/* Outer watch bezel */}
              <circle cx="180" cy="176" r="134" fill="#E2E8F0" stroke="#334155" strokeWidth="3" />
              <circle cx="180" cy="176" r="124" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />

              {/* Outer ticks (0..30s black / 30..60s red) */}
              {Array.from({ length: 60 }, (_, i) => {
                const angle = (i / 60) * 360 - 90;
                const rad = (angle * Math.PI) / 180;
                const isMajor = i % 2 === 0;
                const rOuter = 122;
                const rInner = isMajor ? 110 : 115;
                const secLow = i / 2;
                const secHigh = secLow + 30;
                const showLabel = i % 6 === 0;
                const rLabelBlack = 98;
                const rLabelRed = 83;
                return (
                  <g key={i}>
                    <line
                      x1={180 + rOuter * Math.cos(rad)}
                      y1={176 + rOuter * Math.sin(rad)}
                      x2={180 + rInner * Math.cos(rad)}
                      y2={176 + rInner * Math.sin(rad)}
                      stroke="#0F172A"
                      strokeWidth={isMajor ? 1.5 : 0.8}
                    />
                    {showLabel && (
                      <>
                        <text
                          x={180 + rLabelBlack * Math.cos(rad)}
                          y={176 + rLabelBlack * Math.sin(rad) + 4}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill={overHalfMin ? '#94A3B8' : '#0F172A'}
                        >
                          {secLow}
                        </text>
                        <text
                          x={180 + rLabelRed * Math.cos(rad)}
                          y={176 + rLabelRed * Math.sin(rad) + 4}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill={overHalfMin ? '#DC2626' : '#FCA5A5'}
                        >
                          {secHigh === 60 ? 60 : secHigh}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              {/* Small minute dial */}
              <circle cx="180" cy="128" r="34" fill="#F8FAFC" stroke="#475569" strokeWidth="1.5" />
              {Array.from({ length: 30 }, (_, i) => {
                const angle = (i / 30) * 360 - 90;
                const rad = (angle * Math.PI) / 180;
                const isMin = i % 2 === 0;
                return (
                  <g key={i}>
                    <line
                      x1={180 + 33 * Math.cos(rad)}
                      y1={128 + 33 * Math.sin(rad)}
                      x2={180 + (isMin ? 27 : 29) * Math.cos(rad)}
                      y2={128 + (isMin ? 27 : 29) * Math.sin(rad)}
                      stroke={isMin ? '#0F172A' : '#DC2626'}
                      strokeWidth={isMin ? 1.3 : 1}
                    />
                    {i % 6 === 0 && (
                      <text
                        x={180 + 21 * Math.cos(rad)}
                        y={128 + 21 * Math.sin(rad) + 3}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="600"
                        fill="#0F172A"
                      >
                        {i / 2}
                      </text>
                    )}
                  </g>
                );
              })}
              {/* Small dial needle */}
              <g transform={`rotate(${smallDialAngle} 180 128)`}>
                <line x1="180" y1="134" x2="180" y2="100" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="180" cy="128" r="3" fill="#0F172A" />
              </g>

              {/* Large second needle */}
              <g transform={`rotate(${largeDialAngle} 180 176)`}>
                <line x1="180" y1="194" x2="180" y2="62" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="180" cy="176" r="5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
              </g>
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
                <div className="text-xs font-medium text-slate-500">机械停表实时读数分解</div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-slate-600">小表盘（分钟）</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {mins} min（{mins * 60} s）
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-slate-600">是否过半分钟红线</span>
                  <span
                    className={`text-sm font-semibold ${
                      overHalfMin ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {overHalfMin ? '已过半分钟 → 大盘读红字 30–60 s' : '未过半分钟 → 大盘读黑字 0–30 s'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-slate-600">大表盘（秒）</span>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">{remSec.toFixed(1)} s</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-slate-900">停表总读数</span>
                  <span className="text-xl font-mono font-bold text-sky-700 tabular-nums">
                    {totalSec.toFixed(1)} s
                  </span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">拨动停表时间</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {mins} min {remSec.toFixed(1)} s
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="0.1"
                  value={totalSec}
                  onChange={(e) => setTotalSec(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500">一键还原真题示数</div>
                <button
                  type="button"
                  onClick={() => setTotalSec(228.7)}
                  className="w-full text-left px-3 py-2 text-sm bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  凉山州第 11 题：3 min 48.7 s = 228.7 s（过半分钟）
                </button>
                <button
                  type="button"
                  onClick={() => setTotalSec(218.0)}
                  className="w-full text-left px-3 py-2 text-sm bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  判断题第 5 题：3 min 38.0 s = 218.0 s（过半分钟）
                </button>
                <button
                  type="button"
                  onClick={() => setTotalSec(132.4)}
                  className="w-full text-left px-3 py-2 text-sm bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  未过半分钟对照：2 min 12.4 s = 132.4 s（读黑字）
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'outlier' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-semibold text-slate-900">
                互动排查：20 圈细铁丝总长度四次测量数据（绵阳涪城第 17 题）
              </h4>
              <p className="text-sm text-slate-600 mt-0.5">
                请点击下方“错误数据”将其剔除，再观察平均值与单根铁丝直径的变化。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRemovedIds([])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重置数据
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {initialMeasurements.map((item, idx) => {
              const isRemoved = removedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setRemovedIds((prev) =>
                      prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                    )
                  }
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    isRemoved
                      ? 'bg-rose-50 border-rose-300 text-rose-800 line-through opacity-75'
                      : 'bg-slate-50 border-slate-200 hover:border-sky-400 text-slate-900'
                  }`}
                >
                  <div className="text-xs text-slate-500 no-underline">第 {idx + 1} 次测量</div>
                  <div className="text-xl font-mono font-bold tabular-nums mt-1">
                    {item.val.toFixed(2)} cm
                  </div>
                  <div className="text-xs mt-2 font-medium text-sky-700">
                    {isRemoved ? '已剔除（点击恢复）' : '点击剔除'}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="bg-slate-50 rounded-lg p-4 space-y-1.5">
              <div className="text-xs text-slate-500">有效数据平均值（20 圈总长）</div>
              <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                {validValues.length > 0 ? `${avgTotal.toFixed(2)} cm` : '请保留有效数据'}
              </div>
              <div className="text-xs text-slate-600 flex items-center gap-1 flex-wrap">
                <span>单根铁丝直径</span>
                <MathFormula
                  latex={
                    validValues.length > 0
                      ? `d = \\dfrac{L}{20} = ${wireDiameter.toFixed(2)}\\,\\text{cm}`
                      : 'd = \\dfrac{L}{20}'
                  }
                  className="text-sky-800 font-semibold"
                />
              </div>
            </div>

            <div
              className={`rounded-lg p-4 border flex items-start gap-3 ${
                isCorrectOutlier
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              {isCorrectOutlier ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="text-sm leading-relaxed">
                {isCorrectOutlier ? (
                  <>
                    <div className="font-semibold">剔除准确！</div>
                    6.86 cm 与其余数据（6.68 / 6.66 / 6.66 cm）准确值明显不同，属于错误数据。剔除后 20 圈平均长 6.67 cm，单根直径记作 0.33 cm。
                  </>
                ) : (
                  <>
                    <div className="font-semibold flex items-center gap-1.5">
                      <Eye className="w-4 h-4" />
                      请观察 4 个数据的准确值（小数点后第一位）
                    </div>
                    找出哪一个数据的准确值与另外三个明显不同，点击卡片将其剔除！
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
