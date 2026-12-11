import { useState } from 'react';
import { MathFormula } from '../MathText';

export function LabMotionGraphs() {
  const [tab, setTab] = useState<'st' | 'bridge' | 'drone'>('st');

  // Tab 1: FC Q18 s-t graph time slider (0..6s)
  const [stTime, setStTime] = useState(3.0);
  const sA = Math.min(60, 20 * stTime);
  const sYi = 10 * stTime;
  const sB = 5 * stTime;

  // Tab 2: LS Q29 Bus crossing bridge (Bridge 102m, Bus 12m, v = 5 m/s)
  const [bridgeMode, setBridgeMode] = useState<'onBridge' | 'fullPass' | 'meet'>('onBridge');
  const [bridgeProgress, setBridgeProgress] = useState(0.5);

  const Lbridge = 102;
  const Lbus = 12;
  const vBus = 5;
  const distOnBridge = Lbridge - Lbus; // 90m -> 18s
  const distFullPass = Lbridge + Lbus; // 114m -> 22.8s

  // Tab 3: FC Q31 Drone h-t graph (0..120s)
  const [droneTime, setDroneTime] = useState(55);
  const getDroneHeight = (t: number) => {
    if (t <= 35) return 51 * (t / 35);
    if (t <= 80) return 51;
    return 51 * (1 - (t - 80) / 40);
  };
  const droneH = getDroneHeight(droneTime);
  const dronePhase =
    droneTime < 35
      ? '竖直升空阶段（0–35 s，上升 51 m）'
      : droneTime <= 80
        ? '高空悬停监测阶段（35–80 s，高度 51 m，速度为 0 但时间照算！）'
        : '竖直降落阶段（80–120 s，下降 51 m，总路程 102 m）';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'st', label: 's-t 图像联动（绵阳涪城第18题）' },
          { id: 'bridge', label: '大巴过桥与错车（凉山州第29题）' },
          { id: 'drone', label: '无人机监测 h-t 图（绵阳涪城第31题）' },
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

      {tab === 'st' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <svg viewBox="0 0 460 270" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Grid lines */}
              {[0, 15, 30, 45, 60].map((s) => {
                const y = 230 - (s / 60) * 180;
                return (
                  <g key={s}>
                    <line x1="56" y1={y} x2="416" y2={y} stroke="#E2E8F0" strokeDasharray="4 4" />
                    <text x="46" y={y + 4} textAnchor="end" fontSize="11" fill="#475569">
                      {s}
                    </text>
                  </g>
                );
              })}
              {[0, 1, 2, 3, 4, 5, 6].map((t) => {
                const x = 56 + t * 60;
                return (
                  <g key={t}>
                    <line x1={x} y1="50" x2={x} y2="230" stroke="#E2E8F0" strokeDasharray="4 4" />
                    <text x={x} y="248" textAnchor="middle" fontSize="11" fill="#475569">
                      {t}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1="56" y1="230" x2="432" y2="230" stroke="#0F172A" strokeWidth="2" />
              <line x1="56" y1="230" x2="56" y2="34" stroke="#0F172A" strokeWidth="2" />
              <text x="436" y="234" fontSize="12" fontWeight="600" fill="#0F172A">t/s</text>
              <text x="56" y="24" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">s/m</text>

              {/* Line a (20m/s, 0->3s) */}
              <line x1="56" y1="230" x2="236" y2="50" stroke="#94A3B8" strokeWidth="2.5" />
              <text x="242" y="48" fontSize="12" fontWeight="700" fill="#64748B">a (20 m/s)</text>

              {/* Line 乙 (10m/s, 0->6s) */}
              <line x1="56" y1="230" x2="416" y2="50" stroke="#0284C7" strokeWidth="3" />
              <text x="390" y="44" fontSize="12" fontWeight="700" fill="#0284C7">乙 (10 m/s)</text>

              {/* Line b / 甲 (5m/s, 0->6s) */}
              <line x1="56" y1="230" x2="416" y2="140" stroke="#E11D48" strokeWidth="3" />
              <text x="418" y="136" textAnchor="end" fontSize="12" fontWeight="700" fill="#E11D48">b=甲 (5 m/s)</text>

              {/* Current time vertical indicator */}
              <line
                x1={56 + stTime * 60}
                y1="50"
                x2={56 + stTime * 60}
                y2="230"
                stroke="#0F172A"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {/* Delta s bracket between 乙 and b */}
              <line
                x1={56 + stTime * 60}
                y1={230 - (sYi / 60) * 180}
                x2={56 + stTime * 60}
                y2={230 - (sB / 60) * 180}
                stroke="#059669"
                strokeWidth="4"
              />
              <circle cx={56 + stTime * 60} cy={230 - (sYi / 60) * 180} r="5" fill="#0284C7" />
              <circle cx={56 + stTime * 60} cy={230 - (sB / 60) * 180} r="5" fill="#E11D48" />
              {stTime <= 3 && (
                <circle cx={56 + stTime * 60} cy={230 - (sA / 60) * 180} r="4" fill="#64748B" />
              )}
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">拖动时刻 t</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{stTime.toFixed(1)} s</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="6"
                  step="0.2"
                  value={stTime}
                  onChange={(e) => setStTime(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">斜率越大速度越快</span>
                  <MathFormula latex="v_a > v_{\text{乙}} > v_b" className="text-slate-900" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sky-700 font-medium">乙车路程 <MathFormula latex="s_{\text{乙}}" /></span>
                  <span className="font-mono font-bold tabular-nums">{sYi.toFixed(1)} m</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-rose-700 font-medium">甲车（<MathFormula latex="b" />）路程 <MathFormula latex="s_{\text{甲}}" /></span>
                  <span className="font-mono font-bold tabular-nums">{sB.toFixed(1)} m</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-emerald-800 font-semibold">两车实时间距 <MathFormula latex="\Delta s" /></span>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {(sYi - sB).toFixed(1)} m
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStTime(3.0)}
                className="w-full py-2 px-3 text-sm font-medium bg-sky-600 text-white hover:bg-sky-700 rounded-lg cursor-pointer"
              >
                定位真题关键时刻：t = 3.0 s（Δs = 15.0 m）
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">解题关键：</strong>以乙为参照物甲向西运动 ⇒ 甲比乙慢 ⇒ 甲选图线 <MathFormula latex="b" />（<MathFormula latex="5\,\text{m/s}" />）。两车间距{' '}
              <MathFormula latex="\Delta s = (10 - 5)t = 15\,\text{m} \Rightarrow t = 3\,\text{s}" />。
            </p>
          </div>
        </div>
      )}

      {tab === 'bridge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'onBridge', label: '完全在桥上（L桥 − L车 = 90 m）' },
                { id: 'fullPass', label: '完全通过桥（L桥 + L车 = 114 m）' },
                { id: 'meet', label: '与对向校车错车（1.5 s）' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setBridgeMode(m.id as typeof bridgeMode);
                    setBridgeProgress(0);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    bridgeMode === m.id
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <svg viewBox="0 0 640 210" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Water */}
              <rect x="110" y="150" width="420" height="50" fill="#E0F2FE" />
              {/* Bridge piers & deck (102m mapped to x=120..528 => 4px per meter) */}
              <rect x="120" y="130" width="408" height="16" fill="#64748B" />
              <rect x="140" y="146" width="20" height="54" fill="#475569" />
              <rect x="488" y="146" width="20" height="54" fill="#475569" />
              {/* Approaches */}
              <rect x="0" y="130" width="120" height="16" fill="#CBD5E1" />
              <rect x="528" y="130" width="112" height="16" fill="#CBD5E1" />

              {/* Bridge markers */}
              <line x1="120" y1="70" x2="120" y2="148" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="4 3" />
              <line x1="528" y1="70" x2="528" y2="148" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="324" y="176" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0369A1">
                桥长 L桥 = 102 m
              </text>

              {bridgeMode !== 'meet' ? (
                (() => {
                  const busPx = Lbus * 4; // 48px
                  const startTailX = bridgeMode === 'onBridge' ? 120 : 120 - busPx;
                  const endTailX = bridgeMode === 'onBridge' ? 528 - busPx : 528;
                  const curTailX = startTailX + (endTailX - startTailX) * bridgeProgress;
                  return (
                    <>
                      <rect x={curTailX} y="96" width={busPx} height="32" rx="4" fill="#0284C7" />
                      <text x={curTailX + busPx / 2} y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFF">
                        大巴
                      </text>
                      {/* Travel arrow of bus front */}
                      <line
                        x1={startTailX + busPx}
                        y1="56"
                        x2={curTailX + busPx}
                        y2="56"
                        stroke="#E11D48"
                        strokeWidth="3"
                      />
                      <text x="320" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#E11D48">
                        车头已行驶路程：
                        {(
                          (bridgeMode === 'onBridge' ? distOnBridge : distFullPass) *
                          bridgeProgress
                        ).toFixed(1)}{' '}
                        m（总需 {bridgeMode === 'onBridge' ? '90 m / 18 s' : '114 m / 22.8 s'}）
                      </text>
                    </>
                  );
                })()
              ) : (
                (() => {
                  const busPx = 72; // enlarged for clarity
                  const travel = 12 * bridgeProgress; // 0..12m relative
                  const bus1Shift = (5 / 8) * travel * 6;
                  const bus2Shift = (3 / 8) * travel * 6;
                  const x1 = 248 + bus1Shift;
                  const x2 = 320 - bus2Shift;
                  return (
                    <>
                      <rect x={x1} y="78" width={busPx} height="28" rx="4" fill="#0284C7" />
                      <text x={x1 + busPx / 2} y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFF">
                        大巴 5m/s →
                      </text>
                      <rect x={x2} y="108" width={busPx} height="28" rx="4" fill="#D97706" />
                      <text x={x2 + busPx / 2} y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFF">
                        ← 校车 3m/s
                      </text>
                      <text x="320" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
                        相向相对速度 v相对 = 5 + 3 = 8 m/s · 相对位移 {travel.toFixed(1)} m · 用时 {(travel / 8).toFixed(2)} s
                      </text>
                    </>
                  );
                })()
              )}
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">拖动大巴行驶进度</span>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">
                    {Math.round(bridgeProgress * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={bridgeProgress}
                  onChange={(e) => setBridgeProgress(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-2 leading-relaxed">
                <div>
                  <span className="font-semibold text-slate-900">① 求车速：</span>
                  通过桥头 <MathFormula latex="A" /> 灯路程 = 车长 <MathFormula latex="12\,\text{m}" />，
                  <MathFormula latex="v = \dfrac{12\,\text{m}}{2.4\,\text{s}} = 5\,\text{m/s}" className="text-sky-800" />。
                </div>
                <div>
                  <span className="font-semibold text-slate-900">② 求桥长：</span>
                  完全在桥上 <MathFormula latex="s = 5 \times 18 = 90\,\text{m}" />，故{' '}
                  <MathFormula latex="L_{\text{桥}} = 90 + 12 = 102\,\text{m}" className="text-sky-800" />。
                </div>
                <div>
                  <span className="font-semibold text-slate-900">③ 对比完全通过：</span>
                  <MathFormula latex="s = L_{\text{桥}} + L_{\text{车}} = 114\,\text{m}" />，需{' '}
                  <MathFormula latex={`${(distFullPass / vBus).toFixed(1)}\\,\\text{s}`} />。
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'drone' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <svg viewBox="0 0 460 250" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Axes */}
              <line x1="56" y1="210" x2="430" y2="210" stroke="#0F172A" strokeWidth="2" />
              <line x1="56" y1="210" x2="56" y2="30" stroke="#0F172A" strokeWidth="2" />
              <text x="434" y="214" fontSize="12" fontWeight="600" fill="#0F172A">t/s</text>
              <text x="56" y="22" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">h/m</text>

              {/* Dashed guides for h=51m, t=35, 80, 120 */}
              <line x1="56" y1="74" x2="296" y2="74" stroke="#0284C7" strokeDasharray="4 4" />
              <text x="48" y="78" textAnchor="end" fontSize="12" fontWeight="700" fill="#0284C7">51</text>

              {[
                { t: 35, x: 56 + (35 / 120) * 360 },
                { t: 80, x: 56 + (80 / 120) * 360 },
                { t: 120, x: 416 },
              ].map((pt) => (
                <g key={pt.t}>
                  <line x1={pt.x} y1="74" x2={pt.x} y2="210" stroke="#94A3B8" strokeDasharray="4 4" />
                  <text x={pt.x} y="228" textAnchor="middle" fontSize="11" fill="#475569">
                    {pt.t}
                  </text>
                </g>
              ))}

              {/* h-t curve */}
              <path
                d={`M 56 210 Q 115 170 ${56 + (35 / 120) * 360} 74 L ${56 + (80 / 120) * 360} 74 Q 355 95 416 210`}
                fill="none"
                stroke="#BE185D"
                strokeWidth="3"
              />

              {/* Current dot */}
              <circle
                cx={56 + (droneTime / 120) * 360}
                cy={210 - (droneH / 51) * 136}
                r="6"
                fill="#0284C7"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">拖动监测时刻 t</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{droneTime} s</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="120"
                  step="1"
                  value={droneTime}
                  onChange={(e) => setDroneTime(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-2.5 leading-relaxed">
                <div className="font-semibold text-sky-900">{dronePhase}</div>
                <div className="text-slate-700">
                  ① 超声波测悬停高度：
                  <MathFormula latex="h = \dfrac{1}{2}v_{\text{声}}t = \dfrac{1}{2} \times 340 \times 0.3 = 51\,\text{m}" />
                </div>
                <div className="text-slate-700">
                  ② 全程平均速度（<strong className="text-rose-700">悬停 45 s 照算！</strong>）：
                  <MathFormula latex="v = \dfrac{51 + 51}{120} = 0.85\,\text{m/s}" className="text-rose-700" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
