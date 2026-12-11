import { useState } from 'react';
import { RichMathText } from '../MathText';

type TabMode = 'error-lab' | 'hollow';
type MethodKey = 'solid-ok' | 'solid-wet' | 'liquid-ok' | 'liquid-beaker-wet' | 'liquid-cyl-wet';
type MetalKey = 'al' | 'fe' | 'cu';

const METALS: Record<MetalKey, { name: string; rho: number; color: string }> = {
  al: { name: '铝', rho: 2.7, color: '#64748B' },
  fe: { name: '铁', rho: 7.9, color: '#334155' },
  cu: { name: '铜', rho: 8.9, color: '#B45309' },
};

export function LabDensityMeasurement() {
  const [tab, setTab] = useState<TabMode>('error-lab');
  const [method, setMethod] = useState<MethodKey>('liquid-ok');

  // Tab 2: Hollow Ball 3-method analyzer
  const [metal, setMetal] = useState<MetalKey>('fe');
  const [massG, setMassG] = useState(158); // g (e.g. 20 cm³ iron)
  const [volTotal, setVolTotal] = useState(30); // cm³ (10 cm³ hollow)

  const curMetal = METALS[metal];
  const vSolid = massG / curMetal.rho;
  const vHollow = volTotal - vSolid;
  const isImpossible = vHollow < -0.05;
  const isSolid = Math.abs(vHollow) <= 0.05;
  const rhoBall = massG / volTotal;
  const mIfSolid = curMetal.rho * volTotal;
  const waterMass = Math.max(0, vHollow) * 1.0;

  // Cross-section radii for SVG hollow ball
  const outerR = 68;
  const innerR =
    isImpossible || isSolid ? 0 : Math.min(outerR - 6, outerR * Math.cbrt(vHollow / volTotal));

  const methodInfo = (() => {
    switch (method) {
      case 'solid-ok':
        return {
          title: '测固体规范法：先称质量 m → 再排水测体积 V',
          step1: '① 天平称干石块 m',
          step2: '② 量筒排水测 V₂ - V₁',
          step3: '③ ρ = m / V',
          verdict: '无沾水误差（最规范）',
          verdictClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
          formula: '$m$ 准、$V$ 准 $\\Rightarrow$ 测得密度 $\\rho$ 准确',
          residue: 'none' as const,
          tip: '若用粗绳绑石块入水，粗绳额外排开水会使 V 偏大 → ρ 偏小，故须用细线！',
        };
      case 'solid-wet':
        return {
          title: '测固体倒序误区：先排水测 V → 再称湿石块 m',
          step1: '① 先排水测 V（准）',
          step2: '② 湿石块上天平（m 偏大！）',
          step3: '③ ρ = m↑ / V 偏大！',
          verdict: '测得密度偏大！',
          verdictClass: 'text-rose-700 bg-rose-50 border-rose-200',
          formula: '石块表面沾水 $\\Rightarrow m_{\\text{测}} > m_{\\text{真}}$，由 $\\rho = \\frac{m\\uparrow}{V}$ 得 $\\rho$ **偏大**',
          residue: 'stone' as const,
          tip: '如果石块有吸水性，浸水后吸走一部分水使量筒读数 V 偏小，同样会导致 ρ 偏大（须先饱水或包保鲜膜）。',
        };
      case 'liquid-ok':
        return {
          title: '测液体满分减法法：m总 → 倒部分进量筒 → 测余重 m余',
          step1: '① 测杯+液总重 m₁',
          step2: '② 倒部分入量筒读 V',
          step3: '③ 测剩余杯+液 m₂',
          verdict: '消除挂壁残留（满分方案）',
          verdictClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
          formula: '$\\rho = \\frac{m_1 - m_2}{V}$，倒入量筒的液体质量与体积严格一一对应！',
          residue: 'none' as const,
          tip: '安州/凉山/绵阳期末必考大题！切记不是先测空烧杯质量。',
        };
      case 'liquid-beaker-wet':
        return {
          title: '测液体误区①：先空杯 m₀ → 满杯 m₁ → 全部倒入量筒读 V',
          step1: '① 测空杯 m₀ 与满杯 m₁',
          step2: '② 全部倒入量筒（杯壁挂液！）',
          step3: '③ 测得 V 偏小 → ρ 偏大！',
          verdict: '测得密度偏大！',
          verdictClass: 'text-rose-700 bg-rose-50 border-rose-200',
          formula: '烧杯内壁残留液体 $\\Rightarrow V_{\\text{测}} < V_{\\text{真}}$，由 $\\rho = \\frac{m}{V\\downarrow}$ 得 $\\rho$ **偏大**',
          residue: 'beaker' as const,
          tip: '口诀：谁先测完倒不干净，谁后面测的量就偏小！这里是 V 偏小 → ρ 偏大。',
        };
      case 'liquid-cyl-wet':
        return {
          title: '测液体误区②：先量筒测 V → 全部倒入空烧杯称 m',
          step1: '① 量筒先测出体积 V（准）',
          step2: '② 倒入空杯称重（量筒挂液！）',
          step3: '③ 测得 m 偏小 → ρ 偏小！',
          verdict: '测得密度偏小！',
          verdictClass: 'text-amber-800 bg-amber-50 border-amber-200',
          formula: '量筒内壁残留液体 $\\Rightarrow m_{\\text{测}} < m_{\\text{真}}$，由 $\\rho = \\frac{m\\downarrow}{V}$ 得 $\\rho$ **偏小**',
          residue: 'cylinder' as const,
          tip: '倒出时量筒壁挂着液滴，进烧杯的质量少了，故 m 偏小 → ρ 偏小。',
        };
    }
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('error-lab')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
            tab === 'error-lab'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          实验一：测密度 5 种方案挂壁/沾水误差溯源
        </button>
        <button
          type="button"
          onClick={() => setTab('hollow')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
            tab === 'hollow'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          实验二：空心球“三法判定”与注水计算器
        </button>
      </div>

      {tab === 'error-lab' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'liquid-ok', label: '液体减法法(✓)' },
                  { id: 'liquid-beaker-wet', label: '液体：杯→量筒(偏大)' },
                  { id: 'liquid-cyl-wet', label: '液体：量筒→杯(偏小)' },
                  { id: 'solid-ok', label: '固体先m后V(✓)' },
                  { id: 'solid-wet', label: '固体先V后湿m(偏大)' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    method === m.id
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <svg
              viewBox="0 0 500 226"
              className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              {/* 3 Process Boxes */}
              {[
                { x: 24, label: methodInfo.step1 },
                { x: 184, label: methodInfo.step2 },
                { x: 344, label: methodInfo.step3 },
              ].map((b, i) => (
                <g key={i}>
                  <rect
                    x={b.x}
                    y="18"
                    width="134"
                    height="30"
                    rx="6"
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                  />
                  <text
                    x={b.x + 67}
                    y="37"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#0F172A"
                  >
                    {b.label}
                  </text>
                  {i < 2 && (
                    <polygon
                      points={`${b.x + 154},33 ${b.x + 144},28 ${b.x + 144},38`}
                      fill="#0284C7"
                    />
                  )}
                </g>
              ))}

              {/* Visual Apparatus Comparison */}
              {/* Beaker */}
              <g transform="translate(86, 72)">
                <path
                  d="M 8 10 L 8 92 Q 8 98 14 98 L 76 98 Q 82 98 82 92 L 82 10"
                  fill="#F8FAFC"
                  stroke="#475569"
                  strokeWidth="2.2"
                />
                {method === 'liquid-ok' && (
                  <rect x="10" y="54" width="70" height="42" fill="#BAE6FD" opacity="0.85" />
                )}
                {methodInfo.residue === 'beaker' && (
                  <>
                    <circle cx="15" cy="48" r="3.5" fill="#DC2626" />
                    <circle cx="17" cy="68" r="4" fill="#DC2626" />
                    <circle cx="74" cy="58" r="3.5" fill="#DC2626" />
                    <ellipse cx="45" cy="93" rx="22" ry="3.5" fill="#DC2626" opacity="0.7" />
                    <text x="45" y="118" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626">
                      烧杯挂壁残留！
                    </text>
                  </>
                )}
                {methodInfo.residue !== 'beaker' && (
                  <text x="45" y="118" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
                    烧杯
                  </text>
                )}
              </g>

              {/* Graduated Cylinder */}
              <g transform="translate(230, 68)">
                <rect x="14" y="8" width="38" height="94" rx="2" fill="#F8FAFC" stroke="#475569" strokeWidth="2.2" />
                <rect x="4" y="102" width="58" height="7" rx="2" fill="#64748B" />
                <rect x="16" y="42" width="34" height="58" fill="#7DD3FC" opacity="0.75" />
                {/* Meniscus */}
                <path d="M 16 42 Q 33 47 50 42" fill="none" stroke="#0369A1" strokeWidth="1.8" />
                {methodInfo.residue === 'cylinder' && (
                  <>
                    <circle cx="20" cy="24" r="3.2" fill="#DC2626" />
                    <circle cx="46" cy="34" r="3.5" fill="#DC2626" />
                    <circle cx="22" cy="54" r="3" fill="#DC2626" />
                    <text x="33" y="124" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626">
                      量筒挂壁残留！
                    </text>
                  </>
                )}
                {methodInfo.residue !== 'cylinder' && (
                  <text x="33" y="124" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
                    量筒（凹液面底）
                  </text>
                )}
              </g>

              {/* Stone / Sample on Balance Pan */}
              <g transform="translate(358, 86)">
                <path d="M 8 68 Q 52 80 96 68 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.8" />
                <ellipse cx="52" cy="48" rx="28" ry="20" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
                {methodInfo.residue === 'stone' && (
                  <>
                    <circle cx="30" cy="36" r="4" fill="#DC2626" />
                    <circle cx="72" cy="40" r="4" fill="#DC2626" />
                    <circle cx="52" cy="64" r="4" fill="#DC2626" />
                    <text x="52" y="96" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626">
                      石块表面沾水！
                    </text>
                  </>
                )}
                {methodInfo.residue !== 'stone' && (
                  <text x="52" y="96" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
                    {method.startsWith('solid') ? '干石块上天平' : '天平称量'}
                  </text>
                )}
              </g>
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="text-sm font-bold text-slate-900">{methodInfo.title}</div>
              <div className={`px-3 py-2 rounded-lg border text-xs font-bold ${methodInfo.verdictClass}`}>
                结论：{methodInfo.verdict}
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 leading-relaxed">
                <RichMathText text={methodInfo.formula} />
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-sky-50/70 border border-sky-200/80 rounded-lg p-3 leading-relaxed">
              <RichMathText
                text={`**解题通法：**判断偏大偏小时，紧盯 $\\rho = \\frac{m}{V}$，先锁定**哪一个物理量准、哪一个被污染/少倒**，绝不靠猜！${methodInfo.tip}`}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {(Object.keys(METALS) as MetalKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setMetal(k)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      metal === k
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {METALS[k].name}球（{METALS[k].rho} g/cm³）
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-600">
                {isImpossible
                  ? '⚠ 体积小于实心最小体积（物理上不可能）'
                  : isSolid
                    ? '实心球（V空 = 0）'
                    : `空心球（空心体积 ${vHollow.toFixed(1)} cm³）`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-white rounded-lg border border-slate-200 p-4">
              <div className="sm:col-span-5 flex justify-center">
                <svg viewBox="0 0 180 180" className="w-40 h-40 select-none">
                  <circle
                    cx="90"
                    cy="90"
                    r={outerR}
                    fill={curMetal.color}
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                  {innerR > 1 && (
                    <circle
                      cx="90"
                      cy="90"
                      r={innerR}
                      fill="#E0F2FE"
                      stroke="#0284C7"
                      strokeWidth="1.8"
                      strokeDasharray="4 3"
                    />
                  )}
                  <text
                    x="90"
                    y="94"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={innerR > 18 ? '#0369A1' : '#FFFFFF'}
                  >
                    {isImpossible ? '数据超限' : isSolid ? '实心' : `空心 ${vHollow.toFixed(1)} cm³`}
                  </text>
                </svg>
              </div>

              <div className="sm:col-span-7 space-y-2 text-xs leading-relaxed">
                <div className="font-bold text-slate-900">三法同时判空心（推荐法①，直接得空心体积）：</div>
                <div className="bg-sky-50 border border-sky-200 rounded-lg p-2.5">
                  <RichMathText
                    text={`**① 比体积法（最推荐）：**$V_{\\text{实}} = \\frac{m}{\\rho_{\\text{材}}} = \\frac{${massG}}{${curMetal.rho}} = ${vSolid.toFixed(1)}\\,\\text{cm}^3$ ${isImpossible ? '$> V_{\\text{球}}$（不可能）' : isSolid ? '$= V_{\\text{球}}$（实心）' : `$< ${volTotal}\\,\\text{cm}^3$ → **空心**，$V_{\\text{空}} = ${vHollow.toFixed(1)}\\,\\text{cm}^3$`}`}
                  />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <RichMathText
                    text={`**② 比密度法：**$\\rho_{\\text{球}} = \\frac{${massG}}{${volTotal}} = ${rhoBall.toFixed(2)}\\,\\text{g/cm}^3$ ${isImpossible ? '$> \\rho_{\\text{材}}$' : isSolid ? '$= \\rho_{\\text{材}}$（实心）' : `$< ${curMetal.rho}\\,\\text{g/cm}^3$（空心）`}`}
                  />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <RichMathText
                    text={`**③ 比质量法：**若实心需 $m_{\\text{实}} = ${curMetal.rho} \\times ${volTotal} = ${mIfSolid.toFixed(1)}\\,\\text{g}$ ${isImpossible ? '$< m$' : isSolid ? '$= m$（实心）' : `$> ${massG}\\,\\text{g}$（空心）`}`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">金属球质量 m</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{massG} g</span>
                </div>
                <input
                  type="range"
                  min="27"
                  max="320"
                  step="1"
                  value={massG}
                  onChange={(e) => setMassG(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">金属球总体积 V总</span>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{volTotal} cm³</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="80"
                  step="1"
                  value={volTotal}
                  onChange={(e) => setVolTotal(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              {!isImpossible && !isSolid && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs space-y-1 text-emerald-950">
                  <div className="font-bold">压轴附加问：空心部分注满水</div>
                  <div>
                    注水质量：<strong className="font-mono">{waterMass.toFixed(1)} g</strong>
                  </div>
                  <div>
                    注水后总质量：<strong className="font-mono">{(massG + waterMass).toFixed(1)} g</strong>
                  </div>
                </div>
              )}
            </div>

            <div className="text-xs text-slate-600 bg-sky-50/70 border border-sky-200/80 rounded-lg p-3 leading-relaxed">
              <strong>大题得分提示：</strong>如果题目接下来还要问“空心体积多大”或“空心部分能装多少水/酒精”，第一步直接用<strong>比体积法</strong>最省时间！
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
