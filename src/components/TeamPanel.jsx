import { formatTime } from './GlobalTimer';

const MAX_MEMBERS = 7;

export default function TeamPanel({
  teamName,
  laps,
  elapsed,
  isRunning,
  isTimeUp,
  isSessionFinished,
  onMemberLolos,
  color = 'emerald', // 'emerald' or 'blue'
}) {
  const count = laps.length;
  const isMaxed = count >= MAX_MEMBERS;
  const isDisabled = !isRunning || isTimeUp || isMaxed || isSessionFinished;

  const colorMap = {
    emerald: {
      accent: 'text-emerald-400',
      bg: 'bg-emerald-500',
      bgHover: 'hover:bg-emerald-400',
      shadow: 'shadow-emerald-500/30',
      badge: 'bg-emerald-500/15 text-emerald-400',
    },
    blue: {
      accent: 'text-blue-400',
      bg: 'bg-blue-500',
      bgHover: 'hover:bg-blue-400',
      shadow: 'shadow-blue-500/30',
      badge: 'bg-blue-500/15 text-blue-400',
    },
  };

  const c = colorMap[color] || colorMap.emerald;

  return (
    <div className="glass flex flex-col h-full p-3 sm:p-4" id={`panel-${teamName.replace(/\s/g, '-').toLowerCase()}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h2 className={`text-base sm:text-lg font-extrabold ${c.accent} truncate`}>
          {teamName}
        </h2>
        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${c.badge}`}>
          {count}/{MAX_MEMBERS}
        </span>
      </div>

      {/* Big Lap Button */}
      <button
        id={`btn-lolos-${teamName.replace(/\s/g, '-').toLowerCase()}`}
        onClick={() => onMemberLolos(elapsed)}
        disabled={isDisabled}
        className={`
          w-full py-4 sm:py-5 rounded-2xl font-extrabold text-base sm:text-lg
          transition-all duration-200 mb-3
          ${isDisabled
            ? 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5'
            : `${c.bg} ${c.bgHover} text-navy-950 shadow-lg ${c.shadow} active:scale-95 cursor-pointer ${!isMaxed ? 'btn-pulse' : ''}`
          }
        `}
      >
        {isMaxed ? '✅ Semua Lolos!' : isTimeUp ? '🔒 Terkunci' : '🏃 Member Lolos'}
      </button>

      {/* Lap History */}
      <div className="flex-1 min-h-0 overflow-y-auto lap-scroll">
        {laps.length === 0 ? (
          <div className="text-center text-white/20 text-xs py-4 italic">
            Belum ada member lolos
          </div>
        ) : (
          <div className="space-y-1.5">
            {laps.map((lap, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-3 py-2 bg-white/5 rounded-xl text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 flex items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-white/60">
                    {i + 1}
                  </span>
                  <span className="text-white/80 font-medium">Orang {i + 1}</span>
                </div>
                <span className={`font-mono font-bold text-xs ${c.accent}`}>
                  {formatTime(lap)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Last Lap Summary */}
      {laps.length > 0 && (
        <div className="mt-2 pt-2 border-t border-white/5 text-center">
          <span className="text-[10px] text-white/30 uppercase tracking-wider">Terakhir lolos</span>
          <div className={`text-sm font-bold ${c.accent} timer-display`}>
            {formatTime(laps[laps.length - 1])}
          </div>
        </div>
      )}
    </div>
  );
}

export { MAX_MEMBERS };
