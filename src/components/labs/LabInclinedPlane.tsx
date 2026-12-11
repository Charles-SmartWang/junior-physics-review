import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, AlertTriangle } from 'lucide-react';
import { MathFormula } from '../MathText';

type SegmentMode = 'full' | 'upper' | 'lower-right' | 'lower-wrong';

export function LabInclinedPlane() {
  const [tab, setTab] = useState<'ramp' | 'echo'>('ramp');

  // Tab 1: Inclined Plane (AZ Q23: 80.0 cm -> 40.0 cm -> 0.0 cm)
  const [slopeDeg, setSlopeDeg] = useState(12); // 8..32 deg
  const [mode, setMode] = useState<SegmentMode>('full');
  const [running, setRunning] = useState(false);
  const [simTime, setSimTime] = useState(0);

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  // Physics acceleration a = g * sin(theta) * frictionFactor (in cm/s^2)
  const accel = 980 * Math.sin((slopeDeg * Math.PI) / 180) * 0.12; // ~ 24 cm/s^2 at 12 deg
  const tFull = Math.sqrt((2 * 80) / accel);
  const tUpper = Math.sqrt((2 * 40) / accel);
  const tLowerRight = tFull - tUpper;
  const tLowerWrong = Math.sqrt((2 * 40) / accel); // starting from rest at B

  const targetTime =
    mode === 'full'
      ? tFull
      : mode === 'upper'
        ? tUpper
        : mode === 'lower-right'
          ? tFull
          : tLowerWrong;

  useEffect(() => {
    if (!running) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;
      setSimTime((prev) => {
        const next = prev + dt;
        if (next >= targetTime) {
          setRunning(false);
          return targetTime;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, targetTime]);

  // Calculate cart position in cm (80 down to 0)
  let cartCm = 80;
  if (mode === 'lower-wrong') {
    cartCm = Math.max(0, 40 - 0.5 * accel * simTime * simTime);
  } else if (mode === 'upper') {
    cartCm = Math.max(40, 80 - 0.5 * accel * simTime * simTime);
  } else {
    cartCm = Math.max(0, 80 - 0.5 * accel * simTime * simTime);
  }

  const vFull = 80 / tFull;
  const vUpper = 40 / tUpper;
  const vLowerRight = 40 / tLowerRight;
  const vLowerWrong = 40 / tLowerWrong;
  const reactionErrorPct = Math.min(45, (0.2 / tLowerRight) * 100);

  // Tab 2: Ultrasonic Echo Ranging
  const [wallDist, setWallDist] = useState(51); // meters
  const [echoProgress, setEchoProgress] = useState(0); // 0..1 (0..0.5 going, 0.5..1 returning)
  const [echoPlaying, setEchoPlaying] = useState(false);
  const echoRafRef = useRef<number | null>(null);
  const echoLastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!echoPlaying) {
      if (echoRafRef.current) cancelAnimationFrame(echoRafRef.current);
      echoLastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (echoLastRef.current === null) echoLastRef.current = now;
      const dt = (now - echoLastRef.current) / 1000;
      echoLastRef.current = now;
      setEchoProgress((prev) => {
        const next = prev + dt * 0.45;
        if (next >= 1) {
          setEchoPlaying(false);
          return 1;
        }
        return next;
      });
      echoRafRef.current = requestAnimationFrame(tick);
    };
    echoRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (echoRafRef.current) cancelAnimationFrame(echoRafRef.current);
    };
  }, [echoPlaying]);

  const roundTripTime = (2 * wallDist) / 340;
  const waveX =
    echoProgress <= 0.5
      ? 90 + (echoProgress * 2) * (wallDist * 4.2)
      : 90 + ((1 - echoProgress) * 2) * (wallDist * 4.2);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('ramp')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'ramp' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          斜面测小车速度（绵阳安州第23题）
        </button>
        <button
          type="button"
          onClick={() => setTab('echo')}
          className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'echo' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          超声波测距往返除以 2 动画
        </button>
      </div>

      {tab === 'ramp' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'full', label: '测全程 AC (80 cm)' },
                  { id: 'upper', label: '测上半程 AB (40 cm)' },
                  { id: 'lower-right', label: '下半程 BC（正确：t全−t上）' },
                  { id: 'lower-wrong', label: '错误示范：B 点静止释放' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMode(m.id as SegmentMode);
                      setRunning(false);
                      setSimTime(0);
                    }}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      mode === m.id
                        ? m.id === 'lower-wrong'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSimTime(0);
                    setRunning(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  释放小车
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setSimTime(0);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  复位
                </button>
              </div>
            </div>

            <svg viewBox="0 0 600 245" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Ground line */}
              <line x1="20" y1="215" x2="580" y2="215" stroke="#334155" strokeWidth="3" />

              {/* Support block on right */}
              {(() => {
                const rad = (slopeDeg * Math.PI) / 180;
                const rampLen = 460;
                const xC = 75;
                const yC = 212;
                const xTop = xC + rampLen * Math.cos(rad);
                const yTop = yC - rampLen * Math.sin(rad);
                const cmToPos = (cm: number) => {
                  const frac = cm / 90;
                  return {
                    x: xC + rampLen * frac * Math.cos(rad),
                    y: yC - rampLen * frac * Math.sin(rad),
                  };
                };
                const posCart = cmToPos(cartCm);
                const posB = cmToPos(40);
                const posA = cmToPos(80);
                const stopPos = mode === 'upper' ? posB : cmToPos(0);

                return (
                  <>
                    {/* Wooden support block */}
                    <rect
                      x={xTop - 36}
                      y={yTop + 4}
                      width="36"
                      height={Math.max(10, yC - yTop - 4)}
                      fill="#B45309"
                      stroke="#78350F"
                      strokeWidth="1.5"
                    />

                    {/* Inclined ruler ramp */}
                    <g transform={`translate(${xC}, ${yC}) rotate(${-slopeDeg})`}>
                      <rect x="0" y="0" width={rampLen} height="22" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
                      {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((cm) => {
                        const px = (cm / 90) * rampLen;
                        return (
                          <g key={cm}>
                            <line x1={px} y1="0" x2={px} y2="9" stroke="#0F172A" strokeWidth="1.4" />
                            <text x={px} y="18" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F172A">
                              {cm}
                            </text>
                          </g>
                        );
                      })}
                      {/* Metal stopper */}
                      <rect
                        x={mode === 'upper' ? (40 / 90) * rampLen - 5 : -4}
                        y="-28"
                        width="5"
                        height="28"
                        fill="#334155"
                      />
                    </g>

                    {/* Labels A, B, C */}
                    <text x={posA.x} y={posA.y - 36} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0369A1">
                      A (80.0 cm)
                    </text>
                    <text x={posB.x} y={posB.y - 36} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0369A1">
                      B (40.0 cm)
                    </text>
                    <text x={xC - 12} y={yC - 34} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0369A1">
                      C (0.0 cm)
                    </text>

                    {/* Cart */}
                    <g transform={`translate(${posCart.x}, ${posCart.y}) rotate(${-slopeDeg})`}>
                      <rect x="0" y="-22" width="38" height="16" rx="3" fill={mode === 'lower-wrong' ? '#E11D48' : '#0284C7'} />
                      <circle cx="8" cy="-4" r="4" fill="#0F172A" />
                      <circle cx="30" cy="-4" r="4" fill="#0F172A" />
                    </g>

                    {/* Impact label */}
                    {!running && simTime > 0 && (
                      <text x={stopPos.x + 12} y={stopPos.y - 44} fontSize="11" fontWeight="700" fill="#059669">
                        撞击金属片！t = {simTime.toFixed(2)} s
                      </text>
                    )}
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">调节斜面坡度 θ</span>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{slopeDeg}°</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="30"
                  step="1"
                  value={slopeDeg}
                  onChange={(e) => {
                    setSlopeDeg(parseInt(e.target.value, 10));
                    setRunning(false);
                    setSimTime(0);
                  }}
                  className="w-full lab-slider"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>缓坡（易计时，误差小）</span>
                  <span>陡坡（过快，误差大）</span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-2 tabular-nums">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">上半程 <MathFormula latex="v_{AB}" />（40.0 cm）</span>
                  <span className="font-mono font-semibold">{vUpper.toFixed(1)} cm/s（{tUpper.toFixed(2)} s）</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">全程 <MathFormula latex="v_{AC}" />（80.0 cm）</span>
                  <span className="font-mono font-semibold">{vFull.toFixed(1)} cm/s（{tFull.toFixed(2)} s）</span>
                </div>
                <div className="flex justify-between items-center text-emerald-700 font-semibold">
                  <span>正确下半程 <MathFormula latex="v_{BC}" /></span>
                  <span className="font-mono">{vLowerRight.toFixed(1)} cm/s（{tLowerRight.toFixed(2)} s）</span>
                </div>
                {mode === 'lower-wrong' && (
                  <div className="flex justify-between items-center text-rose-700 font-semibold pt-1.5 border-t border-rose-200">
                    <span>错误中点释放 <MathFormula latex="v_{\text{错}}" /></span>
                    <span className="font-mono">{vLowerWrong.toFixed(1)} cm/s（严重偏小！）</span>
                  </div>
                )}
              </div>

              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed flex gap-2 ${
                  slopeDeg > 20
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-sky-50/70 border-sky-200 text-slate-700'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  按人手反应时间 0.2 s 估算，当前坡度下半程计时相对误差约{' '}
                  <strong className="font-mono">{reactionErrorPct.toFixed(0)}%</strong>。
                  {slopeDeg > 20
                    ? ' 坡度太陡，小车滑得太快导致计时误差飙升！'
                    : ' 较小坡度能有效延长运动时间，减小计时误差。'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'echo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">声速 v声 = 340 m/s（15 ℃ 空气）</span>
              <button
                type="button"
                onClick={() => {
                  setEchoProgress(0);
                  setEchoPlaying(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                发射超声波
              </button>
            </div>
            <svg viewBox="0 0 600 180" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              {/* Emitter/Receiver */}
              <rect x="30" y="65" width="56" height="50" rx="6" fill="#0F172A" />
              <text x="58" y="94" textAnchor="middle" fontSize="11" fontWeight="600" fill="#FFF">测距仪</text>

              {/* Wall */}
              <rect x={90 + wallDist * 4.2} y="30" width="18" height="120" rx="2" fill="#64748B" />
              <text x={99 + wallDist * 4.2} y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
                障碍物
              </text>

              {/* Distance line */}
              <line x1="88" y1="152" x2={90 + wallDist * 4.2} y2="152" stroke="#94A3B8" strokeWidth="1.5" />
              <text x={89 + wallDist * 2.1} y="168" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0369A1">
                单程距离 s = {wallDist} m
              </text>

              {/* Wave pulse */}
              {echoProgress > 0 && echoProgress < 1 && (
                <g transform={`translate(${waveX}, 90)`}>
                  <circle r="10" fill={echoProgress <= 0.5 ? '#0284C7' : '#059669'} opacity="0.22" />
                  <circle r="5" fill={echoProgress <= 0.5 ? '#0284C7' : '#059669'} />
                  <text
                    y="-16"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={echoProgress <= 0.5 ? '#0284C7' : '#059669'}
                  >
                    {echoProgress <= 0.5 ? '发射波 →' : '← 反射回波'}
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">障碍物距离 s</span>
                <span className="font-mono font-bold text-sky-700 tabular-nums">{wallDist} m</span>
              </div>
              <input
                type="range"
                min="17"
                max="102"
                step="1"
                value={wallDist}
                onChange={(e) => {
                  setWallDist(parseInt(e.target.value, 10));
                  setEchoProgress(0);
                  setEchoPlaying(false);
                }}
                className="w-full lab-slider"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm space-y-2.5 tabular-nums">
              <div>
                往返总时间 <MathFormula latex={`t = ${roundTripTime.toFixed(3)}\\,\\text{s}`} />
              </div>
              <div>
                声波双程总路程 <MathFormula latex={`s_{\\text{声}} = v t = ${(2 * wallDist).toFixed(0)}\\,\\text{m}`} />
              </div>
              <div className="pt-2 border-t border-slate-200 text-sky-800 font-semibold">
                单程距离 <MathFormula latex={`s = \\dfrac{1}{2} v t = ${wallDist}\\,\\text{m}`} />
              </div>
            </div>
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
              防漏坑提示：回声/超声波测距走了“去＋回”两趟，千万记得除以 2！
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
