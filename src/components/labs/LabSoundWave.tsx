import { useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';

type Timbre = 'tuning-fork' | 'flute' | 'erhu' | 'piano';

export function LabSoundWave() {
  const [tab, setTab] = useState<'scope' | 'bottles'>('scope');

  // Tab 1: Oscilloscope
  const [freq, setFreq] = useState(440); // Hz (220..880)
  const [amp, setAmp] = useState(65); // % (20..95)
  const [timbre, setTimbre] = useState<Timbre>('tuning-fork');
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Tab 2: Blow vs Tap Water Bottles
  const [playMethod, setPlayMethod] = useState<'blow' | 'tap'>('blow');
  const [waterLevel, setWaterLevel] = useState(50); // 10..85 %

  const playTone = (frequency: number, amplitudePct: number, toneType: Timbre) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type =
        toneType === 'tuning-fork'
          ? 'sine'
          : toneType === 'flute'
            ? 'triangle'
            : toneType === 'erhu'
              ? 'sawtooth'
              : 'square';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      const peakGain = (amplitudePct / 100) * 0.22;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.01, peakGain), ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // Ignore audio errors if browser blocks AudioContext
    }
  };

  // Build oscilloscope SVG path
  const buildWavePath = (frequency: number, amplitude: number, tType: Timbre) => {
    const cycles = (frequency / 440) * 3; // 1.5 to 6 cycles
    const maxY = (amplitude / 100) * 78;
    const pts: string[] = [];
    for (let x = 0; x <= 520; x += 2) {
      const phase = (x / 520) * cycles * Math.PI * 2;
      let yNorm = Math.sin(phase);
      if (tType === 'flute') {
        yNorm = 0.78 * Math.sin(phase) + 0.22 * Math.sin(2 * phase + 0.3);
      } else if (tType === 'erhu') {
        yNorm = 0.65 * Math.sin(phase) + 0.25 * Math.sin(2 * phase) + 0.14 * Math.sin(3 * phase) + 0.08 * Math.sin(4 * phase);
      } else if (tType === 'piano') {
        yNorm = 0.72 * Math.sin(phase) + 0.24 * Math.sin(3 * phase) - 0.12 * Math.sin(5 * phase);
      }
      const py = 110 - yNorm * maxY;
      pts.push(`${x === 0 ? 'M' : 'L'} ${x + 30} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Bottle pitch logic
  // Blow: more water -> shorter air column -> HIGHER frequency (300 -> 780 Hz)
  // Tap: more water -> heavier bottle+water -> LOWER frequency (780 -> 300 Hz)
  const bottleFreq =
    playMethod === 'blow'
      ? Math.round(280 + (waterLevel / 100) * 520)
      : Math.round(800 - (waterLevel / 100) * 520);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('scope')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'scope' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          示波器三要素实时实验室
        </button>
        <button
          type="button"
          onClick={() => setTab('bottles')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'bottles' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          吹水瓶（空气柱）vs 敲水瓶（瓶与水）
        </button>
      </div>

      {tab === 'scope' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>虚拟示波器屏幕 · 纵轴：振幅（响度） · 横轴：时间（疏密=音调）</span>
              <button
                type="button"
                onClick={() => playTone(freq, amp, timbre)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-sky-500 hover:bg-sky-400 text-white rounded-lg cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                试听此声波
              </button>
            </div>
            <svg viewBox="0 0 580 220" className="w-full h-auto rounded-lg bg-slate-950 border border-slate-800 select-none">
              {/* Grid */}
              {[30, 70, 110, 150, 190].map((y) => (
                <line
                  key={y}
                  x1="30"
                  y1={y}
                  x2="550"
                  y2={y}
                  stroke={y === 110 ? '#475569' : '#1E293B'}
                  strokeWidth={y === 110 ? 1.5 : 1}
                />
              ))}
              {Array.from({ length: 11 }, (_, i) => 30 + i * 52).map((x) => (
                <line key={x} x1={x} y1="20" x2={x} y2="200" stroke="#1E293B" strokeWidth="1" />
              ))}

              {/* Wave */}
              <path
                d={buildWavePath(freq, amp, timbre)}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="bg-slate-800/80 rounded-lg p-2.5 text-slate-200">
                <div className="text-slate-400">频率（音调）</div>
                <div className="font-mono text-sm font-bold text-sky-400 tabular-nums mt-0.5">{freq} Hz</div>
              </div>
              <div className="bg-slate-800/80 rounded-lg p-2.5 text-slate-200">
                <div className="text-slate-400">振幅（响度）</div>
                <div className="font-mono text-sm font-bold text-emerald-400 tabular-nums mt-0.5">{amp}%</div>
              </div>
              <div className="bg-slate-800/80 rounded-lg p-2.5 text-slate-200">
                <div className="text-slate-400">波形形状（音色）</div>
                <div className="text-sm font-bold text-amber-300 mt-0.5">
                  {timbre === 'tuning-fork'
                    ? '音叉（纯正弦）'
                    : timbre === 'flute'
                      ? '竹笛'
                      : timbre === 'erhu'
                        ? '二胡'
                        : '钢琴'}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">调节频率（改变音调）</span>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{freq} Hz</span>
                </div>
                <input
                  type="range"
                  min="220"
                  max="880"
                  step="10"
                  value={freq}
                  onChange={(e) => setFreq(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>低沉（波稀疏）</span>
                  <span>尖细（波密集）</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">调节振幅（改变响度）</span>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{amp}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="95"
                  step="5"
                  value={amp}
                  onChange={(e) => setAmp(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>轻声（波矮）</span>
                  <span>洪亮（波高）</span>
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500 mb-2">切换发声体（改变音色波形）</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'tuning-fork', label: '音叉（纯音）' },
                    { id: 'flute', label: '竹笛' },
                    { id: 'erhu', label: '二胡' },
                    { id: 'piano', label: '钢琴' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTimbre(item.id as Timbre)}
                      className={`py-2 px-3 text-sm font-medium rounded-lg border cursor-pointer ${
                        timbre === item.id
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-3 text-xs text-slate-700 leading-relaxed">
              课堂观察：拖动频率只变疏密、不动高低；拖动振幅只变高低、不动疏密 → 音调与响度完全独立！
            </div>
          </div>
        </div>
      )}

      {tab === 'bottles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlayMethod('blow')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    playMethod === 'blow'
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  用嘴吹瓶口（空气柱发声）
                </button>
                <button
                  type="button"
                  onClick={() => setPlayMethod('tap')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    playMethod === 'tap'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  用筷子敲瓶身（瓶和水发声）
                </button>
              </div>
              <button
                type="button"
                onClick={() => playTone(bottleFreq, 75, playMethod === 'blow' ? 'flute' : 'tuning-fork')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {playMethod === 'blow' ? '吹响水瓶' : '敲响水瓶'}
              </button>
            </div>

            <svg viewBox="0 0 500 220" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* 5 preset bottles from empty to full */}
              {[15, 32, 50, 68, 85].map((lvl, idx) => {
                const bx = 55 + idx * 84;
                const active = Math.abs(lvl - waterLevel) <= 9;
                const waterH = (lvl / 100) * 116;
                const airH = 116 - waterH;
                const f =
                  playMethod === 'blow'
                    ? Math.round(280 + (lvl / 100) * 520)
                    : Math.round(800 - (lvl / 100) * 520);
                return (
                  <g
                    key={lvl}
                    className="cursor-pointer"
                    onClick={() => {
                      setWaterLevel(lvl);
                      playTone(f, 75, playMethod === 'blow' ? 'flute' : 'tuning-fork');
                    }}
                  >
                    {/* Bottle neck */}
                    <rect x={bx + 14} y="32" width="24" height="22" fill="#F8FAFC" stroke={active ? '#0284C7' : '#64748B'} strokeWidth={active ? 2.4 : 1.5} />
                    {/* Bottle body */}
                    <rect x={bx} y="54" width="52" height="122" rx="8" fill="#F8FAFC" stroke={active ? '#0284C7' : '#64748B'} strokeWidth={active ? 2.4 : 1.5} />

                    {/* Air column highlight when blow */}
                    <rect
                      x={bx + 3}
                      y="57"
                      width="46"
                      height={airH}
                      fill={playMethod === 'blow' ? '#FEF08A' : 'transparent'}
                      opacity={active ? 0.75 : 0.3}
                    />

                    {/* Water body highlight when tap */}
                    <rect
                      x={bx + 3}
                      y={57 + airH}
                      width="46"
                      height={waterH}
                      rx="4"
                      fill={playMethod === 'tap' ? '#FB7185' : '#38BDF8'}
                      opacity={active ? 0.8 : 0.45}
                    />

                    <text x={bx + 26} y="196" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                      水位 {lvl}%
                    </text>
                    <text
                      x={bx + 26}
                      y="211"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill={playMethod === 'blow' ? '#0369A1' : '#BE123C'}
                    >
                      {f} Hz
                    </text>
                  </g>
                );
              })}
              <text x="250" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="#475569">
                点击任意水瓶直接试听音调高低变化（高亮区 = 主要振动发声体）
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">调节瓶内水位高度</span>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{waterLevel}%</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="85"
                  step="1"
                  value={waterLevel}
                  onChange={(e) => setWaterLevel(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">当前发声方式</span>
                  <span className="font-semibold text-slate-900">
                    {playMethod === 'blow' ? '用嘴吹瓶口' : '用筷子敲瓶身'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">主要振动发声体</span>
                  <span className="font-semibold text-sky-700">
                    {playMethod === 'blow' ? '瓶内上方空气柱' : '玻璃瓶与瓶内水'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">当前发声频率</span>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">{bottleFreq} Hz</span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-950 leading-relaxed">
                <strong>考场防混口诀：</strong>
                <br />• <strong>吹瓶 / 灌开水</strong> → 空气柱振动 → 水越多空气柱越短 → <strong>音调越高</strong>！
                <br />• <strong>敲瓶身</strong> → 瓶和水振动 → 水越少质量越轻越易振 → <strong>音调越高</strong>！
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
