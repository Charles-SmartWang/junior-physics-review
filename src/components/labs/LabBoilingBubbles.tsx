import { useEffect, useState } from 'react';

export function LabBoilingBubbles() {
  const [tab, setTab] = useState<'bubbles' | 'salt' | 'tube'>('bubbles');
  const [isBoiling, setIsBoiling] = useState(true);
  const [tick, setTick] = useState(0);

  // Tab 3: FC Q29 vs LS Q26 tube-in-beaker switch
  const [beakerLiquid, setBeakerLiquid] = useState<'pure' | 'salt'>('pure');

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 100);
    }, 60);
    return () => window.clearInterval(id);
  }, []);

  const bubbles = [
    { x: 118, offset: 0 },
    { x: 152, offset: 25 },
    { x: 185, offset: 52 },
    { x: 215, offset: 76 },
    { x: 138, offset: 40 },
    { x: 170, offset: 88 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'bubbles', label: '沸腾前 vs 沸腾时气泡动态' },
          { id: 'salt', label: '盐水 vs 纯水沸腾（凉山州第26题）' },
          { id: 'tube', label: '试管套烧杯沸腾条件（涪城第29题）' },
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

      {tab === 'bubbles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsBoiling(false)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  !isBoiling ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                沸腾前（约 92 ℃ · 气泡由大变小）
              </button>
              <button
                type="button"
                onClick={() => setIsBoiling(true)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  isBoiling ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                沸腾时（100 ℃ · 气泡由小变大）
              </button>
            </div>

            <svg viewBox="0 0 340 245" className="w-full max-w-[340px] h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Beaker */}
              <path d="M 92 46 L 92 186 Q 92 196 102 196 L 238 196 Q 248 196 248 186 L 248 46" fill="none" stroke="#334155" strokeWidth="3" />
              {/* Water */}
              <rect x="95" y="74" width="150" height="120" fill="#BAE6FD" opacity="0.65" />
              {/* Temperature gradient indicator */}
              <text x="256" y="92" fontSize="10.5" fontWeight="600" fill={isBoiling ? '#DC2626' : '#0369A1'}>
                {isBoiling ? '上层 100 ℃' : '上层 88 ℃（凉）'}
              </text>
              <text x="256" y="184" fontSize="10.5" fontWeight="600" fill="#DC2626">
                {isBoiling ? '下层 100 ℃' : '下层 98 ℃（热）'}
              </text>

              {/* Animated rising bubbles */}
              {bubbles.map((b, i) => {
                const progress = ((tick + b.offset) % 100) / 100; // 0 (bottom) -> 1 (top)
                const cy = 186 - progress * 108;
                const r = isBoiling ? 3 + progress * 9 : 10 - progress * 7.5;
                return (
                  <circle
                    key={i}
                    cx={b.x + Math.sin(progress * 6 + i) * 3}
                    cy={cy}
                    r={Math.max(1.8, r)}
                    fill="#FFFFFF"
                    stroke="#0284C7"
                    strokeWidth="1.4"
                    opacity={isBoiling ? 0.9 : 1 - progress * 0.4}
                  />
                );
              })}

              {/* Flame */}
              <path d="M 155 232 Q 170 202 185 232 Q 170 222 155 232 Z" fill="#F97316" />
              <path d="M 162 232 Q 170 212 178 232 Z" fill="#FDE047" />
              <line x1="84" y1="200" x2="256" y2="200" stroke="#475569" strokeWidth="4" />
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-center gap-4">
            <div className={`p-4 rounded-xl border space-y-2 ${isBoiling ? 'bg-rose-50/70 border-rose-200' : 'bg-amber-50/70 border-amber-200'}`}>
              <div className="text-base font-bold text-slate-900">
                {isBoiling ? '沸腾时：气泡上升由小变大（对应图 a）' : '沸腾前：气泡上升由大变小（对应图 b）'}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {isBoiling
                  ? '上下水温全部达到沸点，气泡上升时四周不断有水汽化成水蒸气涌入气泡，加上向上水的压强变小，气泡体积越来越大，到达水面破裂！'
                  : '底部水温高产生气泡，上升到温度较低的上层水时，气泡内水蒸气遇冷液化成水，导致气泡越来越小甚至消失！'}
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed">
              <strong>考试秒杀记法：</strong>看上面气泡大还是下面气泡大——<strong>上大下小 = 沸腾时</strong>；<strong>下大上小 = 沸腾前</strong>。
            </div>
          </div>
        </div>
      )}

      {tab === 'salt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <svg viewBox="0 0 460 230" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              <line x1="56" y1="196" x2="430" y2="196" stroke="#0F172A" strokeWidth="1.8" />
              <line x1="56" y1="196" x2="56" y2="22" stroke="#0F172A" strokeWidth="1.8" />
              <text x="434" y="200" fontSize="11" fontWeight="600" fill="#0F172A">t/s</text>
              <text x="56" y="16" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">温度/℃</text>

              {[90, 94, 98, 102].map((deg) => {
                const y = 196 - ((deg - 90) / 12) * 156;
                return (
                  <g key={deg}>
                    <line x1="56" y1={y} x2="416" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                    <text x="48" y={y + 4} textAnchor="end" fontSize="11" fill="#475569">{deg}</text>
                  </g>
                );
              })}

              {/* Saltwater: 90 -> 101.5 at 60s, flat */}
              <path d="M 56 196 Q 170 74 260 46 L 410 46" fill="none" stroke="#E11D48" strokeWidth="3" />
              <text x="342" y="38" fontSize="12" fontWeight="700" fill="#E11D48">盐水（沸点约 101.5 ℃）</text>

              {/* Pure water: 90 -> 98 at 70s, flat */}
              <path d="M 56 196 Q 180 124 295 92 L 410 92" fill="none" stroke="#0284C7" strokeWidth="3" />
              <text x="348" y="84" fontSize="12" fontWeight="700" fill="#0284C7">纯水（沸点 98 ℃）</text>
            </svg>
          </div>
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-center gap-3 text-sm text-slate-700 leading-relaxed">
            <div className="font-bold text-slate-900">凉山州第 26 题核心结论</div>
            <p>① 等质量盐水比纯水<strong>升温更快</strong>，且<strong>沸点更高</strong>（101.5 ℃ &gt; 98 ℃），因此“水中加盐能更快煮熟鸡蛋”的猜想正确。</p>
            <p>② 纯水沸点 98 ℃ &lt; 100 ℃，说明当地大气压<strong>低于</strong>标准大气压（凉山州西昌海拔约 1500 m，气压偏低！）。</p>
          </div>
        </div>
      )}

      {tab === 'tube' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setBeakerLiquid('pure')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  beakerLiquid === 'pure' ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                绵阳涪城第 29 题：烧杯装纯水（99 ℃）
              </button>
              <button
                type="button"
                onClick={() => setBeakerLiquid('salt')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  beakerLiquid === 'salt' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                凉山州第 26 题（4）：烧杯装盐水（101.5 ℃）
              </button>
            </div>

            <svg viewBox="0 0 360 225" className="w-full max-w-[360px] h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Outer Beaker */}
              <path d="M 96 58 L 96 184 Q 96 194 106 194 L 254 194 Q 264 194 264 184 L 264 58" fill="none" stroke="#334155" strokeWidth="3" />
              <rect x="99" y="84" width="162" height="108" fill={beakerLiquid === 'salt' ? '#FECDD3' : '#BAE6FD'} opacity="0.65" />

              {/* Inner Test Tube (Pure Water) */}
              <path d="M 160 32 L 160 156 Q 160 172 180 172 Q 200 172 200 156 L 200 32" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.4" />
              <rect x="162" y="96" width="36" height="68" rx="10" fill="#7DD3FC" opacity="0.8" />

              {/* Outer boiling bubbles (always boiling) */}
              {[118, 138, 224, 244].map((x, idx) => {
                const p = ((tick + idx * 27) % 100) / 100;
                return <circle key={idx} cx={x} cy={186 - p * 95} r={2.5 + p * 6} fill="#FFF" stroke="#0284C7" />;
              })}

              {/* Inner tube bubbles: only boil when beaker has saltwater! */}
              {beakerLiquid === 'salt' &&
                [172, 188].map((x, idx) => {
                  const p = ((tick + idx * 45) % 100) / 100;
                  return <circle key={idx} cx={x} cy={162 - p * 58} r={2 + p * 4.5} fill="#FFF" stroke="#E11D48" />;
                })}

              {/* Temperature callouts */}
              <text x="180" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0369A1">
                试管纯水：{beakerLiquid === 'pure' ? '99 ℃（不沸腾！）' : '98 ℃（持续吸热，沸腾！）'}
              </text>
              <text x="272" y="140" fontSize="11" fontWeight="700" fill={beakerLiquid === 'salt' ? '#BE123C' : '#0369A1'}>
                {beakerLiquid === 'pure' ? '烧杯纯水 99 ℃' : '烧杯盐水 101.5 ℃'}
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-center gap-3">
            <div
              className={`p-4 rounded-xl border text-sm leading-relaxed ${
                beakerLiquid === 'pure'
                  ? 'bg-sky-50 border-sky-200 text-sky-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              {beakerLiquid === 'pure' ? (
                <>
                  <div className="font-bold mb-1">结论：试管中的水【不会沸腾】</div>
                  烧杯和试管都是纯水，沸点均为 99 ℃。试管水温升到 99 ℃ 后与烧杯水温相等，<strong>没有温度差，无法继续吸热</strong>，不满足沸腾双条件！因此第 10 min 时烧杯是图(a)沸腾，试管是图(b)未沸腾。
                </>
              ) : (
                <>
                  <div className="font-bold mb-1">结论：试管中的水【会沸腾】</div>
                  烧杯中是盐水（沸点 101.5 ℃ 高于试管纯水沸点 98 ℃），存在持续温差，试管中的纯水达到沸点后<strong>仍能从盐水中继续吸热</strong>，因此能够剧烈沸腾！
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
