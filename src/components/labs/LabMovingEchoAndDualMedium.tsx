import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { MathFormula } from '../MathText';

type EchoScenario = 'toward' | 'away' | 'valley';

export function LabMovingEchoAndDualMedium() {
  const [tab, setTab] = useState<'echo-car' | 'dual-medium'>('echo-car');

  // === Tab 1: Moving Car Echo & Double Cliff Valley ===
  const [scenario, setScenario] = useState<EchoScenario>('toward');
  const [carSpeed, setCarSpeed] = useState(20); // m/s (10..30)
  const [initDist, setInitDist] = useState(720); // m (360..850)
  const [leftCliff, setLeftCliff] = useState(340); // m for valley mode
  const [rightCliff, setRightCliff] = useState(510); // m for valley mode
  const [echoProg, setEchoProg] = useState(0); // 0..1
  const [echoPlaying, setEchoPlaying] = useState(false);

  const echoRafRef = useRef<number | null>(null);
  const echoLastRef = useRef<number | null>(null);

  const vSound = 340;
  const totalTimeToward = (2 * initDist) / (vSound + carSpeed);
  const totalTimeAway = (2 * initDist) / (vSound - carSpeed);
  const tCliff1 = (2 * leftCliff) / vSound;
  const tCliff2 = (2 * rightCliff) / vSound;
  const activeTotalTime =
    scenario === 'toward'
      ? totalTimeToward
      : scenario === 'away'
        ? totalTimeAway
        : Math.max(tCliff1, tCliff2);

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
      setEchoProg((prev) => {
        const next = prev + dt * 0.28;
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

  const curTime = echoProg * activeTotalTime;

  // Compute physical positions for toward/away (cliff at x=540, road scale)
  const cliffX = 540;
  const roadLeftX = 56;
  const roadSpanPx = cliffX - roadLeftX; // 484px represents 950m
  const maxRoadM = 950;
  const distToX = (distFromCliff: number) => cliffX - (distFromCliff / maxRoadM) * roadSpanPx;

  const carDistNow =
    scenario === 'toward'
      ? initDist - carSpeed * curTime
      : initDist + carSpeed * curTime;
  const carDistEnd =
    scenario === 'toward'
      ? initDist - carSpeed * activeTotalTime
      : initDist + carSpeed * activeTotalTime;

  const sSoundTotal = vSound * activeTotalTime;
  const sCarTotal = carSpeed * activeTotalTime;

  // Wave position for toward/away
  const tHitCliff = initDist / vSound;
  const waveDistFromCliff =
    curTime <= tHitCliff
      ? initDist - vSound * curTime
      : vSound * (curTime - tHitCliff);

  // Valley mode positions (left cliff x=55, right cliff x=565, total width = leftCliff + rightCliff)
  const valleyWidthM = leftCliff + rightCliff;
  const valleyLeftX = 55;
  const valleyRightX = 565;
  const valleySpan = valleyRightX - valleyLeftX;
  const personX = valleyLeftX + (leftCliff / valleyWidthM) * valleySpan;

  const leftWavePos = (() => {
    const tHit = leftCliff / vSound;
    if (curTime <= tHit) {
      return personX - ((vSound * curTime) / valleyWidthM) * valleySpan;
    }
    const ret = vSound * (curTime - tHit);
    return Math.min(personX, valleyLeftX + (ret / valleyWidthM) * valleySpan);
  })();
  const rightWavePos = (() => {
    const tHit = rightCliff / vSound;
    if (curTime <= tHit) {
      return personX + ((vSound * curTime) / valleyWidthM) * valleySpan;
    }
    const ret = vSound * (curTime - tHit);
    return Math.max(personX, valleyRightX - (ret / valleyWidthM) * valleySpan);
  })();

  // === Tab 2: Dual-Medium Pipe Race ===
  const [pipeLen, setPipeLen] = useState(510); // meters (20..1020)
  const [pipeFilled, setPipeFilled] = useState(false); // false = empty iron pipe (2 sounds), true = water-filled (3 sounds)
  const [raceProg, setRaceProg] = useState(0); // 0..1 (mapped to tAir)
  const [racePlaying, setRacePlaying] = useState(false);
  const raceRafRef = useRef<number | null>(null);
  const raceLastRef = useRef<number | null>(null);

  const vSteel = 5200;
  const vWater = 1500;
  const tSteel = pipeLen / vSteel;
  const tWater = pipeLen / vWater;
  const tAir = pipeLen / vSound;
  const deltaTSteelAir = tAir - tSteel;
  const deltaTSteelWater = tWater - tSteel;
  const deltaTWaterAir = tAir - tWater;
  const canHearTwo = deltaTSteelAir >= 0.1;
  const canHearThree = pipeFilled && deltaTSteelWater >= 0.1 && deltaTWaterAir >= 0.1;

  useEffect(() => {
    if (!racePlaying) {
      if (raceRafRef.current) cancelAnimationFrame(raceRafRef.current);
      raceLastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (raceLastRef.current === null) raceLastRef.current = now;
      const dt = (now - raceLastRef.current) / 1000;
      raceLastRef.current = now;
      setRaceProg((prev) => {
        const next = prev + dt * 0.32;
        if (next >= 1) {
          setRacePlaying(false);
          return 1;
        }
        return next;
      });
      raceRafRef.current = requestAnimationFrame(tick);
    };
    raceRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (raceRafRef.current) cancelAnimationFrame(raceRafRef.current);
    };
  }, [racePlaying]);

  const raceTime = raceProg * tAir;
  const fracSteel = Math.min(1, raceTime / tSteel);
  const fracWater = Math.min(1, raceTime / tWater);
  const fracAir = Math.min(1, raceTime / tAir);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'echo-car', label: '运动汽车鸣笛回声 ＋ 双崖峡谷实验室' },
          { id: 'dual-medium', label: '双介质铁管传声赛跑对比实验室' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'echo-car' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'toward', label: '① 驶向山崖（相向）' },
                  { id: 'away', label: '② 远离山崖（背向）' },
                  { id: 'valley', label: '③ 双崖峡谷两次回声' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setScenario(m.id as EchoScenario);
                      setEchoPlaying(false);
                      setEchoProg(0);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      scenario === m.id
                        ? 'bg-sky-600 text-white border-sky-600'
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
                    if (echoProg >= 1) setEchoProg(0);
                    setEchoPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  {echoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {echoPlaying ? '暂停' : '鸣笛发射'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEchoPlaying(false);
                    setEchoProg(0);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  复位
                </button>
              </div>
            </div>

            {scenario !== 'valley' ? (
              <svg viewBox="0 0 620 245" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
                {/* Road */}
                <rect x="20" y="136" width="520" height="22" fill="#E2E8F0" />
                <line x1="20" y1="147" x2="540" y2="147" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="8 6" />

                {/* Mountain cliff */}
                <path
                  d="M 540 158 L 540 34 L 568 24 L 605 56 L 605 158 Z"
                  fill="#64748B"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <text x="572" y="98" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                  山崖
                </text>

                {/* Honk origin marker A */}
                <line
                  x1={distToX(initDist)}
                  y1="44"
                  x2={distToX(initDist)}
                  y2="210"
                  stroke="#0284C7"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                <text x={distToX(initDist)} y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">
                  A 鸣笛点
                </text>

                {/* Hear echo marker B */}
                <line
                  x1={distToX(carDistEnd)}
                  y1="108"
                  x2={distToX(carDistEnd)}
                  y2="210"
                  stroke="#059669"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                {echoProg > 0.05 && (
                  <text
                    x={distToX(carDistEnd)}
                    y="102"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#047857"
                  >
                    B 听回声点
                  </text>
                )}

                {/* Outgoing sound trace */}
                {curTime > 0 && (
                  <line
                    x1={distToX(initDist)}
                    y1="72"
                    x2={curTime <= tHitCliff ? distToX(waveDistFromCliff) : cliffX}
                    y2="72"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                  />
                )}
                {/* Reflected echo trace */}
                {curTime > tHitCliff && (
                  <line
                    x1={cliffX}
                    y1="86"
                    x2={distToX(waveDistFromCliff)}
                    y2="86"
                    stroke="#059669"
                    strokeWidth="2.5"
                  />
                )}

                {/* Sound pulse dot */}
                {echoProg > 0 && (
                  <g transform={`translate(${distToX(waveDistFromCliff)}, ${curTime <= tHitCliff ? 72 : 86})`}>
                    <circle r="9" fill={curTime <= tHitCliff ? '#0284C7' : '#059669'} opacity="0.22" />
                    <circle r="4.5" fill={curTime <= tHitCliff ? '#0284C7' : '#059669'} />
                    <text
                      y="-12"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill={curTime <= tHitCliff ? '#0369A1' : '#047857'}
                    >
                      {curTime <= tHitCliff ? '声波去程 →' : '← 回声返回'}
                    </text>
                  </g>
                )}

                {/* Car */}
                <g transform={`translate(${distToX(carDistNow) - 22}, 116)`}>
                  <rect x="0" y="0" width="44" height="18" rx="4" fill="#0F172A" />
                  <rect x="8" y="3" width="12" height="6" rx="1.5" fill="#38BDF8" />
                  <rect x="24" y="3" width="12" height="6" rx="1.5" fill="#38BDF8" />
                  <circle cx="10" cy="19" r="4" fill="#334155" stroke="#FFFFFF" strokeWidth="1" />
                  <circle cx="34" cy="19" r="4" fill="#334155" stroke="#FFFFFF" strokeWidth="1" />
                </g>
                <text x={distToX(carDistNow)} y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                  {scenario === 'toward' ? `车 ${carSpeed} m/s →` : `← 车 ${carSpeed} m/s`}
                </text>

                {/* Dimension bars: s0 and s_car */}
                <line x1={distToX(initDist)} y1="184" x2={cliffX} y2="184" stroke="#0369A1" strokeWidth="1.8" />
                <text x={(distToX(initDist) + cliffX) / 2} y="178" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">
                  鸣笛时距崖 s₀ = {initDist} m
                </text>

                {/* Car displacement bar */}
                <line
                  x1={distToX(initDist)}
                  y1="210"
                  x2={distToX(carDistNow)}
                  y2="210"
                  stroke="#E11D48"
                  strokeWidth="2.5"
                />
                <text
                  x={(distToX(initDist) + distToX(carDistNow)) / 2}
                  y="228"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#BE123C"
                >
                  s车 = {(carSpeed * curTime).toFixed(0)} m
                </text>

                <text x="26" y="22" fontSize="11.5" fontWeight="600" fill="#475569">
                  时刻 t = {curTime.toFixed(2)} s / {activeTotalTime.toFixed(2)} s
                </text>
              </svg>
            ) : (
              <svg viewBox="0 0 620 245" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
                {/* Valley floor */}
                <rect x="55" y="152" width="510" height="14" fill="#CBD5E1" />
                {/* Left cliff */}
                <path d="M 15 166 L 15 44 L 46 32 L 55 48 L 55 166 Z" fill="#64748B" stroke="#334155" strokeWidth="2" />
                <text x="35" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">左崖</text>
                {/* Right cliff */}
                <path d="M 565 166 L 565 48 L 578 30 L 605 46 L 605 166 Z" fill="#64748B" stroke="#334155" strokeWidth="2" />
                <text x="585" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">右崖</text>

                {/* Person / Car at valley */}
                <circle cx={personX} cy="130" r="8" fill="#0F172A" />
                <line x1={personX} y1="138" x2={personX} y2="152" stroke="#0F172A" strokeWidth="3" />
                <text x={personX} y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                  发声点
                </text>

                {/* Left wave */}
                {echoProg > 0 && curTime <= tCliff1 + 0.01 && (
                  <g transform={`translate(${leftWavePos}, 84)`}>
                    <circle r="8" fill="#0284C7" opacity="0.22" />
                    <circle r="4.5" fill="#0284C7" />
                    <text y="-12" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">
                      {curTime <= leftCliff / vSound ? '← 左波' : '回声① →'}
                    </text>
                  </g>
                )}

                {/* Right wave */}
                {echoProg > 0 && curTime <= tCliff2 + 0.01 && (
                  <g transform={`translate(${rightWavePos}, 102)`}>
                    <circle r="8" fill="#059669" opacity="0.22" />
                    <circle r="4.5" fill="#059669" />
                    <text y="-12" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
                      {curTime <= rightCliff / vSound ? '右波 →' : '← 回声②'}
                    </text>
                  </g>
                )}

                {/* Distance labels */}
                <line x1={valleyLeftX} y1="186" x2={personX} y2="186" stroke="#0284C7" strokeWidth="2" />
                <text x={(valleyLeftX + personX) / 2} y="203" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">
                  s₁ = {leftCliff} m（t₁ = {tCliff1.toFixed(1)} s）
                </text>

                <line x1={personX} y1="186" x2={valleyRightX} y2="186" stroke="#059669" strokeWidth="2" />
                <text x={(personX + valleyRightX) / 2} y="203" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
                  s₂ = {rightCliff} m（t₂ = {tCliff2.toFixed(1)} s）
                </text>

                <text x="310" y="232" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
                  峡谷总宽 L = s₁ + s₂ = {valleyWidthM} m · 当前时刻 t = {curTime.toFixed(2)} s
                </text>
              </svg>
            )}

            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>拖动回声传播进度条（便于课堂定格讲解）</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {Math.round(echoProg * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={echoProg}
                onChange={(e) => {
                  setEchoPlaying(false);
                  setEchoProg(parseFloat(e.target.value));
                }}
                className="w-full lab-slider"
              />
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            {scenario !== 'valley' ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">汽车匀速速度 <MathFormula latex="v_{\text{车}}" /></span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">{carSpeed} m/s</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="30"
                    step="5"
                    value={carSpeed}
                    onChange={(e) => {
                      setCarSpeed(parseInt(e.target.value, 10));
                      setEchoPlaying(false);
                      setEchoProg(1);
                    }}
                    className="w-full lab-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">鸣笛时距崖 <MathFormula latex="s_0" /></span>
                    <span className="font-mono font-bold text-sky-700 tabular-nums">{initDist} m</span>
                  </div>
                  <input
                    type="range"
                    min="360"
                    max="800"
                    step="20"
                    value={initDist}
                    onChange={(e) => {
                      setInitDist(parseInt(e.target.value, 10));
                      setEchoPlaying(false);
                      setEchoProg(1);
                    }}
                    className="w-full lab-slider"
                  />
                </div>

                <div className="bg-[#FCFDFE] border border-slate-200 rounded-lg p-3.5 space-y-2.5 text-sm">
                  <div className="text-center border-b border-slate-100 pb-2">
                    <MathFormula
                      latex={
                        scenario === 'toward'
                          ? 's_{\\text{声}} + s_{\\text{车}} = 2s_0'
                          : 's_{\\text{声}} - s_{\\text{车}} = 2s_0'
                      }
                      displayMode
                      className="text-sky-900"
                    />
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-700 tabular-nums">
                    <div>
                      听到回声用时：<MathFormula latex={`t = ${activeTotalTime.toFixed(2)}\\,\\text{s}`} />
                    </div>
                    <div>
                      声波总路程：<MathFormula latex={`s_{\\text{声}} = ${sSoundTotal.toFixed(1)}\\,\\text{m}`} />
                    </div>
                    <div>
                      汽车行驶路程：<MathFormula latex={`s_{\\text{车}} = ${sCarTotal.toFixed(1)}\\,\\text{m}`} />
                    </div>
                    <div className="pt-1.5 border-t border-slate-100 font-semibold text-emerald-800">
                      听到回声时车距崖：<MathFormula latex={`s_1 = ${carDistEnd.toFixed(1)}\\,\\text{m}`} />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">距左山崖 <MathFormula latex="s_1" /></span>
                    <span className="font-mono font-bold text-sky-700 tabular-nums">{leftCliff} m</span>
                  </div>
                  <input
                    type="range"
                    min="170"
                    max="680"
                    step="34"
                    value={leftCliff}
                    onChange={(e) => {
                      setLeftCliff(parseInt(e.target.value, 10));
                      setEchoPlaying(false);
                      setEchoProg(1);
                    }}
                    className="w-full lab-slider"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">距右山崖 <MathFormula latex="s_2" /></span>
                    <span className="font-mono font-bold text-emerald-700 tabular-nums">{rightCliff} m</span>
                  </div>
                  <input
                    type="range"
                    min="170"
                    max="680"
                    step="34"
                    value={rightCliff}
                    onChange={(e) => {
                      setRightCliff(parseInt(e.target.value, 10));
                      setEchoPlaying(false);
                      setEchoProg(1);
                    }}
                    className="w-full lab-slider"
                  />
                </div>
                <div className="bg-[#FCFDFE] border border-slate-200 rounded-lg p-3.5 space-y-2 text-sm">
                  <div className="text-center border-b border-slate-100 pb-2">
                    <MathFormula
                      latex="L = \dfrac{1}{2}v_{\text{声}}(t_1 + t_2)"
                      displayMode
                      className="text-sky-900"
                    />
                  </div>
                  <div className="text-xs text-slate-700 space-y-1 tabular-nums">
                    <div>
                      两次回声时刻：<MathFormula latex={`t_1 = ${tCliff1.toFixed(1)}\\,\\text{s},\\; t_2 = ${tCliff2.toFixed(1)}\\,\\text{s}`} />
                    </div>
                    <div className="font-semibold text-slate-900">
                      峡谷宽度：<MathFormula latex={`L = ${valleyWidthM}\\,\\text{m}`} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-2.5">
              <strong className="text-slate-900">画图破局法：</strong>
              先标出鸣笛点 <MathFormula latex="A" /> 与听回声点 <MathFormula latex="B" />，再看声波去回两段与车程之和/差正好等于 <MathFormula latex="2s_0" />，绝不用死背！
            </p>
          </div>
        </div>
      )}

      {tab === 'dual-medium' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPipeFilled(false);
                    setRacePlaying(false);
                    setRaceProg(0);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    !pipeFilled
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  空铁管（最多 2 次响声）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPipeFilled(true);
                    setRacePlaying(false);
                    setRaceProg(0);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    pipeFilled
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  装满水的铁管（最多 3 次响声）
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (raceProg >= 1) setRaceProg(0);
                    setRacePlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  {racePlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {racePlaying ? '暂停' : '敲击管端'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRacePlaying(false);
                    setRaceProg(0);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  复位
                </button>
              </div>
            </div>

            <svg viewBox="0 0 620 220" className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none">
              <text x="24" y="24" fontSize="12" fontWeight="700" fill="#0F172A">
                铁管全长 L = {pipeLen} m · 经过时间 t = {raceTime.toFixed(3)} s
              </text>
              <text x="580" y="24" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#0369A1">
                右端倾听者 👂
              </text>

              {/* Lane 1: Steel */}
              <g transform="translate(0, 46)">
                <text x="24" y="22" fontSize="11.5" fontWeight="700" fill="#334155">铁管 (5200 m/s)</text>
                <rect x="132" y="8" width="420" height="22" rx="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
                <rect x="132" y="8" width={420 * fracSteel} height="22" rx="4" fill="#334155" opacity="0.22" />
                <circle cx={132 + 420 * fracSteel} cy="19" r="6" fill="#0F172A" />
                <text x="562" y="23" fontSize="11" fontWeight="700" fill={fracSteel >= 1 ? '#059669' : '#64748B'}>
                  {tSteel.toFixed(3)}s
                </text>
              </g>

              {/* Lane 2: Water (only when filled) */}
              {pipeFilled && (
                <g transform="translate(0, 100)">
                  <text x="24" y="22" fontSize="11.5" fontWeight="700" fill="#0369A1">管内水 (1500 m/s)</text>
                  <rect x="132" y="8" width="420" height="22" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
                  <rect x="132" y="8" width={420 * fracWater} height="22" rx="4" fill="#0284C7" opacity="0.25" />
                  <circle cx={132 + 420 * fracWater} cy="19" r="6" fill="#0284C7" />
                  <text x="562" y="23" fontSize="11" fontWeight="700" fill={fracWater >= 1 ? '#059669' : '#64748B'}>
                    {tWater.toFixed(3)}s
                  </text>
                </g>
              )}

              {/* Lane 3: Air */}
              <g transform={`translate(0, ${pipeFilled ? 154 : 114})`}>
                <text x="24" y="22" fontSize="11.5" fontWeight="700" fill="#B45309">空气 (340 m/s)</text>
                <rect x="132" y="8" width="420" height="22" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
                <rect x="132" y="8" width={420 * fracAir} height="22" rx="4" fill="#D97706" opacity="0.25" />
                <circle cx={132 + 420 * fracAir} cy="19" r="6" fill="#D97706" />
                <text x="562" y="23" fontSize="11" fontWeight="700" fill={fracAir >= 1 ? '#059669' : '#64748B'}>
                  {tAir.toFixed(3)}s
                </text>
              </g>
            </svg>

            <div className="flex flex-wrap gap-2">
              {[
                { label: '临界检验：34 m（难分辨）', len: 34, filled: false },
                { label: '经典母题：510 m 空铁管', len: 510, filled: false },
                { label: '满水 3 声：850 m 满水铁管', len: 850, filled: true },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setPipeLen(preset.len);
                    setPipeFilled(preset.filled);
                    setRacePlaying(false);
                    setRaceProg(1);
                  }}
                  className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:border-sky-400 hover:text-sky-800 rounded-lg cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">调节铁管长度 <MathFormula latex="L" /></span>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{pipeLen} m</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="1020"
                  step="10"
                  value={pipeLen}
                  onChange={(e) => {
                    setPipeLen(parseInt(e.target.value, 10));
                    setRacePlaying(false);
                    setRaceProg(1);
                  }}
                  className="w-full lab-slider"
                />
              </div>

              <div className="bg-[#FCFDFE] border border-slate-200 rounded-lg p-3.5 space-y-2.5 text-sm">
                <div className="text-center border-b border-slate-100 pb-2">
                  <MathFormula
                    latex="\dfrac{L}{v_{\text{气}}} - \dfrac{L}{v_{\text{铁}}} = \Delta t"
                    displayMode
                    className="text-sky-900"
                  />
                </div>
                <div className="text-xs text-slate-700 space-y-1.5 tabular-nums">
                  <div>
                    铁—空气时间差：<MathFormula latex={`\\Delta t = ${deltaTSteelAir.toFixed(2)}\\,\\text{s}`} className="font-semibold text-sky-800" />
                  </div>
                  {pipeFilled && (
                    <>
                      <div>
                        铁—水时间差：<MathFormula latex={`\\Delta t_{12} = ${deltaTSteelWater.toFixed(2)}\\,\\text{s}`} />
                      </div>
                      <div>
                        水—空气时间差：<MathFormula latex={`\\Delta t_{23} = ${deltaTWaterAir.toFixed(2)}\\,\\text{s}`} />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div
                className={`rounded-lg border p-3 text-xs leading-relaxed ${
                  pipeFilled
                    ? canHearThree
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                    : canHearTwo
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <strong className="font-semibold">人耳分辨判定（需间隔 ≥ 0.1 s）：</strong>
                {pipeFilled
                  ? canHearThree
                    ? '相邻两声间隔均 ≥ 0.1 s，可清晰听到 3 次响声（顺序：铁管 → 水 → 空气）！'
                    : '管长不够长，铁管与水传声时间差小于 0.1 s，前两声混在一起，只能听到 2 次（或 1 次）响声！'
                  : canHearTwo
                    ? 'Δt ≥ 0.1 s，可清晰听到 2 次响声（先铁管、后空气）！'
                    : '管长过短（< 36.4 m），Δt < 0.1 s，两声混叠只能听到 1 次响声！'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
