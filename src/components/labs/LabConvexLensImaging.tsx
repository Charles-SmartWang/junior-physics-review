import { useState } from 'react';
import { RichMathText } from '../MathText';

type TabMode = 'bench' | 'uv-curve';
type CurveMode = 'single-ls' | 'dual-fc';

export function LabConvexLensImaging() {
  const [tab, setTab] = useState<TabMode>('bench');

  // Tab 1: Optical Bench (f = 10 cm)
  const f = 10;
  const [u, setU] = useState(25); // cm, 4..40
  const [blockUpperHalf, setBlockUpperHalf] = useState(false);
  const [candleShort, setCandleShort] = useState(false);

  // Tab 2: v-u curve explorer
  const [curveMode, setCurveMode] = useState<CurveMode>('dual-fc');
  const [probeU, setProbeU] = useState(20); // cm

  const isAtFocus = Math.abs(u - f) < 0.25;
  const isReal = u > f + 0.25;
  const isVirtual = u < f - 0.25;
  const vRaw = isAtFocus ? Infinity : (u * f) / (u - f);
  const mag = isAtFocus ? Infinity : Math.abs(vRaw / u);

  // SVG Bench coordinates: lens fixed at x = 250, axis at y = 136, scale = 5.2 px/cm
  const lensX = 250;
  const axisY = 136;
  const scale = 5.2;
  const objX = lensX - u * scale;
  const baseObjH = candleShort ? 22 : 38;
  const objTopY = axisY - baseObjH;

  // Image coordinates
  const rawImgX = isAtFocus ? 480 : lensX + vRaw * scale;
  const imgXClamped = Math.max(24, Math.min(476, rawImgX));
  const rawImgH = isAtFocus ? 38 : baseObjH * mag;
  const imgHClamped = Math.min(82, rawImgH);
  const imgTopY = isReal ? axisY + imgHClamped : axisY - imgHClamped;
  const isImgOffBench = isReal && rawImgX > 476;
  const isVirtualOffLeft = isVirtual && rawImgX < 24;

  // Compute exact ray intersections at x = 476 when real image is off-bench
  const slopeCenter = (axisY - objTopY) / (lensX - objX); // > 0
  const centerEndX = isReal ? Math.min(476, rawImgX) : 476;
  const centerEndY = axisY + slopeCenter * (centerEndX - lensX);

  const rightFX = lensX + f * scale;
  const leftFX = lensX - f * scale;
  const right2FX = lensX + 2 * f * scale;
  const left2FX = lensX - 2 * f * scale;

  // Parallel ray hits lens at (lensX, objTopY), then passes through rightF (rightFX, axisY)
  const slopeParallelOut = (axisY - objTopY) / (rightFX - lensX);
  const parallelEndX = isReal ? Math.min(476, rawImgX) : 476;
  const parallelEndY = objTopY + slopeParallelOut * (parallelEndX - lensX);

  // Lower-half ray through leftF (for u > f) or hitting lower lens at y = axisY + 26
  const lowerHitY = axisY + 26;
  const lowerSlopeOut = isAtFocus
    ? (axisY - objTopY) / (rightFX - lensX)
    : isReal
      ? (axisY + rawImgH - lowerHitY) / (rawImgX - lensX)
      : (lowerHitY - (axisY - rawImgH)) / (lensX - rawImgX);
  const lowerEndX = isReal ? Math.min(476, rawImgX) : 476;
  const lowerEndY = lowerHitY + lowerSlopeOut * (lowerEndX - lensX);

  const imagingSummary = (() => {
    if (isAtFocus) {
      return {
        zone: 'u = f（焦点处）',
        nature: '不成像（折射后成平行光束）',
        app: '手电筒、探照灯平行光源',
      };
    }
    if (u > 2 * f + 0.25) {
      return {
        zone: 'u > 2f（二倍焦距以外）',
        nature: '倒立、缩小的实像（f < v < 2f）',
        app: '照相机、摄像头、人眼视网膜',
      };
    }
    if (Math.abs(u - 2 * f) <= 0.25) {
      return {
        zone: 'u = 2f（二倍焦距处）',
        nature: '倒立、等大的实像（v = 2f）',
        app: '实验室测焦距（u = v = 2f）、物像最小距离 4f',
      };
    }
    if (u > f) {
      return {
        zone: 'f < u < 2f（一二倍焦距之间）',
        nature: '倒立、放大的实像（v > 2f）',
        app: '投影仪、幻灯机、电影放映机',
      };
    }
    return {
      zone: 'u < f（一倍焦距以内）',
      nature: '正立、放大的虚像（物像同侧）',
      app: '放大镜（物远像远像变大）',
    };
  })();

  const canSwapReversible = isReal && vRaw >= 10.5 && vRaw <= 40;

  // Tab 2 helpers: plot v vs u for 0..60 cm
  const plotX = (cm: number) => 56 + (cm / 60) * 390;
  const plotY = (cm: number) => 228 - (cm / 60) * 192;

  const buildCurvePath = (focal: number) => {
    const pts: string[] = [];
    for (let uu = focal + 2.5; uu <= 60; uu += 0.8) {
      const vv = (uu * focal) / (uu - focal);
      if (vv <= 60 && vv >= 0) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${plotX(uu).toFixed(1)} ${plotY(vv).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('bench')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
            tab === 'bench'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          实验一：动态光具座（含遮半透镜 / 蜡烛烧短 / 光路可逆）
        </button>
        <button
          type="button"
          onClick={() => setTab('uv-curve')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
            tab === 'uv-curve'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          实验二：v-u 图像测焦距母题（凉山 Q8 / 涪城 Q28）
        </button>
      </div>

      {tab === 'bench' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: '照相机 (u=28)', val: 28 },
                { label: '测焦距 (u=2f=20)', val: 20 },
                { label: '投影仪 (u=15)', val: 15 },
                { label: '焦点 (u=f=10)', val: 10 },
                { label: '放大镜 (u=6.5)', val: 6.5 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setU(preset.val)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                    Math.abs(u - preset.val) < 0.3
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <svg
              viewBox="0 0 500 266"
              className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              {/* Optical Axis */}
              <line x1="16" y1={axisY} x2="484" y2={axisY} stroke="#CBD5E1" strokeDasharray="5 4" />

              {/* Bench Ruler Scale */}
              <line x1="20" y1="242" x2="480" y2="242" stroke="#64748B" strokeWidth="1.5" />
              {[-40, -30, -20, -10, 0, 10, 20, 30, 40].map((cm) => {
                const tx = lensX + cm * scale;
                const benchCm = 50 + cm;
                return (
                  <g key={cm}>
                    <line x1={tx} y1="237" x2={tx} y2="246" stroke="#64748B" strokeWidth="1.2" />
                    <text x={tx} y="258" textAnchor="middle" fontSize="9.5" fill="#64748B">
                      {benchCm}
                    </text>
                  </g>
                );
              })}

              {/* 2F and F markers */}
              {[
                { x: left2FX, lbl: '2F' },
                { x: leftFX, lbl: 'F' },
                { x: rightFX, lbl: 'F' },
                { x: right2FX, lbl: '2F' },
              ].map((pt, idx) => (
                <g key={idx}>
                  <circle cx={pt.x} cy={axisY} r="3" fill="#0F172A" />
                  <text x={pt.x} y={axisY + 14} textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
                    {pt.lbl}
                  </text>
                </g>
              ))}

              {/* Convex Lens */}
              <path
                d={`M ${lensX} 44 Q ${lensX + 16} ${axisY} ${lensX} 228 Q ${lensX - 16} ${axisY} ${lensX} 44 Z`}
                fill="#E0F2FE"
                stroke="#0284C7"
                strokeWidth="2"
              />
              <text x={lensX} y="34" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369A1">
                凸透镜 (f = 10 cm)
              </text>

              {/* Optional opaque cardboard blocking upper half */}
              {blockUpperHalf && (
                <g>
                  <rect
                    x={lensX - 18}
                    y="40"
                    width="14"
                    height={axisY - 40}
                    rx="2"
                    fill="#334155"
                    opacity="0.92"
                  />
                  <text x={lensX - 24} y="62" textAnchor="end" fontSize="10" fontWeight="700" fill="#DC2626">
                    纸板遮住上半部
                  </text>
                </g>
              )}

              {/* Ray 1: Parallel to axis (blocked if upper half covered) */}
              <line
                x1={objX}
                y1={objTopY}
                x2={blockUpperHalf ? lensX - 18 : lensX}
                y2={objTopY}
                stroke="#EA580C"
                strokeWidth="1.8"
              />
              {!blockUpperHalf && (
                <line
                  x1={lensX}
                  y1={objTopY}
                  x2={parallelEndX}
                  y2={parallelEndY}
                  stroke="#EA580C"
                  strokeWidth="1.8"
                />
              )}

              {/* Ray 2: Through Optical Center O */}
              <line x1={objX} y1={objTopY} x2={centerEndX} y2={centerEndY} stroke="#0284C7" strokeWidth="1.8" />

              {/* Ray 3: Lower-half ray proving image stays complete when upper half is blocked */}
              <line x1={objX} y1={objTopY} x2={lensX} y2={lowerHitY} stroke="#059669" strokeWidth="1.5" opacity="0.85" />
              <line x1={lensX} y1={lowerHitY} x2={lowerEndX} y2={lowerEndY} stroke="#059669" strokeWidth="1.5" opacity="0.85" />

              {/* Virtual ray dashed extensions when u < f */}
              {isVirtual && !isVirtualOffLeft && (
                <g>
                  {!blockUpperHalf && (
                    <line
                      x1={imgXClamped}
                      y1={imgTopY}
                      x2={lensX}
                      y2={objTopY}
                      stroke="#EA580C"
                      strokeWidth="1.3"
                      strokeDasharray="4 3"
                    />
                  )}
                  <line
                    x1={imgXClamped}
                    y1={imgTopY}
                    x2={objX}
                    y2={objTopY}
                    stroke="#0284C7"
                    strokeWidth="1.3"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={imgXClamped}
                    y1={imgTopY}
                    x2={lensX}
                    y2={lowerHitY}
                    stroke="#059669"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                </g>
              )}

              {/* Candle (Object) */}
              <g>
                <rect
                  x={objX - 4}
                  y={objTopY + 12}
                  width="8"
                  height={Math.max(8, baseObjH - 12)}
                  rx="1.5"
                  fill="#E2E8F0"
                  stroke="#475569"
                  strokeWidth="1.3"
                />
                <path
                  d={`M ${objX} ${objTopY} Q ${objX + 6} ${objTopY + 7} ${objX} ${objTopY + 13} Q ${objX - 6} ${objTopY + 7} ${objX} ${objTopY} Z`}
                  fill="#F97316"
                  stroke="#C2410C"
                  strokeWidth="1"
                />
                <text x={objX} y={axisY + 28} textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F172A">
                  蜡烛
                </text>
              </g>

              {/* Real Image & Screen */}
              {isReal && !isImgOffBench && (
                <g opacity={blockUpperHalf ? 0.55 : 0.96}>
                  <rect
                    x={imgXClamped}
                    y="48"
                    width="7"
                    height="176"
                    rx="1.5"
                    fill="#F1F5F9"
                    stroke="#64748B"
                    strokeWidth="1.2"
                  />
                  {/* Inverted candle image */}
                  <line
                    x1={imgXClamped + 3.5}
                    y1={axisY}
                    x2={imgXClamped + 3.5}
                    y2={imgTopY - 8}
                    stroke="#475569"
                    strokeWidth="4"
                  />
                  <path
                    d={`M ${imgXClamped + 3.5} ${imgTopY} Q ${imgXClamped + 8.5} ${imgTopY - 6} ${imgXClamped + 3.5} ${imgTopY - 12} Q ${imgXClamped - 1.5} ${imgTopY - 6} ${imgXClamped + 3.5} ${imgTopY} Z`}
                    fill="#F97316"
                    stroke="#C2410C"
                    strokeWidth="1"
                  />
                  <text x={imgXClamped + 3} y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">
                    {blockUpperHalf ? '完整实像（变暗）' : '清晰倒立实像'}
                  </text>
                </g>
              )}

              {isImgOffBench && (
                <text x="472" y="64" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#DC2626">
                  像距 v = {vRaw.toFixed(1)} cm → 超出右侧光具座！
                </text>
              )}

              {/* Virtual Image on Left */}
              {isVirtual && (
                <g opacity={blockUpperHalf ? 0.48 : 0.85}>
                  {!isVirtualOffLeft ? (
                    <>
                      <line
                        x1={imgXClamped}
                        y1={axisY}
                        x2={imgXClamped}
                        y2={imgTopY + 12}
                        stroke="#0284C7"
                        strokeWidth="4"
                        strokeDasharray="3 2"
                      />
                      <path
                        d={`M ${imgXClamped} ${imgTopY} Q ${imgXClamped + 7} ${imgTopY + 8} ${imgXClamped} ${imgTopY + 14} Q ${imgXClamped - 7} ${imgTopY + 8} ${imgXClamped} ${imgTopY} Z`}
                        fill="#FB923C"
                        stroke="#EA580C"
                        strokeDasharray="2 1"
                      />
                      <text x={imgXClamped} y={Math.max(20, imgTopY - 6)} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">
                        正立放大虚像
                      </text>
                    </>
                  ) : (
                    <text x="24" y="34" fontSize="10" fontWeight="700" fill="#0369A1">
                      ← 正立极大虚像（|v| = {Math.abs(vRaw).toFixed(1)} cm）
                    </text>
                  )}
                  <text x="468" y="102" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#0F172A">
                    人眼在右侧透过透镜观察
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">物距 u（f = 10 cm）</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{u.toFixed(1)} cm</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="40"
                  step="0.5"
                  value={u}
                  onChange={(e) => setU(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1.5">
                <div className="font-semibold text-sky-800">{imagingSummary.zone}</div>
                <div>
                  成像性质：<strong>{imagingSummary.nature}</strong>
                </div>
                <div className="tabular-nums">
                  {isAtFocus ? (
                    '像距 v → ∞（平行光不成像）'
                  ) : (
                    <>
                      像距 <strong className="font-mono">{Math.abs(vRaw).toFixed(1)} cm</strong>
                      {isReal ? `（物像总距 ${(u + vRaw).toFixed(1)} cm）` : '（虚像在同侧）'}
                      {' · '}放大率 <strong className="font-mono">{mag.toFixed(2)}×</strong>
                    </>
                  )}
                </div>
                <div>
                  典型应用：<strong className="text-emerald-700">{imagingSummary.app}</strong>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={blockUpperHalf}
                    onChange={(e) => setBlockUpperHalf(e.target.checked)}
                    className="accent-rose-600"
                  />
                  <span>
                    <strong>遮住透镜上半部分</strong>（验证：像仍完整但变暗）
                  </span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={candleShort}
                    onChange={(e) => setCandleShort(e.target.checked)}
                    className="accent-amber-600"
                  />
                  <span>
                    <strong>蜡烛烧短</strong>（观察实像位置如何移动）
                  </span>
                </label>
                <button
                  type="button"
                  disabled={!canSwapReversible}
                  onClick={() => {
                    if (canSwapReversible) setU(Math.round(vRaw * 2) / 2);
                  }}
                  className="w-full px-3 py-1.5 text-xs font-medium rounded-lg border border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  光路可逆：一键互换物距与像距（u ↔ v）
                </button>
              </div>
            </div>

            {candleShort ? (
              <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5 leading-relaxed">
                <strong>蜡烛烧短规律：</strong>实像随过光心光线向<strong>上方</strong>偏移（图示实像中心上抬），重新居中可：蜡烛向上移 / 透镜向下移 / 光屏向上移！
              </div>
            ) : (
              <div className="text-xs text-slate-600 bg-sky-50/70 border border-sky-200/80 rounded-lg p-2.5 leading-relaxed">
                <strong>铁律口诀：</strong>一倍焦距分虚实，二倍焦距分大小；成实像时<strong>物近像远像变大</strong>，物像最小距离为 <strong>4f = 40 cm</strong>。
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setCurveMode('dual-fc');
                  setProbeU(20);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  curveMode === 'dual-fc'
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                双透镜对比：涪城 Q28 (f_A=20 cm, f_B=10 cm)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurveMode('single-ls');
                  setProbeU(30);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  curveMode === 'single-ls'
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                单透镜读图：凉山 Q8 (f=15 cm)
              </button>
            </div>

            <svg
              viewBox="0 0 490 264"
              className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              {/* Grid */}
              {[10, 20, 30, 40, 50, 60].map((val) => (
                <g key={val}>
                  <line x1={plotX(val)} y1="36" x2={plotX(val)} y2="228" stroke="#E2E8F0" strokeWidth="1" />
                  <line x1="56" y1={plotY(val)} x2="446" y2={plotY(val)} stroke="#E2E8F0" strokeWidth="1" />
                  <text x={plotX(val)} y="244" textAnchor="middle" fontSize="10" fill="#64748B">
                    {val}
                  </text>
                  <text x="48" y={plotY(val) + 3.5} textAnchor="end" fontSize="10" fill="#64748B">
                    {val}
                  </text>
                </g>
              ))}

              {/* Axes */}
              <line x1="56" y1="228" x2="462" y2="228" stroke="#0F172A" strokeWidth="1.6" />
              <line x1="56" y1="228" x2="56" y2="22" stroke="#0F172A" strokeWidth="1.6" />
              <text x="466" y="232" fontSize="11" fontWeight="600" fill="#0F172A">u/cm</text>
              <text x="56" y="16" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">v/cm</text>

              {/* Diagonal u = v */}
              <line
                x1={plotX(0)}
                y1={plotY(0)}
                x2={plotX(60)}
                y2={plotY(60)}
                stroke="#94A3B8"
                strokeWidth="1.3"
                strokeDasharray="5 4"
              />
              <text x={plotX(52)} y={plotY(55)} fontSize="10" fill="#64748B">
                u = v = 2f 参考线
              </text>

              {/* Curves */}
              {curveMode === 'dual-fc' ? (
                <>
                  <path d={buildCurvePath(20)} fill="none" stroke="#0284C7" strokeWidth="2.4" />
                  <path d={buildCurvePath(10)} fill="none" stroke="#EA580C" strokeWidth="2.4" />
                  <circle cx={plotX(40)} cy={plotY(40)} r="4.5" fill="#0284C7" />
                  <text x={plotX(40) + 6} y={plotY(40) - 6} fontSize="10.5" fontWeight="700" fill="#0369A1">
                    A: (40,40) → f_A=20
                  </text>
                  <circle cx={plotX(20)} cy={plotY(20)} r="4.5" fill="#EA580C" />
                  <text x={plotX(20) + 6} y={plotY(20) + 14} fontSize="10.5" fontWeight="700" fill="#C2410C">
                    B: (20,20) → f_B=10
                  </text>
                </>
              ) : (
                <>
                  <path d={buildCurvePath(15)} fill="none" stroke="#0284C7" strokeWidth="2.6" />
                  <circle cx={plotX(30)} cy={plotY(30)} r="5" fill="#DC2626" />
                  <line
                    x1={plotX(30)}
                    y1={plotY(30)}
                    x2={plotX(30)}
                    y2="228"
                    stroke="#DC2626"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1="56"
                    y1={plotY(30)}
                    x2={plotX(30)}
                    y2={plotY(30)}
                    stroke="#DC2626"
                    strokeDasharray="4 3"
                  />
                  <text x={plotX(30) + 7} y={plotY(30) - 6} fontSize="10.5" fontWeight="700" fill="#DC2626">
                    (30, 30) → 2f=30 → f=15 cm
                  </text>
                </>
              )}

              {/* Probe Vertical Line */}
              <line
                x1={plotX(probeU)}
                y1="36"
                x2={plotX(probeU)}
                y2="228"
                stroke="#059669"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">拖动探针物距 u</span>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{probeU} cm</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="55"
                  step="1"
                  value={probeU}
                  onChange={(e) => setProbeU(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-2 leading-relaxed">
                {curveMode === 'dual-fc' ? (
                  <>
                    <div className="font-semibold text-slate-900">同物距 u = {probeU} cm 对比：</div>
                    <div>
                      <span className="text-sky-700 font-semibold">透镜 A (f=20 cm)：</span>
                      {probeU > 20
                        ? `v = ${((probeU * 20) / (probeU - 20)).toFixed(1)} cm（${probeU > 40 ? '缩小实像' : probeU === 40 ? '等大实像' : '放大实像'}）`
                        : probeU === 20
                          ? 'u = f 不成像'
                          : 'u < f 成正立放大虚像'}
                    </div>
                    <div>
                      <span className="text-orange-700 font-semibold">透镜 B (f=10 cm)：</span>
                      {`v = ${((probeU * 10) / (probeU - 10)).toFixed(1)} cm（${probeU > 20 ? '缩小实像' : probeU === 20 ? '等大实像' : '放大实像'}）`}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-semibold text-slate-900">透镜 (f = 15 cm) 在 u = {probeU} cm：</div>
                    <div>
                      {probeU > 15
                        ? `像距 v = ${((probeU * 15) / (probeU - 15)).toFixed(1)} cm，成倒立、${probeU > 30 ? '缩小' : probeU === 30 ? '等大' : '放大'}实像。`
                        : 'u = f = 15 cm，折射成平行光不成像！'}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-sky-50/70 border border-sky-200/80 rounded-lg p-3 leading-relaxed">
              <RichMathText text="**秒杀技巧：**看 $v\\text{-}u$ 图像先找==横纵坐标相等的点 $(2f, 2f)$==！曲线越靠右上角，焦距 $f$ 越大，对光的会聚本领越弱。" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
