import { useState } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { MathFormula } from '../MathText';

export function LabThermometer() {
  const [tab, setTab] = useState<'reading' | 'clinical' | 'straw'>('reading');

  // Tab 1: Above/Below 0℃ reading + parallax
  const [temp, setTemp] = useState(-4); // -15..25
  const [eyeAngle, setEyeAngle] = useState<'level' | 'high' | 'low'>('level');
  const perceivedTemp = eyeAngle === 'level' ? temp : eyeAngle === 'high' ? temp + 1.5 : temp - 1.5;

  // Tab 2: Clinical thermometer constriction
  const [mercuryReading, setMercuryReading] = useState(38.0);
  const [patientTemp, setPatientTemp] = useState(36.5);
  const [lastActionMsg, setLastActionMsg] = useState('当前体温计示数 38.0 ℃（刚测完发烧病人，尚未甩下）');

  const measurePatient = (t: number, label: string) => {
    setPatientTemp(t);
    if (t > mercuryReading) {
      setMercuryReading(t);
      setLastActionMsg(`直接测量${label}（${t.toFixed(1)} ℃）：高于原示数，水银受热膨胀冲过狭道，示数升至 ${t.toFixed(1)} ℃！`);
    } else {
      setLastActionMsg(
        `未甩直接测量${label}（${t.toFixed(1)} ℃）：低于原示数，但细弯管（狭道）阻止水银回流，示数保持 ${mercuryReading.toFixed(1)} ℃ 不变！`
      );
    }
  };

  // Tab 3: FC Q6 Thin vs Thick Straw DIY thermometer
  const [waterTemp, setWaterTemp] = useState(65); // 20..90
  const deltaT = waterTemp - 20;
  const hThin = deltaT * 1.45; // px
  const hThick = deltaT * 0.55; // px

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'reading', label: '零上/零下读数与视线误差' },
          { id: 'clinical', label: '体温计狭道“只升不降”模拟' },
          { id: 'straw', label: '甲细乙粗吸管对比（绵阳涪城第6题）' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === item.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'reading' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-center">
            <svg viewBox="0 0 420 260" className="w-full max-w-[420px] h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Thermometer glass tube centered at x=160; scale from -15 to +25 (40 deg -> 200px => 5px per deg) */}
              {/* y(t) = 225 - (t + 15) * 5 */}
              <rect x="142" y="18" width="36" height="226" rx="18" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
              <rect x="155" y="25" width="10" height="205" rx="5" fill="#E2E8F0" />

              {/* Red mercury column */}
              {(() => {
                const topY = 225 - (temp + 15) * 5;
                return (
                  <>
                    <rect
                      x="156"
                      y={topY}
                      width="8"
                      height={230 - topY}
                      rx="3"
                      fill="#DC2626"
                    />
                    {/* Eye parallax sightline */}
                    {(() => {
                      const eyeY = eyeAngle === 'level' ? topY : eyeAngle === 'high' ? topY - 32 : topY + 32;
                      return (
                        <g>
                          <line
                            x1="164"
                            y1={topY}
                            x2="288"
                            y2={eyeY}
                            stroke={eyeAngle === 'level' ? '#059669' : '#D97706'}
                            strokeWidth="2"
                            strokeDasharray="5 3"
                          />
                          <circle cx="298" cy={eyeY} r="10" fill={eyeAngle === 'level' ? '#D1FAE5' : '#FEF3C7'} stroke={eyeAngle === 'level' ? '#059669' : '#D97706'} strokeWidth="2" />
                          <circle cx="295" cy={eyeY} r="3.5" fill="#0F172A" />
                          <text x="315" y={eyeY + 4} fontSize="11" fontWeight="700" fill={eyeAngle === 'level' ? '#047857' : '#B45309'}>
                            {eyeAngle === 'level' ? '平视（准确）' : eyeAngle === 'high' ? '俯视（偏大！）' : '仰视（偏小！）'}
                          </text>
                        </g>
                      );
                    })()}
                  </>
                );
              })()}

              {/* Scale ticks (-15..25) */}
              {Array.from({ length: 41 }, (_, i) => i - 15).map((deg) => {
                const y = 225 - (deg + 15) * 5;
                const isTen = deg % 10 === 0;
                const isFive = deg % 5 === 0 && !isTen;
                return (
                  <g key={deg}>
                    <line
                      x1="142"
                      y1={y}
                      x2={isTen ? 124 : isFive ? 130 : 135}
                      y2={y}
                      stroke={deg === 0 ? '#0284C7' : '#334155'}
                      strokeWidth={isTen ? 1.8 : 1}
                    />
                    {isTen && (
                      <text
                        x="118"
                        y={y + 4}
                        textAnchor="end"
                        fontSize="12"
                        fontWeight="700"
                        fill={deg < 0 ? '#0284C7' : '#0F172A'}
                      >
                        {Math.abs(deg)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Direction hint */}
              <text x="52" y="96" fontSize="11" fontWeight="600" fill="#475569">0 以上</text>
              <text x="52" y="112" fontSize="10" fill="#64748B">数字向上↑增大</text>
              <text x="52" y="182" fontSize="11" fontWeight="700" fill="#0284C7">0 以下（零下）</text>
              <text x="52" y="198" fontSize="10" fill="#0369A1">数字向下↓增大</text>
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">调节真实液柱温度</span>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">{temp} ℃</span>
                </div>
                <input
                  type="range"
                  min="-14"
                  max="24"
                  step="1"
                  value={temp}
                  onChange={(e) => setTemp(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500 mb-2">切换读数视线角度</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'high', label: '俯视' },
                    { id: 'level', label: '平视（标准）' },
                    { id: 'low', label: '仰视' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setEyeAngle(item.id as typeof eyeAngle)}
                      className={`py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                        eyeAngle === item.id
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600">准确温度</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{temp} ℃</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">当前视线读数</span>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">{perceivedTemp} ℃</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setTemp(-4);
                  setEyeAngle('level');
                }}
                className="w-full py-2 px-3 text-sm font-medium bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-lg cursor-pointer"
              >
                一键演示必考坑点：-4 ℃（极易误读为 6 ℃ / 16 ℃）
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'clinical' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <svg viewBox="0 0 600 120" className="w-full h-auto select-none">
              {/* Clinical thermometer horizontal */}
              <rect x="65" y="34" width="510" height="44" rx="22" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
              {/* Bulb */}
              <ellipse cx="48" cy="56" rx="26" ry="16" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
              {/* Constriction (narrow bent neck) */}
              <path d="M 74 56 L 92 56 L 98 48 L 106 62 L 114 56" fill="none" stroke="#991B1B" strokeWidth="3.5" />
              <text x="102" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B91C1C">
                ↑ 细弯管（狭道/缩口）
              </text>

              {/* Mercury line (35..42 mapped to x=130..550 => 60px per deg) */}
              <rect
                x="114"
                y="52"
                width={16 + (mercuryReading - 35) * 60}
                height="8"
                rx="3"
                fill="#DC2626"
              />

              {/* Ticks 35..42 */}
              {[35, 36, 37, 38, 39, 40, 41, 42].map((deg) => {
                const x = 130 + (deg - 35) * 60;
                return (
                  <g key={deg}>
                    <line x1={x} y1="34" x2={x} y2="48" stroke={deg === 37 ? '#DC2626' : '#334155'} strokeWidth={deg === 37 ? 2 : 1.5} />
                    <text x={x} y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill={deg === 37 ? '#DC2626' : '#0F172A'}>
                      {deg}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMercuryReading(35.0);
                setLastActionMsg('已用力向下甩动！水银回到 35.0 ℃ 以下，现在可准确测量任何正常或发烧体温。');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white rounded-lg cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              用力向下甩回 35 ℃
            </button>
            <button
              type="button"
              onClick={() => measurePatient(36.5, '正常体温同学')}
              className="px-3.5 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg cursor-pointer"
            >
              直接测 36.5 ℃（正常人）
            </button>
            <button
              type="button"
              onClick={() => measurePatient(37.2, '37.2 ℃ 同学')}
              className="px-3.5 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg cursor-pointer"
            >
              直接测 37.2 ℃
            </button>
            <button
              type="button"
              onClick={() => measurePatient(39.2, '高烧病人')}
              className="px-3.5 py-2 text-sm font-medium bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-lg cursor-pointer"
            >
              直接测 39.2 ℃（高烧）
            </button>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-sm text-amber-950 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">
                体温计当前读数：{mercuryReading.toFixed(1)} ℃（被测人真实体温：{patientTemp.toFixed(1)} ℃）
              </div>
              <div className="mt-0.5">{lastActionMsg}</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'straw' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-center">
            <svg viewBox="0 0 420 250" className="w-full max-w-[420px] h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Hot water bath */}
              <rect x="40" y="135" width="340" height="100" rx="8" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
              <text x="210" y="226" textAnchor="middle" fontSize="11" fontWeight="600" fill="#B91C1C">
                同一杯热水（当前水温：{waterTemp} ℃）
              </text>

              {/* Bottle A (Thin straw) */}
              <g transform="translate(95, 0)">
                {/* Straw */}
                <rect x="33" y="20" width="8" height="145" fill="#F8FAFC" stroke="#334155" strokeWidth="1.5" />
                {/* Liquid column in thin straw */}
                <rect x="34.5" y={132 - hThin} width="5" height={32 + hThin} fill="#0284C7" />
                {/* Cork & Bottle */}
                <rect x="24" y="128" width="26" height="12" rx="2" fill="#475569" />
                <rect x="10" y="140" width="54" height="66" rx="10" fill="#38BDF8" opacity="0.8" stroke="#0369A1" strokeWidth="2" />
                <text x="37" y="176" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">甲（细）</text>
              </g>

              {/* Bottle B (Thick straw) */}
              <g transform="translate(245, 0)">
                {/* Straw */}
                <rect x="27" y="20" width="20" height="145" fill="#F8FAFC" stroke="#334155" strokeWidth="1.5" />
                {/* Liquid column in thick straw */}
                <rect x="29" y={132 - hThick} width="16" height={32 + hThick} fill="#0284C7" />
                {/* Cork & Bottle */}
                <rect x="22" y="128" width="30" height="12" rx="2" fill="#475569" />
                <rect x="10" y="140" width="54" height="66" rx="10" fill="#38BDF8" opacity="0.8" stroke="#0369A1" strokeWidth="2" />
                <text x="37" y="176" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">乙（粗）</text>
              </g>

              {/* Height markers */}
              <line x1="138" y1={132 - hThin} x2="270" y2={132 - hThin} stroke="#DC2626" strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="204" y={126 - hThin} textAnchor="middle" fontSize="11" fontWeight="700" fill="#DC2626">
                Δh甲 &gt; Δh乙
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">调节热水温度</span>
                <span className="font-mono font-bold text-rose-700 tabular-nums">{waterTemp} ℃</span>
              </div>
              <input
                type="range"
                min="20"
                max="85"
                step="1"
                value={waterTemp}
                onChange={(e) => setWaterTemp(parseInt(e.target.value, 10))}
                className="w-full lab-slider"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-2 leading-relaxed">
              <div>
                <strong className="text-slate-900">① 体积变化量：</strong>两瓶完全相同、装满同种水、放入同一杯热水 →{' '}
                <MathFormula latex="\Delta V_{\text{甲}} = \Delta V_{\text{乙}}" className="text-sky-800 font-semibold" />
              </div>
              <div>
                <strong className="text-slate-900">② 液柱升高高度：</strong>甲吸管横截面积 <MathFormula latex="S" /> 更小，由{' '}
                <MathFormula latex="\Delta h = \dfrac{\Delta V}{S}" /> 得 →{' '}
                <MathFormula latex="\Delta h_{\text{甲}} > \Delta h_{\text{乙}}" className="text-rose-700 font-semibold" />
              </div>
              <div className="text-xs text-slate-600 pt-1.5 border-t border-slate-200">
                结论：<strong className="text-sky-800">吸管越细，液柱升降越明显</strong>，自制温度计的灵敏度越高！
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
