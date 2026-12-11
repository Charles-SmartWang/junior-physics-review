import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { MathFormula } from '../MathText';

export function LabMotionGraphs({ onlyTranslate = false }: { onlyTranslate?: boolean }) {
  const [tab, setTab] = useState<'st' | 'bridge' | 'drone' | 'translate'>(
    onlyTranslate ? 'translate' : 'st'
  );

  // Tab 1: FC Q18 s-t graph time slider (0..6s)
  const [stTime, setStTime] = useState(3.0);
  const sA = Math.min(60, 20 * stTime);
  const sYi = 10 * stTime;
  const sB = 5 * stTime;

  // Tab 4 (Patch New): Multi-stage s-t & v-t synchronized translation (0..11s)
  // 0..2s: accel a=5 m/s^2 -> v=5t (0->10), s=2.5t^2 (0->10)
  // 2..5s: uniform v=10 m/s -> s=10 + 10(t-2) (10->40)
  // 5..7s: rest v=0 -> s=40
  // 7..11s: reverse uniform v=-10 m/s -> s=40 - 10(t-7) (40->0)
  const [multiT, setMultiT] = useState(3.5);
  const [multiPlaying, setMultiPlaying] = useState(false);
  const multiRafRef = useRef<number | null>(null);
  const multiLastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!multiPlaying) {
      if (multiRafRef.current) cancelAnimationFrame(multiRafRef.current);
      multiLastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (multiLastRef.current === null) multiLastRef.current = now;
      const dt = (now - multiLastRef.current) / 1000;
      multiLastRef.current = now;
      setMultiT((prev) => {
        const next = prev + dt * 1.4;
        if (next >= 11) {
          setMultiPlaying(false);
          return 11;
        }
        return next;
      });
      multiRafRef.current = requestAnimationFrame(tick);
    };
    multiRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (multiRafRef.current) cancelAnimationFrame(multiRafRef.current);
    };
  }, [multiPlaying]);

  const getMultiState = (t: number) => {
    if (t <= 2) {
      return {
        stageIdx: 0,
        stageName: '阶段①：加速直线运动（0–2 s）',
        s: 2.5 * t * t,
        v: 5 * t,
        path: 2.5 * t * t,
        stDesc: '向上弯曲的曲线（斜率越来越大）',
        vtDesc: '过原点向上倾斜直线（速度均匀增大）',
      };
    }
    if (t <= 5) {
      const s = 10 + 10 * (t - 2);
      return {
        stageIdx: 1,
        stageName: '阶段②：正向匀速直线运动（2–5 s）',
        s,
        v: 10,
        path: s,
        stDesc: '向上倾斜的直线（斜率恒为 10 m/s）',
        vtDesc: '正半轴水平直线（速度恒为 +10 m/s）',
      };
    }
    if (t <= 7) {
      return {
        stageIdx: 2,
        stageName: '阶段③：静止状态（5–7 s）',
        s: 40,
        v: 0,
        path: 40,
        stDesc: '水平直线（位置锁定在 40 m 不变）',
        vtDesc: '紧贴时间轴水平线（速度 v = 0）',
      };
    }
    const s = Math.max(0, 40 - 10 * (t - 7));
    return {
      stageIdx: 3,
      stageName: '阶段④：反向匀速返回（7–11 s）',
      s,
      v: -10,
      path: 40 + (40 - s),
      stDesc: '向下倾斜的直线（回到起点 s = 0）',
      vtDesc: '负半轴水平直线（反向恒速 −10 m/s）',
    };
  };
  const multiNow = getMultiState(multiT);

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
      {!onlyTranslate && (
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {[
            { id: 'st', label: 's-t 图像联动（绵阳涪城第18题）' },
            { id: 'translate', label: '+ s-t / v-t 多段折线互译（新增）' },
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
      )}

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

      {tab === 'translate' && (
        <div className="space-y-4">
          {/* Controls bar + Live car track */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '① 加速 (1.2s)', t: 1.2 },
                  { label: '② 匀速 (3.5s)', t: 3.5 },
                  { label: '③ 静止 (6.0s)', t: 6.0 },
                  { label: '④ 反向匀速 (9.0s)', t: 9.0 },
                ].map((btn, i) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => {
                      setMultiPlaying(false);
                      setMultiT(btn.t);
                    }}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      multiNow.stageIdx === i
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (multiT >= 11) setMultiT(0);
                    setMultiPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  {multiPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {multiPlaying ? '暂停播放' : '全过程联动播放'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMultiPlaying(false);
                    setMultiT(0);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  复位
                </button>
              </div>
            </div>

            {/* Linear motion track */}
            <svg viewBox="0 0 640 62" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              <line x1="48" y1="38" x2="592" y2="38" stroke="#94A3B8" strokeWidth="3" />
              {[0, 10, 20, 30, 40].map((m) => {
                const x = 48 + (m / 40) * 544;
                return (
                  <g key={m}>
                    <line x1={x} y1="33" x2={x} y2="43" stroke="#475569" strokeWidth="1.5" />
                    <text x={x} y="55" textAnchor="middle" fontSize="10" fill="#64748B">
                      {m} m
                    </text>
                  </g>
                );
              })}
              {/* Moving car */}
              <g transform={`translate(${48 + (multiNow.s / 40) * 544 - 18}, 14)`}>
                <rect
                  x="0"
                  y="0"
                  width="36"
                  height="16"
                  rx="4"
                  fill={multiNow.v < 0 ? '#E11D48' : multiNow.v === 0 ? '#64748B' : '#0284C7'}
                />
                <circle cx="8" cy="17" r="3.5" fill="#0F172A" />
                <circle cx="28" cy="17" r="3.5" fill="#0F172A" />
              </g>
              <text
                x={48 + (multiNow.s / 40) * 544}
                y="10"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#0F172A"
              >
                {multiNow.v > 0 ? `→ ${multiNow.v.toFixed(1)} m/s` : multiNow.v < 0 ? `← ${Math.abs(multiNow.v).toFixed(1)} m/s` : '静止 0 m/s'}
              </text>
            </svg>

            {/* Dual synchronized graphs: Left s-t, Right v-t */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left: s-t graph */}
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="text-xs font-semibold text-slate-800 mb-1.5 flex justify-between">
                  <span><MathFormula latex="s\text{-}t" /> 图像（位置随时间变化）</span>
                  <span className="font-mono text-sky-700 tabular-nums">s = {multiNow.s.toFixed(1)} m</span>
                </div>
                <svg viewBox="0 0 320 205" className="w-full h-auto select-none">
                  {/* Stage bands */}
                  <rect x="42" y="24" width={(2 / 11) * 252} height="150" fill={multiNow.stageIdx === 0 ? '#E0F2FE' : '#F8FAFC'} />
                  <rect x={42 + (2 / 11) * 252} y="24" width={(3 / 11) * 252} height="150" fill={multiNow.stageIdx === 1 ? '#DCFCE7' : '#FFFFFF'} />
                  <rect x={42 + (5 / 11) * 252} y="24" width={(2 / 11) * 252} height="150" fill={multiNow.stageIdx === 2 ? '#FEF3C7' : '#F8FAFC'} />
                  <rect x={42 + (7 / 11) * 252} y="24" width={(4 / 11) * 252} height="150" fill={multiNow.stageIdx === 3 ? '#FFE4E6' : '#FFFFFF'} />

                  {/* Grid */}
                  {[0, 10, 20, 30, 40].map((val) => {
                    const y = 174 - (val / 40) * 144;
                    return (
                      <g key={val}>
                        <line x1="42" y1={y} x2="294" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                        <text x="35" y={y + 3.5} textAnchor="end" fontSize="10" fill="#64748B">{val}</text>
                      </g>
                    );
                  })}
                  {[0, 2, 5, 7, 11].map((tv) => {
                    const x = 42 + (tv / 11) * 252;
                    return (
                      <g key={tv}>
                        <line x1={x} y1="24" x2={x} y2="174" stroke="#CBD5E1" strokeDasharray="3 3" />
                        <text x={x} y="190" textAnchor="middle" fontSize="10" fill="#475569">{tv}</text>
                      </g>
                    );
                  })}

                  {/* Axes */}
                  <line x1="42" y1="174" x2="306" y2="174" stroke="#0F172A" strokeWidth="1.8" />
                  <line x1="42" y1="174" x2="42" y2="18" stroke="#0F172A" strokeWidth="1.8" />
                  <text x="308" y="177" fontSize="10.5" fontWeight="700" fill="#0F172A">t/s</text>
                  <text x="42" y="13" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">s/m</text>

                  {/* s-t curve: 0..2 quadratic (Q control at x=42+1/11*252, y=174), 2..5 line, 5..7 flat, 7..11 line down */}
                  <path
                    d={`M 42 174 Q ${42 + (1 / 11) * 252} 174 ${42 + (2 / 11) * 252} ${174 - (10 / 40) * 144} L ${42 + (5 / 11) * 252} ${174 - 144} L ${42 + (7 / 11) * 252} ${174 - 144} L ${42 + 252} 174`}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.8"
                  />

                  {/* Cursor */}
                  <line
                    x1={42 + (multiT / 11) * 252}
                    y1="24"
                    x2={42 + (multiT / 11) * 252}
                    y2="174"
                    stroke="#0F172A"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <circle
                    cx={42 + (multiT / 11) * 252}
                    cy={174 - (multiNow.s / 40) * 144}
                    r="5.5"
                    fill="#0284C7"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              {/* Right: v-t graph */}
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="text-xs font-semibold text-slate-800 mb-1.5 flex justify-between">
                  <span><MathFormula latex="v\text{-}t" /> 图像（速度随时间变化）</span>
                  <span className="font-mono text-rose-700 tabular-nums">v = {multiNow.v.toFixed(1)} m/s</span>
                </div>
                <svg viewBox="0 0 320 205" className="w-full h-auto select-none">
                  {/* Stage bands */}
                  <rect x="42" y="24" width={(2 / 11) * 252} height="150" fill={multiNow.stageIdx === 0 ? '#E0F2FE' : '#F8FAFC'} />
                  <rect x={42 + (2 / 11) * 252} y="24" width={(3 / 11) * 252} height="150" fill={multiNow.stageIdx === 1 ? '#DCFCE7' : '#FFFFFF'} />
                  <rect x={42 + (5 / 11) * 252} y="24" width={(2 / 11) * 252} height="150" fill={multiNow.stageIdx === 2 ? '#FEF3C7' : '#F8FAFC'} />
                  <rect x={42 + (7 / 11) * 252} y="24" width={(4 / 11) * 252} height="150" fill={multiNow.stageIdx === 3 ? '#FFE4E6' : '#FFFFFF'} />

                  {/* y(v) = 100 - (v / 10) * 60 */}
                  {[10, 5, 0, -5, -10].map((val) => {
                    const y = 100 - (val / 10) * 60;
                    return (
                      <g key={val}>
                        <line x1="42" y1={y} x2="294" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                        <text x="35" y={y + 3.5} textAnchor="end" fontSize="10" fill="#64748B">{val}</text>
                      </g>
                    );
                  })}
                  {[0, 2, 5, 7, 11].map((tv) => {
                    const x = 42 + (tv / 11) * 252;
                    return (
                      <g key={tv}>
                        <line x1={x} y1="24" x2={x} y2="174" stroke="#CBD5E1" strokeDasharray="3 3" />
                        <text x={x} y="190" textAnchor="middle" fontSize="10" fill="#475569">{tv}</text>
                      </g>
                    );
                  })}

                  {/* Axes (v=0 at y=100) */}
                  <line x1="42" y1="100" x2="306" y2="100" stroke="#0F172A" strokeWidth="1.8" />
                  <line x1="42" y1="176" x2="42" y2="18" stroke="#0F172A" strokeWidth="1.8" />
                  <text x="308" y="103" fontSize="10.5" fontWeight="700" fill="#0F172A">t/s</text>
                  <text x="42" y="13" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">v/(m·s⁻¹)</text>

                  {/* v-t segments */}
                  <line x1="42" y1="100" x2={42 + (2 / 11) * 252} y2="40" stroke="#E11D48" strokeWidth="2.8" />
                  <line x1={42 + (2 / 11) * 252} y1="40" x2={42 + (5 / 11) * 252} y2="40" stroke="#E11D48" strokeWidth="2.8" />
                  <line x1={42 + (5 / 11) * 252} y1="100" x2={42 + (7 / 11) * 252} y2="100" stroke="#E11D48" strokeWidth="3.2" />
                  <line x1={42 + (7 / 11) * 252} y1="160" x2={42 + 252} y2="160" stroke="#E11D48" strokeWidth="2.8" />

                  {/* Cursor */}
                  <line
                    x1={42 + (multiT / 11) * 252}
                    y1="24"
                    x2={42 + (multiT / 11) * 252}
                    y2="174"
                    stroke="#0F172A"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <circle
                    cx={42 + (multiT / 11) * 252}
                    cy={100 - (multiNow.v / 10) * 60}
                    r="5.5"
                    fill="#E11D48"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>

            {/* Scrubber & Stage Translator */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span>拖动时刻 <MathFormula latex="t" /> 对比左右两图对应关系</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    t = {multiT.toFixed(1)} s · 累计总路程 {multiNow.path.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="11"
                  step="0.1"
                  value={multiT}
                  onChange={(e) => {
                    setMultiPlaying(false);
                    setMultiT(parseFloat(e.target.value));
                  }}
                  className="w-full lab-slider"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs bg-white border border-slate-200 rounded-lg p-3.5">
                <div>
                  <div className="text-slate-500">当前运动状态</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{multiNow.stageName}</div>
                </div>
                <div>
                  <div className="text-sky-700 font-medium"><MathFormula latex="s\text{-}t" /> 图特征</div>
                  <div className="text-slate-700 mt-0.5">{multiNow.stDesc}</div>
                </div>
                <div>
                  <div className="text-rose-700 font-medium"><MathFormula latex="v\text{-}t" /> 图特征</div>
                  <div className="text-slate-700 mt-0.5">{multiNow.vtDesc}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
