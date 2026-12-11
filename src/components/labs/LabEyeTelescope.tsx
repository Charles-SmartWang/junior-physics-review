import { useState } from 'react';
import { RichMathText } from '../MathText';

type TabMode = 'eye' | 'telescope';
type EyeState = 'normal' | 'myopia' | 'hyperopia';

export function LabEyeTelescope() {
  const [tab, setTab] = useState<TabMode>('eye');

  // Tab 1: Eye & Glasses
  const [eyeState, setEyeState] = useState<EyeState>('myopia');
  const [wearGlasses, setWearGlasses] = useState(false);
  const [focalCm, setFocalCm] = useState(25); // cm -> 400 degree

  // Tab 2: DIY Kepler Telescope (f_obj = 20 cm, f_eye = 10 cm)
  const fObj = 20;
  const fEye = 10;
  const [targetPreset, setTargetPreset] = useState(100); // 100 = infinity, down to 60 cm

  const diopter = Math.round(10000 / focalCm);

  // Eye SVG focus coordinates: cornea/lens at x = 230, retina at x = 420
  const eyeLensX = 230;
  const retinaX = 420;
  const cy = 128;
  const glassX = 155;

  const focusX = (() => {
    if (eyeState === 'normal') return retinaX;
    if (wearGlasses) return retinaX;
    return eyeState === 'myopia' ? 355 : 462;
  })();

  // Telescope calculations: treat slider value >= 200 as infinity
  const isInfinity = targetPreset >= 200;
  const v1 = isInfinity ? fObj : (targetPreset * fObj) / (targetPreset - fObj);
  const tubeLength = v1 + fEye; // cm
  const deltaTube = tubeLength - (fObj + fEye);

  // Telescope SVG coordinates: objLens at x = 130, scale = 8.5 px/cm
  const objLensX = 125;
  const tScale = 8.4;
  const realImgX = objLensX + v1 * tScale;
  const eyePieceX = objLensX + tubeLength * tScale;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('eye')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
            tab === 'eye'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          实验一：近视 / 远视眼球成像与眼镜矫正
        </button>
        <button
          type="button"
          onClick={() => setTab('telescope')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
            tab === 'telescope'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          实验二：5.5 跨学科自制望远镜调焦（看近拉长）
        </button>
      </div>

      {tab === 'eye' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'normal', label: '正常眼' },
                    { id: 'myopia', label: '近视眼（像在视网膜前）' },
                    { id: 'hyperopia', label: '远视眼（像在视网膜后）' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setEyeState(m.id);
                      if (m.id === 'normal') setWearGlasses(false);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      eyeState === m.id
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {eyeState !== 'normal' && (
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wearGlasses}
                    onChange={(e) => setWearGlasses(e.target.checked)}
                    className="accent-emerald-600"
                  />
                  配戴{eyeState === 'myopia' ? '凹透镜（近视镜）' : '凸透镜（远视镜）'}
                </label>
              )}
            </div>

            <svg
              viewBox="0 0 500 256"
              className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              {/* Optical Axis */}
              <line x1="20" y1={cy} x2="480" y2={cy} stroke="#CBD5E1" strokeDasharray="5 4" />

              {/* Eyeball contour */}
              <ellipse
                cx="322"
                cy={cy}
                rx="98"
                ry="82"
                fill="#F8FAFC"
                stroke="#334155"
                strokeWidth="2.2"
              />
              {/* Retina arc highlight */}
              <path
                d={`M 412 ${cy - 44} Q 426 ${cy} 412 ${cy + 44}`}
                fill="none"
                stroke="#059669"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <text x="434" y={cy - 44} fontSize="10.5" fontWeight="700" fill="#047857">
                视网膜
              </text>

              {/* Crystalline Lens (thicker for myopia, thinner for hyperopia) */}
              <ellipse
                cx={eyeLensX}
                cy={cy}
                rx={eyeState === 'myopia' ? 14 : eyeState === 'hyperopia' ? 7 : 10}
                ry="44"
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="1.8"
              />
              <text x={eyeLensX} y={cy + 62} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0369A1">
                晶状体{eyeState === 'myopia' ? '（太厚）' : eyeState === 'hyperopia' ? '（太薄）' : ''}
              </text>

              {/* Glasses lens if worn */}
              {wearGlasses && eyeState === 'myopia' && (
                <g>
                  <path
                    d={`M ${glassX - 8} 74 L ${glassX + 8} 74 Q ${glassX + 1} ${cy} ${glassX + 8} 182 L ${glassX - 8} 182 Q ${glassX - 1} ${cy} ${glassX - 8} 74 Z`}
                    fill="#DCFCE7"
                    stroke="#059669"
                    strokeWidth="1.8"
                  />
                  <text x={glassX} y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
                    凹透镜（先发散）
                  </text>
                </g>
              )}
              {wearGlasses && eyeState === 'hyperopia' && (
                <g>
                  <path
                    d={`M ${glassX} 74 Q ${glassX + 13} ${cy} ${glassX} 182 Q ${glassX - 13} ${cy} ${glassX} 74 Z`}
                    fill="#DCFCE7"
                    stroke="#059669"
                    strokeWidth="1.8"
                  />
                  <text x={glassX} y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
                    凸透镜（先会聚）
                  </text>
                </g>
              )}

              {/* Incident and Refracted Rays (upper & lower) */}
              {[-30, 30].map((dy, idx) => {
                const startY = eyeState === 'hyperopia' ? cy + dy * 0.45 : cy + dy;
                const hitGlassY = eyeState === 'hyperopia' ? cy + dy * 0.78 : cy + dy;
                const hitEyeY =
                  wearGlasses && eyeState === 'myopia'
                    ? cy + dy * 1.25
                    : wearGlasses && eyeState === 'hyperopia'
                      ? cy + dy * 0.65
                      : eyeState === 'hyperopia'
                        ? cy + dy * 1.02
                        : cy + dy;

                return (
                  <g key={idx}>
                    {wearGlasses ? (
                      <>
                        <line x1="34" y1={startY} x2={glassX} y2={hitGlassY} stroke="#EA580C" strokeWidth="2" />
                        <line x1={glassX} y1={hitGlassY} x2={eyeLensX} y2={hitEyeY} stroke="#EA580C" strokeWidth="2" />
                      </>
                    ) : (
                      <line x1="34" y1={startY} x2={eyeLensX} y2={hitEyeY} stroke="#EA580C" strokeWidth="2" />
                    )}
                    <line
                      x1={eyeLensX}
                      y1={hitEyeY}
                      x2={focusX}
                      y2={cy}
                      stroke="#EA580C"
                      strokeWidth="2"
                      strokeDasharray={focusX > retinaX ? 'none' : 'none'}
                    />
                    {/* Extend rays past focus if myopia uncorrected */}
                    {focusX < retinaX && (
                      <line
                        x1={focusX}
                        y1={cy}
                        x2={retinaX - 3}
                        y2={cy - (hitEyeY - cy) * ((retinaX - focusX) / (focusX - eyeLensX))}
                        stroke="#EA580C"
                        strokeWidth="1.6"
                        opacity="0.7"
                      />
                    )}
                  </g>
                );
              })}

              {/* Focus Point Marker */}
              <circle
                cx={focusX}
                cy={cy}
                r="4.5"
                fill={focusX === retinaX ? '#059669' : '#DC2626'}
              />
              <text
                x={Math.min(460, focusX)}
                y={cy + 26}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={focusX === retinaX ? '#047857' : '#DC2626'}
              >
                {focusX === retinaX
                  ? '清晰成像在视网膜上！'
                  : focusX < retinaX
                    ? '像成在视网膜前（模糊）'
                    : '像成在视网膜后（模糊）'}
              </text>
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1.5 leading-relaxed">
                <div className="font-bold text-slate-900">
                  {eyeState === 'normal'
                    ? '正常眼（等效凸透镜照相机）'
                    : eyeState === 'myopia'
                      ? '近视眼成因与矫正口诀：近凹前'
                      : '远视眼（老花眼）口诀：远凸后'}
                </div>
                {eyeState === 'myopia' && (
                  <p>
                    晶状体太厚、折光能力太强（或眼球前后径过长），远处物体成像在<strong>视网膜前</strong>，需配戴对光有<strong>发散作用</strong>的<strong>凹透镜</strong>使像后移！
                  </p>
                )}
                {eyeState === 'hyperopia' && (
                  <p>
                    晶状体太薄、折光能力太弱（或眼球过短），近处物体成像在<strong>视网膜后</strong>，需配戴对光有<strong>会聚作用</strong>的<strong>凸透镜</strong>使像前移！
                  </p>
                )}
                {eyeState === 'normal' && (
                  <p>
                    晶状体和角膜共同相当于凸透镜，视网膜相当于光屏，成<strong>倒立、缩小的实像</strong>。
                  </p>
                )}
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2">
                <div className="text-xs font-semibold text-slate-700">眼镜度数与焦距换算器</div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">镜片焦距 f</span>
                  <span className="font-mono font-bold text-sky-700">
                    {focalCm} cm = {(focalCm / 100).toFixed(2)} m
                  </span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="5"
                  value={focalCm}
                  onChange={(e) => setFocalCm(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
                <div className="bg-sky-50/70 border border-sky-200/80 rounded-lg p-2.5 text-xs text-slate-700 tabular-nums">
                  <RichMathText
                    text={`$D = \\frac{100}{f(\\text{m})} = \\frac{100}{${(focalCm / 100).toFixed(2)}} = $ **${diopter} 度**（近视记 $-${diopter}$ 度，远视记 $+${diopter}$ 度）`}
                  />
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5 leading-relaxed">
              <strong>实验题加镜片规律：</strong>把近视镜（凹透镜）放在蜡烛和凸透镜之间，像后移 → 光屏须<strong>远离透镜</strong>才能重新清晰！
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800">
                开普勒望远镜（2024 新版教材 5.5）：物镜 f₁ = 20 cm（大口径长焦） + 目镜 f₂ = 10 cm（短焦）
              </span>
              <span className="font-mono font-bold text-sky-700">
                视角放大倍率 M = f₁ / f₂ = 2.0×
              </span>
            </div>

            <svg
              viewBox="0 0 500 246"
              className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              {/* Optical Axis */}
              <line x1="16" y1="126" x2="484" y2="126" stroke="#CBD5E1" strokeDasharray="5 4" />

              {/* Outer Tube (fixed to objective) */}
              <rect
                x={objLensX - 6}
                y="62"
                width="210"
                height="128"
                rx="4"
                fill="#F8FAFC"
                stroke="#64748B"
                strokeWidth="1.6"
              />
              {/* Sliding Inner Tube (moves with eyepiece) */}
              <rect
                x={eyePieceX - 96}
                y="72"
                width="104"
                height="108"
                rx="3"
                fill="#F1F5F9"
                stroke="#0284C7"
                strokeWidth="1.6"
                opacity="0.9"
              />

              {/* Objective Lens (large diameter, long focal) */}
              <path
                d={`M ${objLensX} 68 Q ${objLensX + 12} 126 ${objLensX} 184 Q ${objLensX - 12} 126 ${objLensX} 68 Z`}
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="2"
              />
              <text x={objLensX} y="54" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369A1">
                物镜 (f₁=20 cm)
              </text>

              {/* Eyepiece Lens (short focal) */}
              <path
                d={`M ${eyePieceX} 86 Q ${eyePieceX + 10} 126 ${eyePieceX} 166 Q ${eyePieceX - 10} 126 ${eyePieceX} 86 Z`}
                fill="#DCFCE7"
                stroke="#059669"
                strokeWidth="2"
              />
              <text x={eyePieceX} y="54" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
                目镜 (f₂=10 cm)
              </text>

              {/* Incoming rays from distant/near target */}
              <line x1="18" y1="86" x2={objLensX} y2="96" stroke="#EA580C" strokeWidth="1.8" />
              <line x1="18" y1="116" x2={objLensX} y2="126" stroke="#EA580C" strokeWidth="1.8" />
              <line x1="18" y1="146" x2={objLensX} y2="156" stroke="#EA580C" strokeWidth="1.8" />

              {/* Rays converging to real intermediate image inside tube */}
              <line x1={objLensX} y1="96" x2={realImgX} y2="146" stroke="#EA580C" strokeWidth="1.8" />
              <line x1={objLensX} y1="126" x2={realImgX} y2="146" stroke="#EA580C" strokeWidth="1.8" />
              <line x1={objLensX} y1="156" x2={realImgX} y2="146" stroke="#EA580C" strokeWidth="1.8" />

              {/* Intermediate inverted real image */}
              <line x1={realImgX} y1="126" x2={realImgX} y2="146" stroke="#DC2626" strokeWidth="3" />
              <polygon points={`${realImgX},150 ${realImgX - 4},143 ${realImgX + 4},143`} fill="#DC2626" />
              <text x={realImgX} y="168" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626">
                倒立缩小实像
              </text>

              {/* Rays from intermediate image through eyepiece (emerge nearly parallel at larger angle) */}
              <line x1={realImgX} y1="146" x2={eyePieceX} y2="108" stroke="#059669" strokeWidth="1.7" />
              <line x1={realImgX} y1="146" x2={eyePieceX} y2="126" stroke="#059669" strokeWidth="1.7" />
              <line x1={eyePieceX} y1="108" x2="480" y2="86" stroke="#059669" strokeWidth="1.7" />
              <line x1={eyePieceX} y1="126" x2="480" y2="104" stroke="#059669" strokeWidth="1.7" />

              <text x="480" y="78" textAnchor="end" fontSize="10" fontWeight="700" fill="#047857">
                人眼（视角增大）
              </text>

              {/* Tube length indicator */}
              <line x1={objLensX} y1="212" x2={eyePieceX} y2="212" stroke="#0F172A" strokeWidth="1.5" />
              <text x={(objLensX + eyePieceX) / 2} y="228" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                镜筒长度 L = {tubeLength.toFixed(1)} cm
                {deltaTube > 0.2 ? `（比看远拉长 +${deltaTube.toFixed(1)} cm）` : '（等于 f₁ + f₂ = 30.0 cm）'}
              </text>
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">观测目标距离 u</span>
                  <span className="font-mono font-bold text-slate-900">
                    {isInfinity ? '极远处（∞）' : `${targetPreset} cm（较近景物）`}
                  </span>
                </div>
                <input
                  type="range"
                  min="65"
                  max="200"
                  step="5"
                  value={targetPreset}
                  onChange={(e) => setTargetPreset(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-0.5">
                  <span>较近景物（拉长）</span>
                  <span>远处天体（f₁+f₂）</span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1.5 leading-relaxed">
                <div>
                  <RichMathText
                    text={`**① 物镜（照相机原理）：**将远处景物成**倒立、缩小的实像**于 $v_1 = ${v1.toFixed(1)}\\,\\text{cm}$ 处。`}
                  />
                </div>
                <div>
                  <RichMathText text="**② 目镜（放大镜原理）：**将该实像再成**正立、放大的虚像**（相对原物仍为**倒立**）。" />
                </div>
                <div>
                  <RichMathText text="**③ 调焦规律：**改看较近物体时，物距减小 $\\to$ 物镜像距 $v_1$ 变大 $\\to$ 必须==拉长镜筒==！" />
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-sky-50/70 border border-sky-200/80 rounded-lg p-3 leading-relaxed">
              <strong>新教材高频考法：</strong>望远镜物镜口径越大，会聚的光越多，像越<strong>明亮</strong>；看到的像比物体实际小，但因为<strong>视角变大</strong>而显得“变大且拉近”。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
