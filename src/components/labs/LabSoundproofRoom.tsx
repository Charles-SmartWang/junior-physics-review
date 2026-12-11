import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

type Candidate = 'jia' | 'yi' | 'bing';

const MATERIALS = [
  { id: 'none', name: '无隔音材料（空鞋盒）', attenuation: 0, maxHearDist: 14.0, desc: '声波直接穿透纸壁，声音响亮刺耳' },
  { id: 'plastic', name: '硬质光滑塑料板', attenuation: 14, maxHearDist: 10.5, desc: '表面光滑易反射但吸声差，隔音一般' },
  { id: 'felt', name: '毛毡布内衬', attenuation: 36, maxHearDist: 6.2, desc: '纤维结构消耗部分声能，隔音较好' },
  { id: 'foam', name: '多孔吸音隔音棉', attenuation: 58, maxHearDist: 3.1, desc: '蓬松多孔结构大量吸收声能，隔音极佳' },
];

export function LabSoundproofRoom() {
  const [tab, setTab] = useState<'waveform' | 'planB'>('waveform');
  const [selected, setSelected] = useState<Candidate>('yi');

  // Plan B state
  const [matId, setMatId] = useState('foam');
  const [distance, setDistance] = useState(4.0); // meters (1..15)
  const mat = MATERIALS.find((m) => m.id === matId) || MATERIALS[3];
  const canHear = distance <= mat.maxHearDist;
  const estDb = Math.max(0, Math.round(78 - mat.attenuation * 0.55 - distance * 3.2));

  const makeWave = (cycles: number, amp: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= 200; x += 2) {
      const y = 55 - Math.sin((x / 200) * cycles * Math.PI * 2) * amp;
      pts.push(`${x === 0 ? 'M' : 'L'} ${x + 10} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('waveform')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'waveform' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          关门前后波形辨析（绵阳涪城第20题）
        </button>
        <button
          type="button"
          onClick={() => setTab('planB')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'planB' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          方案 B：听不见距离法（转换法）
        </button>
      </div>

      {tab === 'waveform' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Reference A */}
            <div className="bg-slate-50 border border-slate-300 rounded-xl p-3">
              <div className="text-xs font-semibold text-slate-700 mb-2">基准图 A（未关隔音门）</div>
              <svg viewBox="0 0 220 110" className="w-full h-auto bg-white rounded border border-slate-200">
                <line x1="10" y1="55" x2="210" y2="55" stroke="#CBD5E1" strokeDasharray="3 3" />
                <path d={makeWave(3, 42)} fill="none" stroke="#BE185D" strokeWidth="2.5" />
              </svg>
              <div className="text-xs text-slate-500 mt-2">3 个完整周期 · 满振幅</div>
            </div>

            {[
              { id: 'jia' as const, label: '候选图 甲', cycles: 3, amp: 42, desc: '3 周期 · 振幅未变' },
              { id: 'yi' as const, label: '候选图 乙', cycles: 3, amp: 20, desc: '3 周期 · 振幅明显变小' },
              { id: 'bing' as const, label: '候选图 丙', cycles: 5, amp: 42, desc: '5 周期（音调变高）· 振幅未变' },
            ].map((item) => {
              const active = selected === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item.id)}
                  className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                    active
                      ? item.id === 'yi'
                        ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500'
                        : 'bg-rose-50 border-rose-400 ring-1 ring-rose-400'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900 mb-2">{item.label}</div>
                  <svg viewBox="0 0 220 110" className="w-full h-auto bg-white rounded border border-slate-200">
                    <line x1="10" y1="55" x2="210" y2="55" stroke="#CBD5E1" strokeDasharray="3 3" />
                    <path d={makeWave(item.cycles, item.amp)} fill="none" stroke="#BE185D" strokeWidth="2.5" />
                  </svg>
                  <div className="text-xs text-slate-600 mt-2">{item.desc}</div>
                </button>
              );
            })}
          </div>

          <div
            className={`p-4 rounded-xl border flex items-start gap-3 ${
              selected === 'yi'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {selected === 'yi' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="text-sm leading-relaxed">
              {selected === 'yi' && (
                <>
                  <strong>判断正确！选图乙。</strong>关闭隔音门在传播过程中减弱噪声，使接收到的声音<strong>响度变小（振幅变矮）</strong>，但闹钟发声的<strong>频率（音调）不变</strong>，相同时间内仍是 3 个周期。
                </>
              )}
              {selected === 'jia' && (
                <>
                  <strong>图甲不对：</strong>振幅高度和周期数与图 A 完全一致，说明响度没有丝毫减弱，不符合关闭隔音门的效果。
                </>
              )}
              {selected === 'bing' && (
                <>
                  <strong>图丙不对：</strong>相同时间内周期从 3 个变成 5 个（音调升高了），且振幅没减小！隔音门不能改变闹钟的音调。
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'planB' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <svg viewBox="0 0 600 185" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Soundproof box */}
              <rect x="28" y="54" width="74" height="74" rx="6" fill="#E2E8F0" stroke="#334155" strokeWidth="2.5" />
              <rect
                x="35"
                y="61"
                width="60"
                height="60"
                rx="3"
                fill="#FFFFFF"
                stroke={matId === 'foam' ? '#059669' : matId === 'felt' ? '#0284C7' : matId === 'plastic' ? '#D97706' : '#CBD5E1'}
                strokeWidth={matId === 'none' ? 1 : 5}
                strokeDasharray={matId === 'foam' ? '4 2' : undefined}
              />
              <text x="65" y="95" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                闹钟盒
              </text>

              {/* Audible zone circle/bar */}
              <rect
                x="104"
                y="84"
                width={mat.maxHearDist * 30}
                height="16"
                rx="8"
                fill="#BAE6FD"
                opacity="0.55"
              />
              <line
                x1={104 + mat.maxHearDist * 30}
                y1="42"
                x2={104 + mat.maxHearDist * 30}
                y2="138"
                stroke="#0284C7"
                strokeWidth="1.8"
                strokeDasharray="4 4"
              />
              <text
                x={104 + mat.maxHearDist * 30}
                y="34"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#0369A1"
              >
                刚好听不见边界 L = {mat.maxHearDist.toFixed(1)} m
              </text>

              {/* Listener figure */}
              <g transform={`translate(${104 + distance * 30}, 70)`}>
                <circle cx="0" cy="0" r="10" fill={canHear ? '#E11D48' : '#059669'} />
                <line x1="0" y1="10" x2="0" y2="38" stroke={canHear ? '#E11D48' : '#059669'} strokeWidth="3.5" />
                <line x1="-10" y1="22" x2="10" y2="22" stroke={canHear ? '#E11D48' : '#059669'} strokeWidth="2.5" />
                <line x1="0" y1="38" x2="-9" y2="56" stroke={canHear ? '#E11D48' : '#059669'} strokeWidth="2.5" />
                <line x1="0" y1="38" x2="9" y2="56" stroke={canHear ? '#E11D48' : '#059669'} strokeWidth="2.5" />
                <text
                  x="0"
                  y="74"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={canHear ? '#BE123C' : '#047857'}
                >
                  {canHear ? '还能听到' : '刚好听不见！'}
                </text>
              </g>

              {/* Distance ruler */}
              <line x1="104" y1="164" x2="560" y2="164" stroke="#64748B" strokeWidth="1.5" />
              {[0, 3, 6, 9, 12, 15].map((m) => (
                <g key={m}>
                  <line x1={104 + m * 30} y1="159" x2={104 + m * 30} y2="169" stroke="#64748B" />
                  <text x={104 + m * 30} y="180" textAnchor="middle" fontSize="10" fill="#475569">
                    {m} m
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div>
              <div className="text-xs font-medium text-slate-500 mb-2">选择房间内衬隔音材料</div>
              <div className="space-y-1.5">
                {MATERIALS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMatId(m.id)}
                    className={`w-full text-left px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer flex justify-between ${
                      matId === m.id
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{m.name}</span>
                    <span className="font-mono tabular-nums">L = {m.maxHearDist.toFixed(1)} m</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">人离隔音盒距离</span>
                <span className="font-mono font-bold text-sky-700 tabular-nums">{distance.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="0.2"
                value={distance}
                onChange={(e) => setDistance(parseFloat(e.target.value))}
                className="w-full lab-slider"
              />
              <div className="text-xs text-slate-600 mt-1.5">
                人耳处估算响度：<strong className="font-mono">{estDb} dB</strong> · {mat.desc}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
