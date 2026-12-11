import { useState } from 'react';
import { RichMathText } from '../MathText';

type LensType = 'convex' | 'concave';

export function LabLensRays() {
  const [lensType, setLensType] = useState<LensType>('convex');
  const [showParallel, setShowParallel] = useState(true);
  const [showFocal, setShowFocal] = useState(true);
  const [showCenter, setShowCenter] = useState(true);
  const [rayHeight, setRayHeight] = useState(46); // px above/below optical axis (24..68)

  const cx = 250;
  const cy = 132;
  const fPx = 110;
  const leftF = cx - fPx;
  const rightF = cx + fPx;

  // Arrow helper along segment (x1,y1)->(x2,y2) at fraction t
  const renderArrow = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    t: number,
    color: string
  ) => {
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const size = 7;
    const p1x = px - size * Math.cos(angle - 0.45);
    const p1y = py - size * Math.sin(angle - 0.45);
    const p2x = px - size * Math.cos(angle + 0.45);
    const p2y = py - size * Math.sin(angle + 0.45);
    return <polygon points={`${px},${py} ${p1x},${p1y} ${p2x},${p2y}`} fill={color} />;
  };

  // Ray 1: Parallel to principal axis at y = cy - rayHeight
  const r1Y = cy - rayHeight;
  // Convex refracted through rightF (cx + fPx, cy) to x = 472
  const r1ConvexEndY = cy - rayHeight + ((472 - cx) / fPx) * rayHeight;
  // Concave refracted away from leftF (cx - fPx, cy) to x = 472
  const r1ConcaveEndY = r1Y - ((472 - cx) / fPx) * rayHeight;

  // Ray 2: Through leftF (convex) or aimed at rightF (concave), hitting lens at y = cy + rayHeight * 0.78
  const r2HitY = cy + Math.round(rayHeight * 0.78);
  const r2Dy = r2HitY - cy;
  // For convex: line from x = 32 through leftF(cx-fPx, cy) to (cx, r2HitY)
  const r2ConvexStartY = cy + ((32 - leftF) / fPx) * r2Dy;
  // For concave: line from x = 32 aimed at rightF(cx+fPx, cy) hitting lens at (cx, r2HitY)
  const r2ConcaveStartY = r2HitY - ((cx - 32) / fPx) * r2Dy;

  // Ray 3: Through optical center O(cx, cy), hitting at angle from left top-ish or bottom-ish
  const r3StartX = 48;
  const r3StartY = cy - Math.round(rayHeight * 0.62);
  const r3EndX = 452;
  const r3EndY = cy + Math.round(rayHeight * 0.62);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setLensType('convex')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                lensType === 'convex'
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              凸透镜（中间厚 · 会聚）
            </button>
            <button
              type="button"
              onClick={() => setLensType('concave')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                lensType === 'concave'
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              凹透镜（中间薄 · 发散）
            </button>
          </div>
          <span className="text-xs text-slate-500">
            实线＋箭头＝实际光线；虚线＝凹透镜反向延长线
          </span>
        </div>

        <svg
          viewBox="0 0 500 264"
          className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
        >
          {/* Principal Optical Axis */}
          <line x1="18" y1={cy} x2="482" y2={cy} stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="6 4" />
          <text x="478" y={cy - 6} textAnchor="end" fontSize="10" fill="#64748B">
            主光轴
          </text>

          {/* Lens Shape */}
          {lensType === 'convex' ? (
            <path
              d={`M ${cx} 36 Q ${cx + 22} ${cy} ${cx} 228 Q ${cx - 22} ${cy} ${cx} 36 Z`}
              fill="#E0F2FE"
              stroke="#0284C7"
              strokeWidth="2"
            />
          ) : (
            <path
              d={`M ${cx - 14} 36 L ${cx + 14} 36 Q ${cx + 3} ${cy} ${cx + 14} 228 L ${cx - 14} 228 Q ${cx - 3} ${cy} ${cx - 14} 36 Z`}
              fill="#E0F2FE"
              stroke="#0284C7"
              strokeWidth="2"
            />
          )}
          {/* Vertical lens center axis */}
          <line x1={cx} y1="32" x2={cx} y2="232" stroke="#0284C7" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />

          {/* Focal Points & Optical Center */}
          <circle cx={leftF} cy={cy} r="3.5" fill="#0F172A" />
          <text x={leftF} y={cy + 16} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
            F
          </text>
          <circle cx={rightF} cy={cy} r="3.5" fill="#0F172A" />
          <text x={rightF} y={cy + 16} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
            F
          </text>
          <circle cx={cx} cy={cy} r="3" fill="#0284C7" />
          <text x={cx + 10} y={cy + 15} fontSize="11.5" fontWeight="700" fill="#0369A1">
            O
          </text>

          {/* Ray 1: Parallel to principal axis */}
          {showParallel && (
            <g>
              <line x1="28" y1={r1Y} x2={cx} y2={r1Y} stroke="#EA580C" strokeWidth="2.1" />
              {renderArrow(28, r1Y, cx, r1Y, 0.48, '#EA580C')}
              {lensType === 'convex' ? (
                <>
                  <line x1={cx} y1={r1Y} x2="472" y2={r1ConvexEndY} stroke="#EA580C" strokeWidth="2.1" />
                  {renderArrow(cx, r1Y, 472, r1ConvexEndY, 0.35, '#EA580C')}
                  {renderArrow(cx, r1Y, 472, r1ConvexEndY, 0.78, '#EA580C')}
                </>
              ) : (
                <>
                  <line
                    x1={leftF}
                    y1={cy}
                    x2={cx}
                    y2={r1Y}
                    stroke="#EA580C"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                    opacity="0.8"
                  />
                  <line x1={cx} y1={r1Y} x2="472" y2={r1ConcaveEndY} stroke="#EA580C" strokeWidth="2.1" />
                  {renderArrow(cx, r1Y, 472, r1ConcaveEndY, 0.55, '#EA580C')}
                </>
              )}
              <text x="32" y={r1Y - 6} fontSize="10.5" fontWeight="600" fill="#C2410C">
                ① 平行主光轴
              </text>
            </g>
          )}

          {/* Ray 2: Focal ray -> emerges parallel */}
          {showFocal && (
            <g>
              {lensType === 'convex' ? (
                <>
                  <line x1="32" y1={r2ConvexStartY} x2={cx} y2={r2HitY} stroke="#059669" strokeWidth="2.1" />
                  {renderArrow(32, r2ConvexStartY, cx, r2HitY, 0.65, '#059669')}
                  <line x1={cx} y1={r2HitY} x2="472" y2={r2HitY} stroke="#059669" strokeWidth="2.1" />
                  {renderArrow(cx, r2HitY, 472, r2HitY, 0.52, '#059669')}
                </>
              ) : (
                <>
                  <line x1="32" y1={r2ConcaveStartY} x2={cx} y2={r2HitY} stroke="#059669" strokeWidth="2.1" />
                  {renderArrow(32, r2ConcaveStartY, cx, r2HitY, 0.5, '#059669')}
                  <line
                    x1={cx}
                    y1={r2HitY}
                    x2={rightF}
                    y2={cy}
                    stroke="#059669"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                    opacity="0.8"
                  />
                  <line x1={cx} y1={r2HitY} x2="472" y2={r2HitY} stroke="#059669" strokeWidth="2.1" />
                  {renderArrow(cx, r2HitY, 472, r2HitY, 0.58, '#059669')}
                </>
              )}
              <text x="468" y={r2HitY + 14} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#047857">
                ② 折射后平行主光轴
              </text>
            </g>
          )}

          {/* Ray 3: Through optical center */}
          {showCenter && (
            <g>
              <line x1={r3StartX} y1={r3StartY} x2={r3EndX} y2={r3EndY} stroke="#7C3AED" strokeWidth="2" />
              {renderArrow(r3StartX, r3StartY, r3EndX, r3EndY, 0.25, '#7C3AED')}
              {renderArrow(r3StartX, r3StartY, r3EndX, r3EndY, 0.78, '#7C3AED')}
              <text x={r3EndX - 4} y={r3EndY + 15} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#6D28D9">
                ③ 过光心方向不变
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500">逐条点亮三条特殊光线（课堂作图口诀）</div>
            <label className="flex items-start gap-2 text-sm text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={showParallel}
                onChange={(e) => setShowParallel(e.target.checked)}
                className="mt-1 accent-orange-600"
              />
              <span>
                <strong className="text-orange-700">① 平行过焦：</strong>
                {lensType === 'convex'
                  ? '平行主光轴 → 折射过异侧实焦点 F'
                  : '平行主光轴 → 折射反向延长线过入射侧虚焦点 F'}
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={showFocal}
                onChange={(e) => setShowFocal(e.target.checked)}
                className="mt-1 accent-emerald-600"
              />
              <span>
                <strong className="text-emerald-700">② 过焦平行：</strong>
                {lensType === 'convex'
                  ? '过左侧焦点 F 入射 → 折射平行主光轴'
                  : '延长线指向异侧虚焦点 F → 折射平行主光轴'}
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={showCenter}
                onChange={(e) => setShowCenter(e.target.checked)}
                className="mt-1 accent-violet-600"
              />
              <span>
                <strong className="text-violet-700">③ 过心不变：</strong>
                过光心 O 的光线传播方向不改变
              </span>
            </label>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600">调节入射光线高度（验证任意高度皆交于 F）</span>
              <span className="font-mono font-bold text-slate-900">{rayHeight} px</span>
            </div>
            <input
              type="range"
              min="24"
              max="64"
              step="2"
              value={rayHeight}
              onChange={(e) => setRayHeight(parseInt(e.target.value, 10))}
              className="w-full lab-slider"
            />
          </div>
        </div>

        <div className="text-xs text-slate-600 bg-sky-50/70 border border-sky-200/80 rounded-lg p-3 leading-relaxed">
          <RichMathText text="**易错辨析（绵阳涪城真题）：**“会聚”不是一定会交于一点，“发散”也不是一定散开，而是指折射光线相对==原入射方向==向主光轴偏折（凸）或远离主光轴偏折（凹）。" />
        </div>
      </div>
    </div>
  );
}
