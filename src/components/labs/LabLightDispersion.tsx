import { useState } from 'react';

export function LabLightDispersion() {
  const [tab, setTab] = useState<'prism' | 'rgb' | 'invisible'>('prism');
  const [rOn, setROn] = useState(255);
  const [gOn, setGOn] = useState(255);
  const [bOn, setBOn] = useState(255);
  const [invType, setInvType] = useState<'ir' | 'uv'>('ir');

  const mixColor = `rgb(${rOn}, ${gOn}, ${bOn})`;
  const getMixName = () => {
    const r = rOn > 180;
    const g = gOn > 180;
    const b = bOn > 180;
    if (r && g && b) return '白光（红 + 绿 + 蓝）';
    if (r && g && !b) return '黄光（红 + 绿）';
    if (r && !g && b) return '品红光（红 + 蓝）';
    if (!r && g && b) return '青光（绿 + 蓝）';
    if (r && !g && !b) return '纯红光';
    if (!r && g && !b) return '纯绿光';
    if (!r && !g && b) return '纯蓝光';
    if (rOn < 40 && gOn < 40 && bOn < 40) return '黑暗（无色光）';
    return '按比例混合的复色光';
  };

  const spectrum = [
    { name: '红', color: '#EF4444', y: 92 },
    { name: '橙', color: '#F97316', y: 108 },
    { name: '黄', color: '#EAB308', y: 124 },
    { name: '绿', color: '#22C55E', y: 140 },
    { name: '蓝', color: '#3B82F6', y: 156 },
    { name: '靛', color: '#4F46E5', y: 172 },
    { name: '紫', color: '#9333EA', y: 188 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('prism')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md cursor-pointer ${
            tab === 'prism' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          白光三棱镜色散与光谱区域
        </button>
        <button
          type="button"
          onClick={() => setTab('rgb')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md cursor-pointer ${
            tab === 'rgb' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          色光三原色（RGB）混合台
        </button>
        <button
          type="button"
          onClick={() => setTab('invisible')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md cursor-pointer ${
            tab === 'invisible' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          红外线 vs 紫外线应用辨析
        </button>
      </div>

      {tab === 'prism' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-900 border border-slate-700 rounded-xl p-4">
            <svg viewBox="0 0 480 250" className="w-full h-auto select-none">
              {/* Incident white light */}
              <line x1="22" y1="146" x2="176" y2="112" stroke="#FFFFFF" strokeWidth="4.5" />
              <text x="58" y="122" fontSize="11.5" fontWeight="700" fill="#F8FAFC">太阳白光（复色光）</text>

              {/* Glass Prism */}
              <polygon points="215,52 146,198 284,198" fill="#38BDF8" fillOpacity="0.18" stroke="#7DD3FC" strokeWidth="2.2" />
              <text x="215" y="186" textAnchor="middle" fontSize="11" fill="#BAE6FD">玻璃三棱镜</text>

              {/* Inside & dispersed rays */}
              {spectrum.map((band, idx) => (
                <g key={band.name}>
                  <line
                    x1="176"
                    y1="112"
                    x2={244 + idx * 2.5}
                    y2={112 + idx * 5.2}
                    stroke={band.color}
                    strokeWidth="2"
                    opacity="0.7"
                  />
                  <line
                    x1={244 + idx * 2.5}
                    y1={112 + idx * 5.2}
                    x2="396"
                    y2={band.y}
                    stroke={band.color}
                    strokeWidth="3.2"
                  />
                  <text x="412" y={band.y + 4} fontSize="11" fontWeight="700" fill={band.color}>
                    {band.name}
                  </text>
                </g>
              ))}

              {/* Screen */}
              <rect x="396" y="42" width="8" height="192" rx="2" fill="#E2E8F0" />

              {/* Infrared & Ultraviolet zones */}
              <rect x="392" y="54" width="16" height="28" rx="3" fill="#EF4444" fillOpacity="0.3" stroke="#FCA5A5" strokeDasharray="3 2" />
              <text x="414" y="71" fontSize="10.5" fontWeight="700" fill="#FCA5A5">红外线区（升温快）</text>

              <rect x="392" y="200" width="16" height="28" rx="3" fill="#A855F7" fillOpacity="0.3" stroke="#D8B4FE" strokeDasharray="3 2" />
              <text x="414" y="218" fontSize="10.5" fontWeight="700" fill="#D8B4FE">紫外线区（荧光防伪）</text>
            </svg>
          </div>
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-sm text-slate-700 leading-relaxed">
            <div className="font-bold text-slate-900">三棱镜色散四大考点</div>
            <ul className="space-y-2 text-xs">
              <li className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                1. 白光是<strong>复色光</strong>，可分解成红、橙、黄、绿、蓝、靛、紫七种色光（原理：光的折射）。
              </li>
              <li className="p-2.5 bg-rose-50/70 rounded-lg border border-rose-200 text-rose-950">
                2. <strong>红光偏折最小</strong>（在光带最上方），<strong>紫光偏折最大</strong>（偏向三棱镜底边）。
              </li>
              <li className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                3. 温度计放在<strong>红光外侧</strong>示数明显升高 → 发现<strong>红外线</strong>（热效应强）。
              </li>
              <li className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                4. 涂荧光物质的纸放在<strong>紫光外侧</strong>发光 → 发现<strong>紫外线</strong>（荧光与杀菌作用）。
              </li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'rgb' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-900 rounded-xl p-5 flex flex-col items-center justify-center gap-4">
            <div
              className="w-40 h-40 rounded-full border-4 border-white/80 shadow-lg transition-colors"
              style={{ backgroundColor: mixColor }}
            />
            <div className="text-center">
              <div className="text-base font-bold text-white">{getMixName()}</div>
              <div className="text-xs text-slate-300 font-mono mt-1">
                RGB({rOn}, {gOn}, {bOn}) · 手机/电视屏幕像素原色
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold text-rose-600">红光（Red）</span>
                <span className="font-mono text-xs">{rOn}</span>
              </div>
              <input type="range" min="0" max="255" value={rOn} onChange={(e) => setROn(Number(e.target.value))} className="w-full lab-slider" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold text-emerald-600">绿光（Green）</span>
                <span className="font-mono text-xs">{gOn}</span>
              </div>
              <input type="range" min="0" max="255" value={gOn} onChange={(e) => setGOn(Number(e.target.value))} className="w-full lab-slider" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold text-blue-600">蓝光（Blue）</span>
                <span className="font-mono text-xs">{bOn}</span>
              </div>
              <input type="range" min="0" max="255" value={bOn} onChange={(e) => setBOn(Number(e.target.value))} className="w-full lab-slider" />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { label: '白光', r: 255, g: 255, b: 255 },
                { label: '黄光(R+G)', r: 255, g: 255, b: 0 },
                { label: '品红(R+B)', r: 255, g: 0, b: 255 },
                { label: '青光(G+B)', r: 0, g: 255, b: 255 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setROn(p.r);
                    setGOn(p.g);
                    setBOn(p.b);
                  }}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'invisible' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setInvType('ir')}
            className={`text-left p-5 rounded-xl border transition-colors cursor-pointer space-y-2 ${
              invType === 'ir' ? 'bg-rose-50/70 border-rose-300' : 'bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-base font-bold text-rose-800">红外线（红光外侧 · 不可见）</div>
            <p className="text-sm text-slate-700">
              <strong>特性：</strong>热效应显著，一切物体都在辐射红外线（温度越高辐射越强），穿透云雾能力强。
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>高频应用：</strong>额温枪测体温、红外热谱图诊病、红外夜视仪、<strong>电视机遥控器</strong>、家用电取暖器、自动感应水龙头、红外制导导弹。
            </p>
          </button>

          <button
            type="button"
            onClick={() => setInvType('uv')}
            className={`text-left p-5 rounded-xl border transition-colors cursor-pointer space-y-2 ${
              invType === 'uv' ? 'bg-violet-50/70 border-violet-300' : 'bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-base font-bold text-violet-800">紫外线（紫光外侧 · 不可见）</div>
            <p className="text-sm text-slate-700">
              <strong>特性：</strong>荧光效应强、杀菌消毒能力强、化学作用强（可使底片感光）。
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>高频应用：</strong><strong>验钞机</strong>（荧光防伪）、医院手术室/病房<strong>杀菌消毒灯</strong>（看到的淡紫光是伴随的可见紫光）、适度晒太阳合成<strong>维生素 D</strong>（过量伤皮肤眼睛）。
            </p>
          </button>
        </div>
      )}
    </div>
  );
}
