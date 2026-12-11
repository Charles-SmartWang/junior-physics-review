import { useState } from 'react';

type RefractMode = 'air-to-water' | 'water-to-air' | 'air-to-glass';
type LabTab = 'law' | 'fish';

export function LabLightRefraction() {
  const [tab, setTab] = useState<LabTab>('law');
  const [mode, setMode] = useState<RefractMode>('air-to-water');
  const [incDeg, setIncDeg] = useState(45);
  const [tool, setTool] = useState<'spear' | 'laser'>('spear');

  // Snell's Law calculation
  const nWater = 1.33;
  const nGlass = 1.5;
  const radIn = (incDeg * Math.PI) / 180;
  let sinOut = 0;
  let isTIR = false;

  if (mode === 'air-to-water') {
    sinOut = Math.sin(radIn) / nWater;
  } else if (mode === 'air-to-glass') {
    sinOut = Math.sin(radIn) / nGlass;
  } else {
    sinOut = Math.sin(radIn) * nWater;
    if (sinOut >= 1) {
      isTIR = true;
      sinOut = 1;
    }
  }
  const refDeg = Math.round((Math.asin(Math.min(1, sinOut)) * 180) / Math.PI);
  const radOut = (refDeg * Math.PI) / 180;

  const ox = 240;
  const oy = 128;
  const len = 112;

  const fromTop = mode !== 'water-to-air';
  const inX = ox - Math.sin(radIn) * len;
  const inY = fromTop ? oy - Math.cos(radIn) * len : oy + Math.cos(radIn) * len;
  const outX = ox + Math.sin(radOut) * len;
  const outY = fromTop ? oy + Math.cos(radOut) * len : oy - Math.cos(radOut) * len;

  const topMedium = '空气';
  const bottomMedium = mode === 'air-to-glass' ? '玻璃' : '水';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('law')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
            tab === 'law' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          光的折射规律（空气中角永远大）
        </button>
        <button
          type="button"
          onClick={() => setTab('fish')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
            tab === 'fish' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          叉鱼瞄下方 vs 激光直瞄像（光路可逆）
        </button>
      </div>

      {tab === 'law' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'air-to-water', label: '空气 → 水' },
                  { id: 'water-to-air', label: '水 → 空气' },
                  { id: 'air-to-glass', label: '空气 → 玻璃' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    if (m.id === 'water-to-air' && incDeg > 45) setIncDeg(35);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    mode === m.id
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <svg
              viewBox="0 0 480 256"
              className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              {/* Bottom medium tint */}
              <rect
                x="16"
                y={oy}
                width="448"
                height="112"
                fill={mode === 'air-to-glass' ? '#E2E8F0' : '#E0F2FE'}
                opacity="0.7"
              />
              {/* Interface */}
              <line x1="16" y1={oy} x2="464" y2={oy} stroke="#0F172A" strokeWidth="2" />
              <text x="30" y="34" fontSize="12" fontWeight="700" fill="#475569">{topMedium}</text>
              <text x="30" y={oy + 24} fontSize="12" fontWeight="700" fill="#0369A1">{bottomMedium}</text>

              {/* Normal */}
              <line x1={ox} y1="18" x2={ox} y2="238" stroke="#64748B" strokeWidth="1.5" strokeDasharray="5 4" />
              <text x={ox + 6} y="28" fontSize="11" fill="#475569">法线 N</text>

              {/* Original straight dashed extension */}
              <line
                x1={ox}
                y1={oy}
                x2={ox + (ox - inX) * 0.9}
                y2={oy + (oy - inY) * 0.9}
                stroke="#CBD5E1"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />

              {/* Incident Ray */}
              <line x1={inX} y1={inY} x2={ox} y2={oy} stroke="#DC2626" strokeWidth="2.8" />
              <circle cx={inX} cy={inY} r="4" fill="#DC2626" />

              {/* Refracted Ray */}
              {!isTIR ? (
                <line x1={ox} y1={oy} x2={outX} y2={outY} stroke="#0284C7" strokeWidth="2.8" />
              ) : (
                <>
                  <line x1={ox} y1={oy} x2={ox + (ox - inX)} y2={inY} stroke="#7C3AED" strokeWidth="2.6" />
                  <text x="348" y="190" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#6D28D9">
                    入射角过大：发生全反射！
                  </text>
                </>
              )}

              {/* Angle Labels */}
              {incDeg > 0 && (
                <>
                  <text x={ox - 16} y={fromTop ? oy - 48 : oy + 58} textAnchor="end" fontSize="12" fontWeight="700" fill="#DC2626">
                    入射角 i = {incDeg}°
                  </text>
                  {!isTIR && (
                    <text x={ox + 16} y={fromTop ? oy + 58 : oy - 48} textAnchor="start" fontSize="12" fontWeight="700" fill="#0284C7">
                      折射角 r = {refDeg}°
                    </text>
                  )}
                </>
              )}
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">调节入射角 i</span>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">{incDeg}°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={mode === 'water-to-air' ? 48 : 80}
                  step="1"
                  value={incDeg}
                  onChange={(e) => setIncDeg(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-1.5 tabular-nums">
                <div>入射角 i = <strong className="text-rose-700">{incDeg}°</strong></div>
                <div>
                  折射角 r ={' '}
                  <strong className="text-sky-700">
                    {isTIR ? '无折射（全反射）' : `${refDeg}°`}
                  </strong>
                </div>
                <div>
                  偏折规律：
                  <strong className="text-slate-900">
                    {incDeg === 0
                      ? '垂直入射，方向不变（r = 0°）'
                      : fromTop
                      ? '偏向法线（r < i）'
                      : '偏离法线（r > i）'}
                  </strong>
                </div>
              </div>

              <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-3 text-xs text-sky-950 leading-relaxed">
                <strong>万能口诀：</strong>无论光从哪边射入，<strong>空气中的那个角永远最大</strong>！垂直界面射入时，光速变但方向不变。
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTool('spear')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  tool === 'spear' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                渔民叉鱼（瞄准像的下方！）
              </button>
              <button
                type="button"
                onClick={() => setTool('laser')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  tool === 'laser' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                激光照鱼（直接瞄准看到的像！）
              </button>
            </div>

            <svg viewBox="0 0 480 256" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              <rect x="16" y="114" width="448" height="128" fill="#E0F2FE" opacity="0.75" />
              <line x1="16" y1="114" x2="464" y2="114" stroke="#0284C7" strokeWidth="2.2" />
              <text x="30" y="34" fontSize="11.5" fontWeight="700" fill="#475569">空气（岸上）</text>
              <text x="30" y="136" fontSize="11.5" fontWeight="700" fill="#0369A1">水中</text>

              {/* Normal at O(260, 114) */}
              <line x1="260" y1="44" x2="260" y2="232" stroke="#94A3B8" strokeDasharray="4 4" />

              {/* Eye at (390, 48) */}
              <circle cx="390" cy="48" r="10" fill="#FFF" stroke="#0F172A" strokeWidth="2" />
              <circle cx="387" cy="49" r="4" fill="#0F172A" />
              <text x="406" y="52" fontSize="11.5" fontWeight="700" fill="#0F172A">人眼</text>

              {/* Real Fish S at (185, 210) */}
              <ellipse cx="185" cy="210" rx="20" ry="10" fill="#0369A1" />
              <polygon points="165,210 153,202 153,218" fill="#0369A1" />
              <circle cx="195" cy="208" r="2" fill="#FFF" />
              <text x="185" y="234" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">
                真鱼 S（较深）
              </text>

              {/* Apparent Virtual Fish S' at (185, 152) on line from Eye(390,48) through O(260,114) */}
              <g opacity="0.6">
                <ellipse cx="185" cy="152" rx="19" ry="9" fill="#38BDF8" stroke="#0284C7" strokeDasharray="3 2" />
                <polygon points="166,152 155,145 155,159" fill="#38BDF8" />
                <text x="132" y="156" textAnchor="end" fontSize="11" fontWeight="700" fill="#0284C7">
                  虚像 S&apos;（变浅）
                </text>
              </g>

              {/* Light ray from Real Fish -> O -> Eye */}
              <line x1="185" y1="210" x2="260" y2="114" stroke="#0284C7" strokeWidth="2.4" />
              <line x1="260" y1="114" x2="390" y2="48" stroke="#0284C7" strokeWidth="2.4" />
              {/* Virtual backward extension */}
              <line x1="260" y1="114" x2="185" y2="152" stroke="#0284C7" strokeWidth="1.8" strokeDasharray="5 4" />

              {/* Spear or Laser path */}
              {tool === 'spear' ? (
                <>
                  <line x1="365" y1="68" x2="195" y2="202" stroke="#D97706" strokeWidth="3.5" />
                  <polygon points="188,208 197,196 203,203" fill="#B45309" />
                  <text x="342" y="138" fontSize="11" fontWeight="700" fill="#B45309">
                    鱼叉直刺：须瞄准像 S&apos; 的下方！
                  </text>
                </>
              ) : (
                <>
                  <line x1="382" y1="52" x2="260" y2="114" stroke="#DC2626" strokeWidth="3" strokeDasharray="7 3" />
                  <line x1="260" y1="114" x2="185" y2="210" stroke="#DC2626" strokeWidth="3" strokeDasharray="7 3" />
                  <text x="342" y="138" fontSize="11" fontWeight="700" fill="#DC2626">
                    激光逆射：直瞄虚像 S&apos;，折射自动打中真鱼 S！
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3 text-sm text-slate-700 leading-relaxed">
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900">
                {tool === 'spear' ? '为什么叉鱼要瞄准看到的鱼的下方？' : '为什么激光照鱼要直接瞄准看到的像？'}
              </div>
              {tool === 'spear' ? (
                <p>
                  鱼反射的光从水中斜射入空气时<strong>远离法线</strong>，人眼逆着折射光线看到的虚像 S&apos; 比真鱼 S <strong>更浅</strong>。鱼叉在水中不会弯折，因此必须瞄准虚像下方才能叉中真鱼。
                </p>
              ) : (
                <p>
                  因为<strong>在光的折射现象中，光路是可逆的</strong>！激光笔顺着人眼看向虚像 S&apos; 的视线射向水面 O 点后，会按原光路向法线偏折，精确命中水底的真鱼 S！
                </p>
              )}
            </div>
            <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-600">
              对应凉山州第 22 题作图口诀：先连虚像 S&apos; 与入射点 O（水下画虚线、水上画实线箭头），再在水中对称画反射光线。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
