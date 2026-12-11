import { useState } from 'react';

type BoardFold = 'flat' | 'back' | 'forward';

export function LabLightReflection() {
  const [incidentDeg, setIncidentDeg] = useState(40);
  const [boardFold, setBoardFold] = useState<BoardFold>('flat');

  const rad = (incidentDeg * Math.PI) / 180;
  const ox = 240;
  const oy = 212;
  const rayLen = 148;

  const inX = ox - Math.sin(rad) * rayLen;
  const inY = oy - Math.cos(rad) * rayLen;
  const refX = ox + Math.sin(rad) * rayLen;
  const refY = oy - Math.cos(rad) * rayLen;

  const mirrorAngle = 90 - incidentDeg;
  const totalAngle = incidentDeg * 2;
  const isVisibleOnBoard = boardFold === 'flat';

  // Right board polygon shifts visually when folded
  const rightBoardPoints =
    boardFold === 'flat'
      ? '240,46 410,46 410,212 240,212'
      : boardFold === 'back'
      ? '240,46 355,28 355,184 240,212'
      : '240,46 348,66 348,228 240,212';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'flat', label: '纸板平展垂直镜面（共面）' },
              { id: 'back', label: '右半纸板向后折转' },
              { id: 'forward', label: '右半纸板向前折转' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setBoardFold(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                boardFold === item.id
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <svg
          viewBox="0 0 480 264"
          className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
        >
          {/* Left half paperboard E */}
          <polygon points="70,46 240,46 240,212 70,212" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="86" y="68" fontSize="11.5" fontWeight="700" fill="#475569">纸板 E</text>

          {/* Right half paperboard F (foldable) */}
          <polygon
            points={rightBoardPoints}
            fill={boardFold === 'flat' ? '#F8FAFC' : '#EFF6FF'}
            stroke={boardFold === 'flat' ? '#94A3B8' : '#0284C7'}
            strokeWidth="1.5"
          />
          <text
            x={boardFold === 'flat' ? 394 : 338}
            y={boardFold === 'back' ? 50 : boardFold === 'forward' ? 86 : 68}
            textAnchor="end"
            fontSize="11.5"
            fontWeight="700"
            fill={boardFold === 'flat' ? '#475569' : '#0369A1'}
          >
            纸板 F{boardFold === 'flat' ? '' : '（已折转）'}
          </text>

          {/* Plane Mirror at bottom */}
          <line x1="56" y1={oy} x2="424" y2={oy} stroke="#0F172A" strokeWidth="3.5" />
          {Array.from({ length: 24 }).map((_, i) => (
            <line
              key={i}
              x1={64 + i * 15}
              y1={oy}
              x2={56 + i * 15}
              y2={oy + 10}
              stroke="#64748B"
              strokeWidth="1.2"
            />
          ))}
          <text x="424" y={oy + 24} textAnchor="end" fontSize="11" fontWeight="600" fill="#334155">
            平面镜
          </text>

          {/* Normal line ON */}
          <line x1={ox} y1="36" x2={ox} y2={oy} stroke="#475569" strokeWidth="1.6" strokeDasharray="5 4" />
          <rect x={ox} y={oy - 10} width="10" height="10" fill="none" stroke="#475569" strokeWidth="1.2" />
          <text x={ox} y="28" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#334155">
            法线 N
          </text>
          <text x={ox} y={oy + 22} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
            O
          </text>

          {/* Incident Ray */}
          <line x1={inX} y1={inY} x2={ox} y2={oy} stroke="#DC2626" strokeWidth="2.8" />
          <circle cx={inX} cy={inY} r="4" fill="#DC2626" />
          <text
            x={Math.max(76, inX - 6)}
            y={Math.max(42, inY - 6)}
            fontSize="11"
            fontWeight="700"
            fill="#DC2626"
          >
            入射光线
          </text>

          {/* Reflected Ray: solid on board if flat, faint dashed in original plane if folded */}
          <line
            x1={ox}
            y1={oy}
            x2={refX}
            y2={refY}
            stroke="#0284C7"
            strokeWidth={isVisibleOnBoard ? 2.8 : 2}
            strokeDasharray={isVisibleOnBoard ? undefined : '6 5'}
            opacity={isVisibleOnBoard ? 1 : 0.45}
          />
          <text
            x={Math.min(404, refX + 4)}
            y={Math.max(42, refY - 6)}
            textAnchor="end"
            fontSize="11"
            fontWeight="700"
            fill="#0284C7"
          >
            {isVisibleOnBoard ? '反射光线' : '反射光线仍在原平面（纸板F上看不见）'}
          </text>

          {/* Angle readouts near O */}
          {incidentDeg >= 8 && (
            <>
              <text x={ox - 24} y={oy - 54} textAnchor="end" fontSize="11.5" fontWeight="700" fill="#DC2626">
                i = {incidentDeg}°
              </text>
              <text x={ox + 24} y={oy - 54} textAnchor="start" fontSize="11.5" fontWeight="700" fill="#0284C7">
                r = {incidentDeg}°
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">调节入射角 i</span>
              <span className="font-mono font-bold text-rose-700 tabular-nums">{incidentDeg}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="85"
              step="1"
              value={incidentDeg}
              onChange={(e) => setIncidentDeg(parseInt(e.target.value, 10))}
              className="w-full lab-slider"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>0°（垂直入射原路返回）</span>
              <span>85°</span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-1.5 tabular-nums">
            <div>入射角 i = <strong className="text-rose-700">{incidentDeg}°</strong></div>
            <div>反射角 r = <strong className="text-sky-700">{incidentDeg}°</strong>（反射角等于入射角）</div>
            <div>光线与镜面夹角 = <strong>{mirrorAngle}°</strong>（90° − i）</div>
            <div>入射与反射光线总夹角 = <strong>{totalAngle}°</strong>（2i）</div>
          </div>

          <div
            className={`rounded-lg p-3 text-xs leading-relaxed border ${
              isVisibleOnBoard
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                : 'bg-amber-50/80 border-amber-200 text-amber-900'
            }`}
          >
            {isVisibleOnBoard ? (
              <span>
                <strong>三线共面验证：</strong>纸板 E、F 在同一平面且垂直镜面时，纸板 F 上清晰显示反射光线。
              </span>
            ) : (
              <span>
                <strong>折转实验结论：</strong>纸板 F 上<strong>看不到</strong>反射光线，但反射光线<strong>并没有消失</strong>（仍留在原入射面内），证明反射光线、入射光线和法线在同一平面内！
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
