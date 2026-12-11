import { useState } from 'react';

interface PhaseArrow {
  id: string;
  name: string;
  from: string;
  to: string;
  heat: '吸热' | '放热';
  examples: string;
}

const PHASE_ARROWS: PhaseArrow[] = [
  { id: 'melt', name: '熔化', from: '固态', to: '液态', heat: '吸热', examples: '冰雪消融、吃冰棒降温、海波受热变成液态' },
  { id: 'freeze', name: '凝固', from: '液态', to: '固态', heat: '放热', examples: '水结冰、非遗打铁花冷却成铁粒、北方菜窖放水防菜冻坏、屋檐冰溜子' },
  { id: 'vaporize', name: '汽化', from: '液态', to: '气态', heat: '吸热', examples: '湿衣服晾干（蒸发）、水烧开（沸腾）、氯乙烷喷雾止痛、酒精擦身降温' },
  { id: 'condense', name: '液化', from: '气态', to: '液态', heat: '放热', examples: '露、雾、所有可见“白气”、镜片起雾、压缩体积制液化石油气/灭火器' },
  { id: 'sublimate', name: '升华', from: '固态', to: '气态', heat: '吸热', examples: '樟脑丸变小、冬天结冰衣服变干、干冰制冷消失、钨丝变细、碘受热变碘蒸气' },
  { id: 'deposit', name: '凝华', from: '气态', to: '固态', heat: '放热', examples: '霜、雪、雾凇（树挂）、北方寒冬玻璃内侧冰花、白炽灯内壁发黑' },
];

export function LabMeltingPhase() {
  const [tab, setTab] = useState<'triangle' | 'curve'>('triangle');
  const [selectedArrow, setSelectedArrow] = useState<string>('melt');

  // Tab 2: Curve mode: LS Q15 crystal freezing (-2℃) vs Crystal/Amorphous melting
  const [curveMode, setCurveMode] = useState<'ls-freeze' | 'melt-compare'>('ls-freeze');
  const [timeMin, setTimeMin] = useState(15);

  const activePhase = PHASE_ARROWS.find((p) => p.id === selectedArrow) || PHASE_ARROWS[0];

  // LS Q15 Crystal Solidification: (0, 4) -> (10, -2) -> (20, -2) -> (30, -4)
  const getFreezeTemp = (t: number) => {
    if (t <= 10) return 4 - 0.6 * t;
    if (t <= 20) return -2;
    return -2 - 0.2 * (t - 20);
  };
  const freezeT = getFreezeTemp(timeMin);
  const freezeState =
    timeMin < 10 ? '液态（放热降温）' : timeMin <= 20 ? '固液共存态（持续放热，温度锁定 -2 ℃ 不变！）' : '固态（放热降温）';

  // Melt compare: 0..12 min
  const meltTime = Math.min(12, Math.round((timeMin / 30) * 12 * 10) / 10);
  const getIceTemp = (t: number) => {
    if (t <= 3) return -6 + 2 * t;
    if (t <= 8) return 0;
    return (t - 8) * 2.5;
  };
  const getWaxTemp = (t: number) => -6 + 1.45 * t;
  const iceT = getIceTemp(meltTime);
  const waxT = getWaxTemp(meltTime);
  const iceState =
    meltTime < 3 ? '纯固态（吸热升温）' : meltTime <= 8 ? '固液共存态（吸热但温度锁死 0 ℃）' : '纯液态（吸热升温）';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('triangle')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'triangle' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          物态变化六向三角全景图（红吸蓝放）
        </button>
        <button
          type="button"
          onClick={() => setTab('curve')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'curve' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          晶体凝固（凉山州第15题）& 熔化曲线台
        </button>
      </div>

      {tab === 'triangle' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center">
            <svg viewBox="0 0 480 265" className="w-full max-w-[460px] h-auto bg-white rounded-lg border border-slate-200 select-none">
              <defs>
                <marker id="arr-red" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M 0 0 L 8 4 L 0 8 z" fill="#DC2626" />
                </marker>
                <marker id="arr-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M 0 0 L 8 4 L 0 8 z" fill="#0284C7" />
                </marker>
              </defs>

              {/* State Nodes: Solid (bottom-left), Liquid (bottom-right), Gas (top) */}
              <g transform="translate(240, 46)">
                <rect x="-46" y="-22" width="92" height="44" rx="10" fill="#F1F5F9" stroke="#334155" strokeWidth="2" />
                <text x="0" y="6" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0F172A">气态</text>
              </g>
              <g transform="translate(88, 214)">
                <rect x="-46" y="-22" width="92" height="44" rx="10" fill="#F1F5F9" stroke="#334155" strokeWidth="2" />
                <text x="0" y="6" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0F172A">固态</text>
              </g>
              <g transform="translate(392, 214)">
                <rect x="-46" y="-22" width="92" height="44" rx="10" fill="#F1F5F9" stroke="#334155" strokeWidth="2" />
                <text x="0" y="6" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0F172A">液态</text>
              </g>

              {/* Bottom arrows: Solid <-> Liquid */}
              <g className="cursor-pointer" onClick={() => setSelectedArrow('melt')}>
                <line x1="142" y1="204" x2="336" y2="204" stroke="#DC2626" strokeWidth={selectedArrow === 'melt' ? 4 : 2.5} markerEnd="url(#arr-red)" />
                <text x="240" y="196" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#DC2626">熔化（吸热）</text>
              </g>
              <g className="cursor-pointer" onClick={() => setSelectedArrow('freeze')}>
                <line x1="336" y1="224" x2="142" y2="224" stroke="#0284C7" strokeWidth={selectedArrow === 'freeze' ? 4 : 2.5} markerEnd="url(#arr-blue)" />
                <text x="240" y="244" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0284C7">凝固（放热）</text>
              </g>

              {/* Left arrows: Solid <-> Gas */}
              <g className="cursor-pointer" onClick={() => setSelectedArrow('sublimate')}>
                <line x1="94" y1="184" x2="202" y2="68" stroke="#DC2626" strokeWidth={selectedArrow === 'sublimate' ? 4 : 2.5} markerEnd="url(#arr-red)" />
                <text x="120" y="114" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#DC2626">升华（吸热）</text>
              </g>
              <g className="cursor-pointer" onClick={() => setSelectedArrow('deposit')}>
                <line x1="218" y1="78" x2="112" y2="192" stroke="#0284C7" strokeWidth={selectedArrow === 'deposit' ? 4 : 2.5} markerEnd="url(#arr-blue)" />
                <text x="180" y="148" textAnchor="start" fontSize="12.5" fontWeight="700" fill="#0284C7">凝华（放热）</text>
              </g>

              {/* Right arrows: Liquid <-> Gas */}
              <g className="cursor-pointer" onClick={() => setSelectedArrow('vaporize')}>
                <line x1="386" y1="184" x2="278" y2="68" stroke="#DC2626" strokeWidth={selectedArrow === 'vaporize' ? 4 : 2.5} markerEnd="url(#arr-red)" />
                <text x="360" y="114" textAnchor="start" fontSize="12.5" fontWeight="700" fill="#DC2626">汽化（吸热）</text>
              </g>
              <g className="cursor-pointer" onClick={() => setSelectedArrow('condense')}>
                <line x1="262" y1="78" x2="368" y2="192" stroke="#0284C7" strokeWidth={selectedArrow === 'condense' ? 4 : 2.5} markerEnd="url(#arr-blue)" />
                <text x="300" y="148" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#0284C7">液化（放热）</text>
              </g>
            </svg>
            <div className="text-xs text-slate-500 mt-2">
              点击图中任意箭头或右侧按钮查看定义、吸放热与高频期末实例
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-3 gap-1.5">
              {PHASE_ARROWS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedArrow(p.id)}
                  className={`py-2 px-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    selectedArrow === p.id
                      ? p.heat === '吸热'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div
              className={`rounded-xl p-4 border space-y-2.5 flex-1 ${
                activePhase.heat === '吸热'
                  ? 'bg-rose-50/70 border-rose-200'
                  : 'bg-sky-50/70 border-sky-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-slate-900">{activePhase.name}</span>
                <span
                  className={`text-sm font-bold ${
                    activePhase.heat === '吸热' ? 'text-rose-700' : 'text-sky-700'
                  }`}
                >
                  {activePhase.from} → {activePhase.to} · {activePhase.heat}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                <strong>必背实例：</strong>
                {activePhase.examples}
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'curve' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCurveMode('ls-freeze');
                  setTimeMin(15);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  curveMode === 'ls-freeze'
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                凉山州第 15 题：晶体凝固（-2 ℃ 水平段）
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurveMode('melt-compare');
                  setTimeMin(14);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  curveMode === 'melt-compare'
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                晶体（冰）vs 非晶体（石蜡）熔化对比
              </button>
            </div>

            {curveMode === 'ls-freeze' ? (
              <svg viewBox="0 0 460 245" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
                {/* Axes: y=0℃ at y=120, scale 18px per deg (-4..5 => y=192..30) */}
                <line x1="56" y1="120" x2="430" y2="120" stroke="#0F172A" strokeWidth="1.8" />
                <line x1="56" y1="220" x2="56" y2="26" stroke="#0F172A" strokeWidth="1.8" />
                <text x="434" y="124" fontSize="11" fontWeight="600" fill="#0F172A">t/min</text>
                <text x="56" y="18" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">温度/℃</text>

                {[-4, -2, 0, 2, 4].map((deg) => {
                  const y = 120 - deg * 18;
                  return (
                    <g key={deg}>
                      <line x1="56" y1={y} x2="416" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                      <text x="48" y={y + 4} textAnchor="end" fontSize="11" fill="#475569">{deg}</text>
                    </g>
                  );
                })}
                {[0, 5, 10, 15, 20, 25, 30].map((m) => {
                  const x = 56 + (m / 30) * 360;
                  return (
                    <g key={m}>
                      <line x1={x} y1="116" x2={x} y2="124" stroke="#0F172A" />
                      <text x={x} y="138" textAnchor="middle" fontSize="10.5" fill="#475569">{m}</text>
                    </g>
                  );
                })}

                {/* Highlight horizontal segment 10..20 */}
                <rect x={56 + 120} y="150" width="120" height="14" fill="#DBEAFE" opacity="0.8" />
                <path
                  d="M 56 48 L 176 156 L 296 156 L 416 192"
                  fill="none"
                  stroke="#BE185D"
                  strokeWidth="3"
                />
                <text x="236" y="176" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">
                  水平凝固段：10–20 min（持续 10 min）
                </text>

                {/* Active dot */}
                <circle
                  cx={56 + (timeMin / 30) * 360}
                  cy={120 - freezeT * 18}
                  r="6"
                  fill="#0284C7"
                  stroke="#FFF"
                  strokeWidth="2"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 460 245" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
                {/* y=0℃ at y=150, scale 10px per deg (-6..12) */}
                <line x1="56" y1="150" x2="430" y2="150" stroke="#0F172A" strokeWidth="1.8" />
                <line x1="56" y1="220" x2="56" y2="24" stroke="#0F172A" strokeWidth="1.8" />
                <text x="434" y="154" fontSize="11" fontWeight="600" fill="#0F172A">t/min</text>
                <text x="56" y="18" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">温度/℃</text>

                {[-5, 0, 5, 10].map((deg) => {
                  const y = 150 - deg * 10;
                  return (
                    <g key={deg}>
                      <line x1="56" y1={y} x2="416" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                      <text x="48" y={y + 4} textAnchor="end" fontSize="11" fill="#475569">{deg}</text>
                    </g>
                  );
                })}

                {/* Ice (Crystal): (0,-6) -> (3,0) -> (8,0) -> (12,10) */}
                <path
                  d="M 56 210 L 146 150 L 296 150 L 416 50"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="3"
                />
                <text x="346" y="54" fontSize="11.5" fontWeight="700" fill="#0284C7">晶体（冰：0℃水平段）</text>

                {/* Wax (Amorphous): smooth curve */}
                <path
                  d="M 56 210 Q 220 142 416 36"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2.8"
                  strokeDasharray="6 3"
                />
                <text x="150" y="96" fontSize="11.5" fontWeight="700" fill="#B45309">非晶体（石蜡：持续升温无水平段）</text>

                <circle
                  cx={56 + (meltTime / 12) * 360}
                  cy={150 - iceT * 10}
                  r="6"
                  fill="#0284C7"
                  stroke="#FFF"
                  strokeWidth="2"
                />
                <circle
                  cx={56 + (meltTime / 12) * 360}
                  cy={150 - waxT * 10}
                  r="5"
                  fill="#D97706"
                  stroke="#FFF"
                  strokeWidth="2"
                />
              </svg>
            )}
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">拖动时间轴观察状态变化</span>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">
                    {curveMode === 'ls-freeze' ? `${timeMin} min` : `${meltTime.toFixed(1)} min`}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="1"
                  value={timeMin}
                  onChange={(e) => setTimeMin(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-2">
                {curveMode === 'ls-freeze' ? (
                  <>
                    <div>当前温度：<strong className="font-mono text-rose-700">{freezeT.toFixed(1)} ℃</strong></div>
                    <div>物质状态：<strong className="text-sky-800">{freezeState}</strong></div>
                    <div className="text-xs text-slate-600 pt-1 border-t border-slate-200">
                      凝固点为 -2 ℃，持续时间 20 − 10 = 10 min，证明该固体是晶体（可能为盐水冰）。
                    </div>
                  </>
                ) : (
                  <>
                    <div>晶体（冰）：<strong className="font-mono text-sky-700">{iceT.toFixed(1)} ℃</strong> · {iceState}</div>
                    <div>非晶体（石蜡）：<strong className="font-mono text-amber-700">{waxT.toFixed(1)} ℃</strong> · 持续变软升温</div>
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
