import { useState } from 'react';
import { CheckCircle2, Flame, Droplets } from 'lucide-react';

const FOG_CASES = [
  {
    id: 1,
    title: '① 夏天打开电冰箱门附近的“白气”',
    source: '来自外界空气中的水蒸气',
    process: '外界较暖的水蒸气遇到冰箱逸出的冷空气，放热液化成小水珠。',
    isFromAir: true,
  },
  {
    id: 2,
    title: '② 冬天户外人不断呼出的“白气”',
    source: '来自人体肺部呼出的热水蒸气',
    process: '体内温暖的水蒸气呼出后遇到室外冷空气，放热液化成小水珠。',
    isFromAir: false,
  },
  {
    id: 3,
    title: '③ 包子店蒸笼周围烟雾缭绕的“白气”',
    source: '来自蒸笼内部冒出的热水蒸气',
    process: '锅内沸腾产生的热的水蒸气遇到外界冷空气，放热液化成小水珠。',
    isFromAir: false,
  },
  {
    id: 4,
    title: '④ 雨后萦绕在山峦上的“白气”',
    source: '来自山间空气中的水蒸气',
    process: '空气中富含的水蒸气遇山间低温气流，放热液化成悬浮小水珠（云雾）。',
    isFromAir: true,
  },
];

export function LabSublimationFog() {
  const [tab, setTab] = useState<'iodine' | 'fog' | 'splash'>('iodine');
  const [heatMethod, setHeatMethod] = useState<'water-bath' | 'alcohol-lamp'>('water-bath');
  const [selectedFog, setSelectedFog] = useState<number>(1);
  const [splashStep, setSplashStep] = useState<1 | 2 | 3>(1);

  const fogItem = FOG_CASES.find((f) => f.id === selectedFog) || FOG_CASES[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'iodine', label: '碘升华：沸水浴 vs 酒精灯直烤' },
          { id: 'fog', label: '四种“白气”归类器（绵阳安州第3题）' },
          { id: 'splash', label: '“泼水成冰”分解（绵阳安州第15题）' },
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

      {tab === 'iodine' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setHeatMethod('water-bath')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  heatMethod === 'water-bath'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <Droplets className="w-3.5 h-3.5" />
                正确方案：100 ℃ 沸水浴加热
              </button>
              <button
                type="button"
                onClick={() => setHeatMethod('alcohol-lamp')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  heatMethod === 'alcohol-lamp'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                不严谨方案：酒精灯火焰直烤（&gt;400 ℃）
              </button>
            </div>

            <svg viewBox="0 0 380 225" className="w-full max-w-[380px] h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Sealed iodine hammer bulb */}
              <rect x="174" y="24" width="32" height="90" rx="14" fill="#F3E8FF" stroke="#6B21A8" strokeWidth="2.2" />
              <circle cx="190" cy="134" r="32" fill="#E9D5FF" stroke="#6B21A8" strokeWidth="2.2" />

              {/* Purple iodine vapor */}
              <circle cx="190" cy="126" r="24" fill="#A855F7" opacity="0.35" />
              <rect x="178" y="34" width="24" height="72" rx="10" fill="#A855F7" opacity="0.28" />

              {/* Solid iodine crystals at bottom */}
              <polygon points="178,154 186,144 196,154" fill="#3B0764" />
              <polygon points="188,156 198,146 205,156" fill="#581C87" />

              {heatMethod === 'water-bath' ? (
                <>
                  {/* Boiling water beaker */}
                  <path d="M 122 104 L 122 184 Q 122 194 132 194 L 248 194 Q 258 194 258 184 L 258 104" fill="none" stroke="#0369A1" strokeWidth="2.5" />
                  <rect x="125" y="116" width="130" height="76" fill="#38BDF8" opacity="0.25" />
                  <text x="190" y="212" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">
                    沸水温度 100 ℃ &lt; 碘熔点 113.7 ℃ → 无液态碘，确证直接升华！
                  </text>
                </>
              ) : (
                <>
                  {/* Liquid melted iodine puddle! */}
                  <ellipse cx="190" cy="158" rx="22" ry="6" fill="#7E22CE" />
                  <text x="275" y="156" fontSize="11" fontWeight="700" fill="#BE123C">← 出现液态碘！</text>
                  {/* Direct alcohol flame */}
                  <path d="M 176 200 Q 190 164 204 200 Z" fill="#F97316" />
                  <path d="M 183 200 Q 190 176 197 200 Z" fill="#FDE047" />
                  <text x="190" y="216" textAnchor="middle" fontSize="12" fontWeight="700" fill="#BE123C">
                    火焰 &gt; 400 ℃ &gt; 113.7 ℃ → 先熔化成液态再汽化，干扰判断！
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-center gap-3 text-sm leading-relaxed">
            <div className="font-bold text-slate-900">课本 P80 必考实验原理对比</div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 tabular-nums">
              <div>• 固态碘的熔点：<strong>113.7 ℃</strong>，沸点：<strong>184 ℃</strong></div>
              <div>• 标准大气压沸水温度：<strong>100 ℃</strong>（&lt; 113.7 ℃）</div>
              <div>• 酒精灯外焰温度：<strong>约 400–500 ℃</strong>（远高于熔点）</div>
            </div>
            <p className="text-slate-700">
              用 100 ℃ 热水浴加热时，碘达不到熔点不会熔化，却能看到充满玻璃容器的紫色碘蒸气，从而严谨证明固态碘直接发生了<strong>升华</strong>！
            </p>
          </div>
        </div>
      )}

      {tab === 'fog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 space-y-2">
            {FOG_CASES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedFog(item.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  selectedFog === item.id
                    ? 'bg-sky-50 border-sky-500 text-sky-950'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="text-sm font-medium">{item.title}</span>
                <span
                  className={`text-xs font-semibold shrink-0 ${
                    item.isFromAir ? 'text-sky-700' : 'text-amber-700'
                  }`}
                >
                  {item.isFromAir ? '水蒸气来自空气' : '水蒸气来自内部'}
                </span>
              </button>
            ))}
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="text-base font-bold text-slate-900">{fogItem.title}</div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-2">
                <div><strong>水蒸气来源：</strong>{fogItem.source}</div>
                <div><strong>物理本质：</strong>{fogItem.process}</div>
              </div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3.5 text-xs text-emerald-950 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>绵阳安州第 3 题终极结论：</strong>①④ 的水蒸气来自外界空气，②③ 来自人体/蒸笼内部；四种“白气”本质完全相同——全是水蒸气遇冷<strong>液化放热形成的小水珠</strong>（与露珠、雾成因一致）！
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'splash' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                step: 1 as const,
                title: '第 1 步 · 泼出滚烫开水',
                badge: '液态开水（~100 ℃）',
                desc: '在零下 30 ℃ 以下极寒环境中把滚烫开水泼向空中，水滴分散，表面积急剧增大。',
              },
              {
                step: 2 as const,
                title: '第 2 步 · 瞬间剧烈汽化',
                badge: '液态 → 气态（汽化）',
                desc: '高温开水比冷水更容易迅速蒸发汽化，在空中瞬间形成浓密的水蒸气弧线。',
              },
              {
                step: 3 as const,
                title: '第 3 步 · 极寒直接凝华',
                badge: '气态 → 固态（凝华）',
                desc: '大量水蒸气遇到 -30 ℃ 以下极寒空气，迅速放热直接凝华成漫天飘落的小冰晶！',
              },
            ].map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setSplashStep(s.step)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  splashStep === s.step
                    ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-500'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-semibold text-sky-700">{s.badge}</div>
                <div className="text-base font-bold text-slate-900 mt-1">{s.title}</div>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
              </button>
            ))}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-sm text-amber-950">
            <strong>绵阳安州第 15 题官方标准答案：</strong>“泼水成冰”是水先 <strong>汽化</strong>，再发生 <strong>凝华</strong> 形成小冰晶的（注意不要答成“液态直接凝固”！）。
          </div>
        </div>
      )}
    </div>
  );
}
