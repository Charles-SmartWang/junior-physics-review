import { useState } from 'react';
import { RichMathText } from '../MathText';

type TabMode = 'balance' | 'mv-graph';
type BalancePreset = 'standard' | 'swapped' | 'zero-offset' | 'worn' | 'rusty';
type MaterialKey = 'oil' | 'water' | 'aluminum' | 'iron';

const MATERIALS: Record<MaterialKey, { name: string; rho: number; color: string }> = {
  oil: { name: '食用油', rho: 0.8, color: '#D97706' },
  water: { name: '纯水', rho: 1.0, color: '#0284C7' },
  aluminum: { name: '铝块', rho: 2.7, color: '#475569' },
  iron: { name: '铁块', rho: 7.9, color: '#DC2626' },
};

export function LabBalanceDensity() {
  const [tab, setTab] = useState<TabMode>('balance');
  const [preset, setPreset] = useState<BalancePreset>('standard');

  // Tab 2: m-V Graph
  const [mat, setMat] = useState<MaterialKey>('water');
  const [hasBeaker, setHasBeaker] = useState(true);
  const [vol, setVol] = useState(30); // cm³

  const beakerMass = hasBeaker ? 20 : 0; // g
  const curMat = MATERIALS[mat];
  const pureMass = curMat.rho * vol;
  const totalMass = beakerMass + pureMass;

  // Balance preset calculations
  const balanceInfo = (() => {
    switch (preset) {
      case 'standard':
        return {
          title: '规范操作：左物右码',
          leftLabel: '待测物体',
          rightLabel: '20g + 5g',
          riderG: 2.4,
          trueMass: '27.4 g',
          readMass: '27.4 g',
          verdict: '准确无误差',
          verdictColor: 'text-emerald-700',
          formula: '$m_{\\text{物}} = m_{\\text{码}} + m_{\\text{游}} = 25\\,\\text{g} + 2.4\\,\\text{g} = 27.4\\,\\text{g}$',
          note: '游码必须读左侧边缘所对刻度线！分度值 0.2 g。',
        };
      case 'swapped':
        return {
          title: '左码右物放反了！',
          leftLabel: '20g + 5g 砝码',
          rightLabel: '待测物体',
          riderG: 2.4,
          trueMass: '22.6 g',
          readMass: '27.4 g（若误相加）',
          verdict: '按常规读会偏大（须改用相减！）',
          verdictColor: 'text-rose-700',
          formula: '$m_{\\text{左}} = m_{\\text{右}} + m_{\\text{游}} \\Rightarrow 25 = m_{\\text{物}} + 2.4 \\Rightarrow m_{\\text{物}} = 22.6\\,\\text{g}$',
          note: '万能等式永远是：左盘质量 = 右盘质量 + 游码示数！',
        };
      case 'zero-offset':
        return {
          title: '调平前游码未归零（停在 0.4 g）',
          leftLabel: '待测物体',
          rightLabel: '20g + 5g',
          riderG: 2.8,
          trueMass: '27.4 g',
          readMass: '27.8 g',
          verdict: '测量结果偏大（多了初始 0.4 g）',
          verdictColor: 'text-rose-700',
          formula: '$m_{\\text{真}} = 27.8\\,\\text{g} - 0.4\\,\\text{g} = 27.4\\,\\text{g}$',
          note: '游码原本在 0.4 g 处就已调平，多读进了初始刻度，故结果偏大。',
        };
      case 'worn':
        return {
          title: '砝码磨损缺角（标 25 g 实重 24.5 g）',
          leftLabel: '待测物体',
          rightLabel: '磨损砝码(标25g)',
          riderG: 2.9,
          trueMass: '27.4 g',
          readMass: '27.9 g',
          verdict: '测量结果偏大',
          verdictColor: 'text-rose-700',
          formula: '砝码变轻 → 需向右多移游码补足 → 读数 $25 + 2.9 = 27.9\\,\\text{g} > 27.4\\,\\text{g}$',
          note: '口诀：“磨大锈小”——砝码磨损质量偏大，砝码生锈质量偏小！',
        };
      case 'rusty':
        return {
          title: '砝码生锈沾泥（标 25 g 实重 25.6 g）',
          leftLabel: '待测物体',
          rightLabel: '生锈砝码(标25g)',
          riderG: 1.8,
          trueMass: '27.4 g',
          readMass: '26.8 g',
          verdict: '测量结果偏小',
          verdictColor: 'text-amber-700',
          formula: '砝码变重 → 游码向左少移即平衡 → 读数 $25 + 1.8 = 26.8\\,\\text{g} < 27.4\\,\\text{g}$',
          note: '口诀：“磨大锈小”——生锈/沾泥使砝码实际变重，测得质量偏小。',
        };
    }
  })();

  // SVG m-V graph scaling: V in 0..50 cm³, m in 0..160 g (for water/oil/Al) or 0..420 g (if iron)
  const maxM = mat === 'iron' ? 420 : 160;
  const gX = (v: number) => 62 + (v / 50) * 380;
  const gY = (m: number) => 222 - (m / maxM) * 184;

  // Rider SVG position (0..5 g mapped to x = 100..400)
  const riderX = 100 + (balanceInfo.riderG / 5) * 300;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('balance')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
            tab === 'balance'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          实验一：托盘天平读数与 5 大误差方向诊断器
        </button>
        <button
          type="button"
          onClick={() => setTab('mv-graph')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
            tab === 'mv-graph'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          实验二：m-V 图像斜率与“含烧杯纵截距”拆雷台
        </button>
      </div>

      {tab === 'balance' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'standard', label: '① 规范左物右码' },
                  { id: 'swapped', label: '② 左码右物放反' },
                  { id: 'zero-offset', label: '③ 游码未归零' },
                  { id: 'worn', label: '④ 砝码磨损' },
                  { id: 'rusty', label: '⑤ 砝码生锈' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreset(p.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    preset === p.id
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <svg
              viewBox="0 0 500 252"
              className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              {/* Balance Stand & Beam */}
              <polygon points="236,158 264,158 256,82 244,82" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
              <rect x="200" y="156" width="100" height="12" rx="4" fill="#64748B" />
              <line x1="110" y1="84" x2="390" y2="84" stroke="#334155" strokeWidth="4" strokeLinecap="round" />

              {/* Pointer centered */}
              <line x1="250" y1="84" x2="250" y2="40" stroke="#DC2626" strokeWidth="2" />
              <path d="M 225 46 Q 250 32 275 46" fill="none" stroke="#64748B" strokeWidth="1.5" />
              <line x1="250" y1="36" x2="250" y2="48" stroke="#0F172A" strokeWidth="1.5" />

              {/* Left Pan */}
              <line x1="125" y1="84" x2="125" y2="126" stroke="#64748B" strokeWidth="1.5" />
              <path d="M 85 126 Q 125 138 165 126 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
              {preset === 'swapped' ? (
                <g>
                  <rect x="103" y="96" width="22" height="30" rx="3" fill="#94A3B8" stroke="#334155" />
                  <rect x="130" y="106" width="16" height="20" rx="2" fill="#94A3B8" stroke="#334155" />
                </g>
              ) : (
                <rect x="106" y="94" width="38" height="32" rx="5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
              )}
              <text x="125" y="148" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                左盘：{balanceInfo.leftLabel}
              </text>

              {/* Right Pan */}
              <line x1="375" y1="84" x2="375" y2="126" stroke="#64748B" strokeWidth="1.5" />
              <path d="M 335 126 Q 375 138 415 126 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
              {preset === 'swapped' ? (
                <rect x="356" y="94" width="38" height="32" rx="5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
              ) : (
                <g>
                  <rect
                    x="353"
                    y="96"
                    width="22"
                    height="30"
                    rx="3"
                    fill={preset === 'rusty' ? '#B45309' : '#94A3B8'}
                    stroke="#334155"
                  />
                  {preset === 'worn' && <polygon points="375,96 367,96 375,104" fill="#FFFFFF" />}
                  <rect
                    x="380"
                    y="106"
                    width="16"
                    height="20"
                    rx="2"
                    fill={preset === 'rusty' ? '#B45309' : '#94A3B8'}
                    stroke="#334155"
                  />
                </g>
              )}
              <text x="375" y="148" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                右盘：{balanceInfo.rightLabel}
              </text>

              {/* Magnified Rider Scale (0..5 g, step 0.2 g) */}
              <rect x="78" y="182" width="344" height="54" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
              <line x1="100" y1="204" x2="400" y2="204" stroke="#78350F" strokeWidth="1.5" />
              {Array.from({ length: 26 }, (_, i) => {
                const gVal = i * 0.2;
                const x = 100 + (gVal / 5) * 300;
                const isMajor = i % 5 === 0;
                return (
                  <g key={i}>
                    <line
                      x1={x}
                      y1="204"
                      x2={x}
                      y2={isMajor ? 220 : 213}
                      stroke="#78350F"
                      strokeWidth={isMajor ? 1.6 : 1}
                    />
                    {isMajor && (
                      <text x={x} y="232" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#78350F">
                        {gVal}g
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Rider Block (left edge aligns at riderX!) */}
              <rect
                x={riderX}
                y="188"
                width="18"
                height="16"
                rx="3"
                fill="#0284C7"
                stroke="#0369A1"
                strokeWidth="1.5"
              />
              {/* Left-edge indicator */}
              <line x1={riderX} y1="176" x2={riderX} y2="220" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x={riderX} y="173" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626">
                左边缘读数：{balanceInfo.riderG.toFixed(1)} g
              </text>
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="text-sm font-bold text-slate-900">{balanceInfo.title}</div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1.5">
                <div>
                  物体真实质量：<strong className="font-mono text-slate-900">{balanceInfo.trueMass}</strong>
                </div>
                <div>
                  当前读出数值：<strong className="font-mono text-sky-800">{balanceInfo.readMass}</strong>
                </div>
                <div>
                  误差判定：<strong className={balanceInfo.verdictColor}>{balanceInfo.verdict}</strong>
                </div>
              </div>

              <div className="bg-sky-50/70 border border-sky-200/80 rounded-lg p-3 text-xs text-slate-800 leading-relaxed">
                <div className="font-semibold text-sky-900 mb-1">推算式：</div>
                <RichMathText text={balanceInfo.formula} />
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5 leading-relaxed">
              <strong>阅卷提醒：</strong>{balanceInfo.note}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(MATERIALS) as MaterialKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMat(key)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      mat === key
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {MATERIALS[key].name} ({MATERIALS[key].rho})
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasBeaker}
                  onChange={(e) => setHasBeaker(e.target.checked)}
                  className="accent-rose-600"
                />
                含空烧杯质量 m₀ = 20 g（纵截距）
              </label>
            </div>

            <svg
              viewBox="0 0 490 256"
              className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              {/* Grid */}
              {[10, 20, 30, 40, 50].map((v) => (
                <g key={v}>
                  <line x1={gX(v)} y1="34" x2={gX(v)} y2="222" stroke="#E2E8F0" />
                  <text x={gX(v)} y="238" textAnchor="middle" fontSize="10" fill="#64748B">
                    {v}
                  </text>
                </g>
              ))}
              {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
                const mv = Math.round(maxM * f);
                return (
                  <g key={i}>
                    <line x1="62" y1={gY(mv)} x2="442" y2={gY(mv)} stroke="#E2E8F0" />
                    <text x="54" y={gY(mv) + 3.5} textAnchor="end" fontSize="10" fill="#64748B">
                      {mv}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1="62" y1="222" x2="458" y2="222" stroke="#0F172A" strokeWidth="1.6" />
              <line x1="62" y1="222" x2="62" y2="22" stroke="#0F172A" strokeWidth="1.6" />
              <text x="462" y="226" fontSize="10.5" fontWeight="600" fill="#0F172A">V/cm³</text>
              <text x="62" y="16" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F172A">m/g</text>

              {/* Water reference line */}
              <line
                x1={gX(0)}
                y1={gY(0)}
                x2={gX(50)}
                y2={gY(50)}
                stroke="#94A3B8"
                strokeWidth="1.4"
                strokeDasharray="5 4"
              />
              <text x={gX(48)} y={gY(50) + 12} textAnchor="end" fontSize="9.5" fill="#64748B">
                纯水参考线 (1.0)
              </text>

              {/* Active m-V Line */}
              <line
                x1={gX(0)}
                y1={gY(beakerMass)}
                x2={gX(50)}
                y2={gY(beakerMass + curMat.rho * 50)}
                stroke={curMat.color}
                strokeWidth="2.6"
              />

              {/* Intercept highlight */}
              {hasBeaker && (
                <g>
                  <circle cx={gX(0)} cy={gY(beakerMass)} r="4.5" fill="#DC2626" />
                  <text x={gX(0) + 8} y={gY(beakerMass) - 5} fontSize="10.5" fontWeight="700" fill="#DC2626">
                    纵截距 m₀ = 20 g（空烧杯）
                  </text>
                </g>
              )}

              {/* Probe point */}
              <line
                x1={gX(vol)}
                y1={gY(totalMass)}
                x2={gX(vol)}
                y2="222"
                stroke="#059669"
                strokeDasharray="3 3"
              />
              <line
                x1="62"
                y1={gY(totalMass)}
                x2={gX(vol)}
                y2={gY(totalMass)}
                stroke="#059669"
                strokeDasharray="3 3"
              />
              <circle cx={gX(vol)} cy={gY(totalMass)} r="5" fill="#059669" />
              <text
                x={Math.min(395, gX(vol) + 8)}
                y={Math.max(38, gY(totalMass) - 8)}
                fontSize="10.5"
                fontWeight="700"
                fill="#047857"
              >
                ({vol} cm³, {totalMass.toFixed(1)} g)
              </text>
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">调节体积 V</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{vol} cm³</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="50"
                  step="5"
                  value={vol}
                  onChange={(e) => setVol(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1.5 leading-relaxed">
                <div className="text-emerald-800 font-semibold">
                  <RichMathText
                    text={`✓ 正确算法：$\\rho = \\frac{m_{\\text{总}} - m_0}{V} = \\frac{${totalMass.toFixed(1)} - ${beakerMass}}{${vol}} = ${curMat.rho.toFixed(1)}\\,\\text{g/cm}^3$`}
                  />
                </div>
                {hasBeaker && (
                  <div className="text-rose-700">
                    <RichMathText
                      text={`✕ 常见错算：直接用 $\\frac{m_{\\text{总}}}{V} = \\frac{${totalMass.toFixed(1)}}{${vol}} = ${(totalMass / vol).toFixed(2)}\\,\\text{g/cm}^3$（忘记减烧杯质量！）`}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-sky-50/70 border border-sky-200/80 rounded-lg p-3 leading-relaxed">
              <RichMathText text="**真题铁律（绵阳涪城 / 成都西昌）：**看到 $m\\text{-}V$ 图像不过原点，先读 $V = 0$ 时的纵截距得容器质量 $m_0$，再用 $\\Delta m / \\Delta V$ 求密度！" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
