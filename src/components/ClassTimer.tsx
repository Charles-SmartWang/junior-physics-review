import { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';

export function ClassTimer() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'stopwatch' | 'countdown'>('stopwatch');
  const [seconds, setSeconds] = useState(0);
  const [countdownInit, setCountdownInit] = useState(300); // 5 min default
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (mode === 'countdown') {
          if (prev <= 1) {
            setRunning(false);
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          running
            ? 'bg-sky-50 border-sky-300 text-sky-900'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
        }`}
        title="课堂计时器"
      >
        <Timer className="w-3.5 h-3.5 text-sky-600" />
        <span className="font-mono tabular-nums">{formatted}</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-3.5 z-40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">课堂节奏计时器</span>
            <div className="flex gap-1 bg-slate-100 p-0.5 rounded-md">
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setMode('stopwatch');
                  setSeconds(0);
                }}
                className={`px-2 py-0.5 text-xs rounded cursor-pointer ${
                  mode === 'stopwatch' ? 'bg-white text-slate-900 shadow-xs font-medium' : 'text-slate-600'
                }`}
              >
                正计时
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setMode('countdown');
                  setSeconds(countdownInit);
                }}
                className={`px-2 py-0.5 text-xs rounded cursor-pointer ${
                  mode === 'countdown' ? 'bg-white text-slate-900 shadow-xs font-medium' : 'text-slate-600'
                }`}
              >
                倒计时
              </button>
            </div>
          </div>

          <div
            className={`text-center font-mono text-3xl font-bold tabular-nums py-2 rounded-lg bg-slate-50 border border-slate-200 ${
              mode === 'countdown' && seconds <= 10 && seconds > 0
                ? 'text-rose-600'
                : 'text-slate-900'
            }`}
          >
            {formatted}
          </div>

          {mode === 'countdown' && (
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: '2 分钟', sec: 120 },
                { label: '5 分钟', sec: 300 },
                { label: '10 分钟', sec: 600 },
              ].map((preset) => (
                <button
                  key={preset.sec}
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setCountdownInit(preset.sec);
                    setSeconds(preset.sec);
                  }}
                  className="py-1 text-xs font-medium bg-slate-50 hover:bg-sky-50 border border-slate-200 rounded-md text-slate-700 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? '暂停' : '开始'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSeconds(mode === 'countdown' ? countdownInit : 0);
              }}
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              归零
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
