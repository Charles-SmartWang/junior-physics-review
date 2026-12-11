import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

type RefFrame = 'ground' | 'carB' | 'carA';

export function LabRelativeMotion() {
  const [vA, setVA] = useState(5); // m/s (East positive, West negative)
  const [vB, setVB] = useState(10); // m/s
  const [refFrame, setRefFrame] = useState<RefFrame>('ground');
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;
      setTime((prev) => {
        const next = prev + dt;
        if (next >= 6) {
          setPlaying(false);
          return 6;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing]);

  // Positions on world line (m)
  const xA = vA * time;
  const xB = vB * time;

  // Shift according to reference frame so chosen reference stays visually centered
  const originShift = refFrame === 'ground' ? 0 : refFrame === 'carB' ? xB : xA;
  const basePx = 240;
  const pxPerM = 5.5;

  const worldToX = (m: number) => basePx + (m - originShift) * pxPerM;
  const dist = Math.abs(xB - xA);
  const vArelB = vA - vB;
  const isRelativeRest = vA === vB;

  const describeMotion = () => {
    if (isRelativeRest) {
      return '甲、乙两车速度大小相同且方向相同 → 彼此相对静止（相对位置始终不变）！';
    }
    if (refFrame === 'ground') {
      return `以地面为参照物：甲车以 ${Math.abs(vA)} m/s 向${vA >= 0 ? '东' : '西'}运动，乙车以 ${Math.abs(vB)} m/s 向${vB >= 0 ? '东' : '西'}运动。`;
    }
    if (refFrame === 'carB') {
      return `以乙车为参照物（假定乙车静止）：甲车以 ${Math.abs(vArelB)} m/s 相对向${vArelB > 0 ? '东（前）' : '西（后）'}运动，地面树木相对向${vB >= 0 ? '西' : '东'}倒退。`;
    }
    const vBrelA = vB - vA;
    return `以甲车为参照物（假定甲车静止）：乙车以 ${Math.abs(vBrelA)} m/s 相对向${vBrelA > 0 ? '东（前）' : '西（后）'}运动。`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
            {[
              { id: 'ground', label: '以地面为参照物' },
              { id: 'carB', label: '以乙车为参照物' },
              { id: 'carA', label: '以甲车为参照物' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRefFrame(item.id as RefFrame)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  refFrame === item.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (time >= 6) setTime(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? '暂停' : '播放动画'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setTime(0);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重置
            </button>
          </div>
        </div>

        <svg viewBox="0 0 640 220" className="w-full h-auto rounded-lg border border-slate-200 bg-white select-none">
          {/* Sky & Direction */}
          <rect x="0" y="0" width="640" height="86" fill="#F8FAFC" />
          <text x="16" y="24" fontSize="12" fontWeight="600" fill="#64748B">← 西（负方向）</text>
          <text x="624" y="24" textAnchor="end" fontSize="12" fontWeight="600" fill="#64748B">东（正方向） →</text>

          {/* Trees anchored to ground */}
          {[-40, -20, 0, 20, 40, 60, 80, 100].map((m) => {
            const tx = worldToX(m);
            if (tx < -20 || tx > 660) return null;
            return (
              <g key={m} transform={`translate(${tx}, 44)`}>
                <rect x="-3" y="22" width="6" height="20" fill="#92400E" />
                <circle cx="0" cy="14" r="13" fill="#86EFAC" stroke="#16A34A" strokeWidth="1.2" />
                <text x="0" y="54" textAnchor="middle" fontSize="10" fill="#64748B">
                  {m}m
                </text>
              </g>
            );
          })}

          {/* Road surface */}
          <rect x="0" y="96" width="640" height="106" fill="#E2E8F0" />
          <line x1="0" y1="149" x2="640" y2="149" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="12 10" />

          {/* Car A (Lane 1) */}
          <g transform={`translate(${Math.max(36, Math.min(604, worldToX(xA)))}, 110)`}>
            <rect x="-30" y="0" width="60" height="26" rx="6" fill="#E11D48" />
            <rect x="-18" y="-9" width="34" height="12" rx="4" fill="#FDA4AF" />
            <circle cx="-16" cy="26" r="6" fill="#1E293B" />
            <circle cx="16" cy="26" r="6" fill="#1E293B" />
            <text x="0" y="17" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
              甲车
            </text>
            {refFrame === 'carA' && (
              <text x="0" y="-14" textAnchor="middle" fontSize="10" fontWeight="700" fill="#E11D48">
                参照物（假定静止）
              </text>
            )}
          </g>

          {/* Car B (Lane 2) */}
          <g transform={`translate(${Math.max(36, Math.min(604, worldToX(xB)))}, 162)`}>
            <rect x="-30" y="0" width="60" height="26" rx="6" fill="#0284C7" />
            <rect x="-18" y="-9" width="34" height="12" rx="4" fill="#7DD3FC" />
            <circle cx="-16" cy="26" r="6" fill="#1E293B" />
            <circle cx="16" cy="26" r="6" fill="#1E293B" />
            <text x="0" y="17" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
              乙车
            </text>
            {refFrame === 'carB' && (
              <text x="0" y="-14" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0284C7">
                参照物（假定静止）
              </text>
            )}
          </g>

          {/* Distance indicator */}
          <text x="16" y="214" fontSize="12" fontWeight="600" fill="#0F172A">
            时刻 t = {time.toFixed(1)} s · 甲位置 {xA.toFixed(1)} m · 乙位置 {xB.toFixed(1)} m · 两车相距 {dist.toFixed(1)} m
          </text>
        </svg>

        <div className="bg-sky-50/70 border border-sky-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-800">
          <span className="font-semibold text-sky-900">视角结论：</span>
          {describeMotion()}
        </div>
      </div>

      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">甲车速度（正东 / 负西）</span>
              <span className="font-mono font-semibold text-rose-700 tabular-nums">{vA} m/s</span>
            </div>
            <input
              type="range"
              min="-15"
              max="20"
              step="1"
              value={vA}
              onChange={(e) => setVA(parseInt(e.target.value, 10))}
              className="w-full lab-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">乙车速度（正东 / 负西）</span>
              <span className="font-mono font-semibold text-sky-700 tabular-nums">{vB} m/s</span>
            </div>
            <input
              type="range"
              min="-15"
              max="20"
              step="1"
              value={vB}
              onChange={(e) => setVB(parseInt(e.target.value, 10))}
              className="w-full lab-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">手动拖动时刻 t</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{time.toFixed(1)} s</span>
            </div>
            <input
              type="range"
              min="0"
              max="6"
              step="0.1"
              value={time}
              onChange={(e) => {
                setPlaying(false);
                setTime(parseFloat(e.target.value));
              }}
              className="w-full lab-slider"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="text-xs font-medium text-slate-500">一键课堂情景预设</div>
            <button
              type="button"
              onClick={() => {
                setVA(5);
                setVB(10);
                setRefFrame('carB');
                setTime(3);
                setPlaying(false);
              }}
              className="w-full text-left px-3 py-2 text-sm bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-lg cursor-pointer"
            >
              绵阳涪城第 18 题：甲 5 / 乙 10 向东（以乙看甲向西退）
            </button>
            <button
              type="button"
              onClick={() => {
                setVA(10);
                setVB(10);
                setRefFrame('carB');
                setTime(2);
                setPlaying(false);
              }}
              className="w-full text-left px-3 py-2 text-sm bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-lg cursor-pointer"
            >
              空中加油 / 阅兵引导车：同速同向（相对静止）
            </button>
            <button
              type="button"
              onClick={() => {
                setVA(10);
                setVB(-10);
                setRefFrame('carB');
                setTime(1.5);
                setPlaying(false);
              }}
              className="w-full text-left px-3 py-2 text-sm bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-lg cursor-pointer"
            >
              反例检验：速度大小都是 10 m/s 但反向 → 相对运动！
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
