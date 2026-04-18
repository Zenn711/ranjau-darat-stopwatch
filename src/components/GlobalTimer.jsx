import { useState, useEffect, useRef, useCallback } from 'react';

const MAX_TIME = 15 * 60; // 15 minutes in seconds

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function GlobalTimer({ onTick, onTimeUp, onRunningChange, isSessionFinished }) {
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const intervalRef = useRef(null);

  // Notify parent of running state
  useEffect(() => {
    onRunningChange?.(isRunning);
  }, [isRunning, onRunningChange]);

  // Notify parent of elapsed
  useEffect(() => {
    onTick?.(elapsed);
  }, [elapsed, onTick]);

  const startTimer = useCallback(() => {
    if (isTimeUp || isSessionFinished) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= MAX_TIME) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setIsRunning(false);
          setIsTimeUp(true);
          onTimeUp?.();
          return MAX_TIME;
        }
        return next;
      });
    }, 1000);
  }, [isTimeUp, isSessionFinished, onTimeUp]);

  const pauseTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
    setIsTimeUp(false);
    setElapsed(0);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const progress = (elapsed / MAX_TIME) * 100;
  const isWarning = elapsed >= MAX_TIME * 0.8;   // Last 3 minutes
  const isCritical = elapsed >= MAX_TIME * 0.93;  // Last ~1 minute

  return (
    <div className="glass-strong p-4 sm:p-6 text-center" id="global-timer">
      {/* Progress bar */}
      <div className="w-full h-1.5 bg-white/10 rounded-full mb-4 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${
            isCritical ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Time display */}
      <div className="relative mb-1">
        <div
          className={`timer-display text-6xl sm:text-7xl font-black tracking-tight ${
            isCritical
              ? 'text-red-400'
              : isWarning
                ? 'text-amber-400'
                : 'text-white'
          }`}
        >
          {formatTime(elapsed)}
        </div>
        <div className="text-xs text-white/30 mt-1 font-medium uppercase tracking-widest">
          {isTimeUp ? '⏱ Waktu Habis!' : `Batas ${formatTime(MAX_TIME)}`}
        </div>
      </div>

      {/* Time Up Banner */}
      {isTimeUp && (
        <div className="mt-3 mb-2 py-2 px-4 bg-red-500/20 border border-red-500/30 rounded-xl toast-animate">
          <span className="text-red-400 font-bold text-sm">🚨 WAKTU HABIS! Timer berhenti otomatis.</span>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-2.5 mt-4 justify-center">
        {!isRunning && !isTimeUp && (
          <button
            id="btn-start"
            onClick={startTimer}
            disabled={isSessionFinished}
            className={`
              flex-1 max-w-[140px] py-3.5 rounded-2xl font-bold text-sm
              transition-all duration-200 active:scale-95
              ${isSessionFinished
                ? 'bg-white/10 text-white/30 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-400 text-navy-950 shadow-lg shadow-emerald-500/30 btn-pulse cursor-pointer'
              }
            `}
          >
            {elapsed > 0 ? '▶ Lanjut' : '▶ Mulai'}
          </button>
        )}

        {isRunning && (
          <button
            id="btn-pause"
            onClick={pauseTimer}
            className="flex-1 max-w-[140px] py-3.5 rounded-2xl font-bold text-sm
              bg-amber-500 hover:bg-amber-400 text-navy-950
              shadow-lg shadow-amber-500/30 transition-all duration-200 active:scale-95 cursor-pointer"
          >
            ⏸ Jeda
          </button>
        )}

        <button
          id="btn-reset"
          onClick={resetTimer}
          disabled={elapsed === 0 && !isTimeUp}
          className={`
            flex-1 max-w-[140px] py-3.5 rounded-2xl font-bold text-sm
            transition-all duration-200 active:scale-95
            ${elapsed === 0 && !isTimeUp
              ? 'bg-white/5 text-white/20 cursor-not-allowed'
              : 'bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 cursor-pointer'
            }
          `}
        >
          ↻ Reset
        </button>
      </div>
    </div>
  );
}

export { formatTime, MAX_TIME };
