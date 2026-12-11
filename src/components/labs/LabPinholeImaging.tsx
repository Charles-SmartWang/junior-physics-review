import { useState } from 'react';

type HoleShape = 'circle' | 'triangle' | 'square';

export function LabPinholeImaging() {
  const [objDist, setObjDist] = useState(18); // cm, 10..30
  const [scrDist, setScrDist] = useState(18); // cm, 10..30
  const [holeShape, setHoleShape] = useState<HoleShape>('triangle');

  const objHeightCm = 6.0;
  const imgHeightCm = (objHeightCm * scrDist) / objDist;
  const ratio = scrDist / objDist;

  // SVG coordinates: pinhole fixed at x = 250, axis y = 132
  const pinholeX = 250;
  const axisY = 132;
  const scaleX = 5.8; // px per cm
  const candleX = pinholeX - objDist * scaleX;
  const screenX = pinholeX + scrDist * scaleX;

  const candleHalfH = 38; // px (candle body + flame)
  const imgHalfH = Math.min(82, candleHalfH * ratio);

  const shapeLabel: Record<HoleShape, string> = {
    triangle: '三角形小孔',
    square: '正方形小孔',
    circle: '圆形小孔',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['triangle', 'square', 'circle'] as const).map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() => setHoleShape(shape)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                  holeShape === shape
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {shapeLabel[shape]}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-slate-500">
            改变小孔形状 → 光屏上依然成倒立烛焰实像！
          </span>
        </div>

        <svg
          viewBox="0 0 500 264"
          className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
        >
          {/* Optical axis */}
          <line x1="22" y1={axisY} x2="478" y2={axisY} stroke="#CBD5E1" strokeDasharray="5 4" />

          {/* Rays from top of flame & bottom of candle through pinhole */}
          <line
            x1={candleX}
            y1={axisY - candleHalfH}
            x2={screenX}
            y2={axisY + imgHalfH}
            stroke="#EA580C"
            strokeWidth="1.8"
          />
          <line
            x1={candleX}
            y1={axisY + candleHalfH}
            x2={screenX}
            y2={axisY - imgHalfH}
            stroke="#0284C7"
            strokeWidth="1.8"
          />

          {/* Ray direction arrows near left & right */}
          <polygon
            points={`${(candleX + pinholeX) / 2},${axisY - candleHalfH / 2} ${(candleX + pinholeX) / 2 - 7},${axisY - candleHalfH / 2 - 4} ${(candleX + pinholeX) / 2 - 5},${axisY - candleHalfH / 2 + 4}`}
            fill="#EA580C"
          />
          <polygon
            points={`${(screenX + pinholeX) / 2},${axisY + imgHalfH / 2} ${(screenX + pinholeX) / 2 - 7},${axisY + imgHalfH / 2 - 4} ${(screenX + pinholeX) / 2 - 5},${axisY + imgHalfH / 2 + 4}`}
            fill="#EA580C"
          />

          {/* Candle (Object) */}
          <g>
            {/* Candle stick */}
            <rect
              x={candleX - 5}
              y={axisY - 8}
              width="10"
              height={candleHalfH + 8}
              rx="2"
              fill="#E2E8F0"
              stroke="#475569"
              strokeWidth="1.5"
            />
            {/* Flame */}
            <path
              d={`M ${candleX} ${axisY - candleHalfH} Q ${candleX + 8} ${axisY - 18} ${candleX} ${axisY - 8} Q ${candleX - 8} ${axisY - 18} ${candleX} ${axisY - candleHalfH} Z`}
              fill="#F97316"
              stroke="#C2410C"
              strokeWidth="1.2"
            />
            <text x={candleX} y={axisY + candleHalfH + 18} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">
              蜡烛（物）
            </text>
          </g>

          {/* Pinhole Plate */}
          <g>
            <rect x={pinholeX - 4} y="34" width="8" height={axisY - 34 - 5} fill="#334155" rx="1" />
            <rect x={pinholeX - 4} y={axisY + 5} width="8" height={230 - (axisY + 5)} fill="#334155" rx="1" />
            <text x={pinholeX} y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
              小孔板
            </text>
          </g>

          {/* Magnified inset showing current pinhole shape */}
          <g transform="translate(216, 198)">
            <rect x="0" y="0" width="68" height="54" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
            <text x="34" y="13" textAnchor="middle" fontSize="9.5" fill="#475569">孔形放大</text>
            {holeShape === 'triangle' && (
              <polygon points="34,20 22,42 46,42" fill="#0F172A" />
            )}
            {holeShape === 'square' && (
              <rect x="23" y="21" width="22" height="22" fill="#0F172A" />
            )}
            {holeShape === 'circle' && (
              <circle cx="34" cy="32" r="11" fill="#0F172A" />
            )}
          </g>

          {/* Screen & Inverted Real Image */}
          <g>
            <rect x={screenX} y="32" width="10" height="200" rx="2" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
            {/* Inverted candle image on screen */}
            <rect
              x={screenX + 1.5}
              y={axisY - imgHalfH}
              width="7"
              height={Math.max(4, imgHalfH * 1.15)}
              fill="#94A3B8"
              opacity="0.7"
            />
            <path
              d={`M ${screenX + 5} ${axisY + imgHalfH} Q ${screenX + 11} ${axisY + imgHalfH * 0.45} ${screenX + 5} ${axisY + imgHalfH * 0.15} Q ${screenX - 1} ${axisY + imgHalfH * 0.45} ${screenX + 5} ${axisY + imgHalfH} Z`}
              fill="#F97316"
              opacity="0.9"
            />
            <text x={screenX + 5} y="248" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0369A1">
              光屏（倒立实像）
            </text>
          </g>

          {/* Distance annotations */}
          <line x1={candleX} y1="226" x2={pinholeX - 6} y2="226" stroke="#64748B" strokeWidth="1" />
          <text x={(candleX + pinholeX) / 2} y="221" textAnchor="middle" fontSize="10.5" fill="#475569">
            物距 u = {objDist} cm
          </text>
          <line x1={pinholeX + 6} y1="226" x2={screenX} y2="226" stroke="#0284C7" strokeWidth="1" />
          <text x={(screenX + pinholeX) / 2} y="221" textAnchor="middle" fontSize="10.5" fill="#0369A1">
            屏距 v = {scrDist} cm
          </text>
        </svg>
      </div>

      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">蜡烛到小孔距离（物距 u）</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">{objDist} cm</span>
            </div>
            <input
              type="range"
              min="10"
              max="30"
              step="1"
              value={objDist}
              onChange={(e) => setObjDist(parseInt(e.target.value, 10))}
              className="w-full lab-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">光屏到小孔距离（屏距 v）</span>
              <span className="font-mono font-bold text-sky-700 tabular-nums">{scrDist} cm</span>
            </div>
            <input
              type="range"
              min="10"
              max="30"
              step="1"
              value={scrDist}
              onChange={(e) => setScrDist(parseInt(e.target.value, 10))}
              className="w-full lab-slider"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-1.5">
            <div>
              成像性质：<strong className="text-sky-800">倒立、{ratio > 1.03 ? '放大' : ratio < 0.97 ? '缩小' : '等大'}的实像</strong>
            </div>
            <div className="tabular-nums">
              物高 {objHeightCm.toFixed(1)} cm → 像高 <strong className="font-mono text-rose-700">{imgHeightCm.toFixed(1)} cm</strong>
            </div>
            <div>
              当前孔形：<strong>{shapeLabel[holeShape]}</strong> → 像形<strong className="text-emerald-700">始终为倒立烛焰（与孔形无关）</strong>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-600 bg-sky-50/70 border border-sky-200/80 rounded-lg p-3 leading-relaxed">
          <strong>口诀验证：</strong>光沿直线传播，相似三角形决定像高比 = 屏距 ÷ 物距（<strong>物近屏远像变大</strong>）。
        </div>
      </div>
    </div>
  );
}
