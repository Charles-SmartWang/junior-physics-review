import { useState } from 'react';

type MirrorFault = 'normal' | 'thick' | 'tilted' | 'back-shield';

export function LabPlaneMirror() {
  const [objDist, setObjDist] = useState(40); // cm, 15..70
  const [fault, setFault] = useState<MirrorFault>('normal');

  const mirrorX = 240;
  const tableY = 204;
  const scale = 2.4; // px per cm
  const candleAX = mirrorX - objDist * scale;
  const imageX = mirrorX + objDist * scale;

  const faultInfo: Record<MirrorFault, { label: string; desc: string; tone: string }> = {
    normal: {
      label: '薄玻璃板竖直（规范）',
      desc: '物像关于镜面严格对称：等大、等距（v = u）、连线垂直镜面，成正立虚像；若蜡烛以 v = 10 cm/s 靠近镜面，像相对镜为 10 cm/s，相对蜡烛为 20 cm/s！',
      tone: 'bg-emerald-50/70 border-emerald-200 text-emerald-900',
    },
    thick: {
      label: '换用厚玻璃板（双像重影）',
      desc: '厚玻璃板的前表面和后表面都会反射成像，出现两个前后错开的重影，影响确定像的准确位置，因此实验必须选薄玻璃板！',
      tone: 'bg-amber-50/80 border-amber-200 text-amber-900',
    },
    tilted: {
      label: '玻璃板向蜡烛倾斜',
      desc: '玻璃板未竖直立在桌面时，根据轴对称原理，所成的虚像会偏高浮在空中，桌上直立的蜡烛 B 无论怎么移动都无法与像完全重合！',
      tone: 'bg-rose-50/70 border-rose-200 text-rose-900',
    },
    'back-shield': {
      label: '玻璃板后放不透明黑纸',
      desc: '平面镜成虚像靠镜前光线反射，镜后没有实际光线通过！在玻璃板后放黑纸板挡不住 A 侧观察者看到完整的像，反而遮挡背景杂光使像更清晰！',
      tone: 'bg-sky-50/70 border-sky-200 text-sky-900',
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(['normal', 'thick', 'tilted', 'back-shield'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFault(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                fault === key
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {faultInfo[key].label}
            </button>
          ))}
        </div>

        <svg
          viewBox="0 0 480 250"
          className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
        >
          {/* Horizontal Table */}
          <line x1="24" y1={tableY} x2="456" y2={tableY} stroke="#334155" strokeWidth="2.2" />
          <text x="34" y={tableY + 18} fontSize="10.5" fill="#64748B">水平桌面</text>

          {/* Symmetry dashed line */}
          {fault !== 'tilted' && (
            <>
              <line
                x1={candleAX}
                y1={tableY - 46}
                x2={imageX}
                y2={tableY - 46}
                stroke="#94A3B8"
                strokeDasharray="4 4"
              />
              <rect x={mirrorX - 8} y={tableY - 54} width="8" height="8" fill="none" stroke="#64748B" />
            </>
          )}

          {/* Glass plate */}
          {fault === 'tilted' ? (
            <line x1={mirrorX + 22} y1="42" x2={mirrorX - 8} y2={tableY} stroke="#0284C7" strokeWidth="5" opacity="0.7" />
          ) : fault === 'thick' ? (
            <rect x={mirrorX - 9} y="42" width="18" height={tableY - 42} fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" opacity="0.75" />
          ) : (
            <rect x={mirrorX - 2.5} y="42" width="5" height={tableY - 42} fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.4" />
          )}
          <text x={mirrorX} y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">
            {fault === 'thick' ? '厚玻璃板（双反射面）' : fault === 'tilted' ? '倾斜玻璃板' : '薄玻璃板'}
          </text>

          {/* Opaque black paper behind glass */}
          {fault === 'back-shield' && (
            <g>
              <rect x={mirrorX + 18} y="56" width="8" height={tableY - 56} fill="#1E293B" rx="1" />
              <text x={mirrorX + 22} y="49" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E293B">
                不透明黑纸板
              </text>
            </g>
          )}

          {/* Lit Candle A (Real Object) */}
          <g>
            <rect x={candleAX - 6} y={tableY - 52} width="12" height="52" rx="2" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
            <path
              d={`M ${candleAX} ${tableY - 76} Q ${candleAX + 8} ${tableY - 60} ${candleAX} ${tableY - 52} Q ${candleAX - 8} ${tableY - 60} ${candleAX} ${tableY - 76} Z`}
              fill="#F97316"
            />
            <text x={candleAX} y={tableY + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">
              蜡烛 A（点燃）
            </text>
          </g>

          {/* Virtual Image A' */}
          {fault === 'tilted' ? (
            <g transform={`translate(${mirrorX + objDist * scale * 0.78}, ${tableY - 68}) rotate(-26)`} opacity="0.65">
              <rect x="-6" y="-52" width="12" height="52" rx="2" fill="#E0F2FE" stroke="#0284C7" strokeDasharray="3 2" />
              <path d="M 0 -76 Q 8 -60 0 -52 Q -8 -60 0 -76 Z" fill="#FB923C" />
              <text x="14" y="-36" fontSize="10.5" fontWeight="700" fill="#DC2626">像偏高悬空！</text>
            </g>
          ) : (
            <>
              <g opacity="0.68">
                <rect x={imageX - 6} y={tableY - 52} width="12" height="52" rx="2" fill="#E0F2FE" stroke="#0284C7" strokeDasharray="3 2" strokeWidth="1.5" />
                <path
                  d={`M ${imageX} ${tableY - 76} Q ${imageX + 8} ${tableY - 60} ${imageX} ${tableY - 52} Q ${imageX - 8} ${tableY - 60} ${imageX} ${tableY - 76} Z`}
                  fill="#FB923C"
                />
              </g>
              {fault === 'thick' && (
                <g opacity="0.45">
                  <rect x={imageX + 16} y={tableY - 52} width="12" height="52" rx="2" fill="#FDE68A" stroke="#D97706" strokeDasharray="3 2" strokeWidth="1.5" />
                  <path
                    d={`M ${imageX + 22} ${tableY - 76} Q ${imageX + 30} ${tableY - 60} ${imageX + 22} ${tableY - 52} Q ${imageX + 14} ${tableY - 60} ${imageX + 22} ${tableY - 76} Z`}
                    fill="#F59E0B"
                  />
                  <text x={imageX + 12} y={tableY - 84} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">
                    前后两面重影
                  </text>
                </g>
              )}
              <text x={imageX} y={tableY + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">
                虚像 A&apos;（等大）
              </text>
            </>
          )}

          {/* Unlit Candle B on table when tilted */}
          {fault === 'tilted' && (
            <g>
              <rect x={imageX - 6} y={tableY - 52} width="12" height="52" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
              <text x={imageX} y={tableY + 18} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
                桌上蜡烛 B（无法重合）
              </text>
            </g>
          )}

          {/* Distance annotations */}
          <text x={(candleAX + mirrorX) / 2} y="236" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
            物距 u = {objDist} cm
          </text>
          <text x={(imageX + mirrorX) / 2} y="236" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0369A1">
            像距 v = {objDist} cm
          </text>
        </svg>
      </div>

      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">拖动蜡烛 A 离镜距离 u</span>
              <span className="font-mono font-bold text-sky-700 tabular-nums">{objDist} cm</span>
            </div>
            <input
              type="range"
              min="15"
              max="70"
              step="1"
              value={objDist}
              onChange={(e) => setObjDist(parseInt(e.target.value, 10))}
              className="w-full lab-slider"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-1.5 tabular-nums">
            <div>物距 u = <strong>{objDist} cm</strong>，像距 v = <strong className="text-sky-700">{objDist} cm</strong></div>
            <div>蜡烛与像之间的总距离 = <strong className="text-rose-700">{objDist * 2} cm</strong></div>
            <div>像的大小：<strong className="text-emerald-700">始终与蜡烛 A 完全相等（不变！）</strong></div>
          </div>

          <div className={`rounded-lg p-3 text-xs leading-relaxed border ${faultInfo[fault].tone}`}>
            <strong>{faultInfo[fault].label}：</strong>
            {faultInfo[fault].desc}
          </div>
        </div>
      </div>
    </div>
  );
}
