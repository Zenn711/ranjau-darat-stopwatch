import { formatTime } from './GlobalTimer';

export default function GrandWinnerModal({ isOpen, onClose, winner, session1Winner, session2Winner }) {
  if (!isOpen || !winner) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 fade-in"
      id="grand-winner-modal"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Confetti particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              backgroundColor: ['#22c55e', '#f59e0b', '#3b82f6', '#a855f7', '#ef4444', '#ec4899'][i % 6],
              animation: `confetti-fall ${2 + Math.random() * 3}s linear ${Math.random() * 2}s infinite`,
              opacity: 0.8,
            }}
          />
        ))}
      </div>

      {/* Modal Content */}
      <div className="relative glass-strong p-6 sm:p-8 max-w-md w-full text-center modal-animate">
        {/* Trophy */}
        <div className="text-6xl mb-3">🏆</div>

        <h2 className="text-amber-400 text-xs uppercase tracking-[0.2em] font-bold mb-2">
          Juara Utama
        </h2>

        <div className="text-3xl sm:text-4xl font-black text-white mb-6 leading-tight">
          {winner.name}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white/5 rounded-2xl p-3">
            <div className="text-2xl font-black text-emerald-400">{winner.memberCount}</div>
            <div className="text-[10px] text-white/40 uppercase tracking-wider mt-0.5">Member Lolos</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-3">
            <div className="text-2xl font-black text-amber-400 timer-display">
              {formatTime(winner.lastLapTime)}
            </div>
            <div className="text-[10px] text-white/40 uppercase tracking-wider mt-0.5">Waktu Terakhir</div>
          </div>
        </div>

        {/* Session Comparison */}
        <div className="space-y-2 mb-6">
          {[session1Winner, session2Winner].map((sw, i) => (
            <div key={i} className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm ${
              sw?.name === winner.name ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-white/5'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-xs">{sw?.name === winner.name ? '👑' : ''}</span>
                <span className={`font-bold ${sw?.name === winner.name ? 'text-amber-400' : 'text-white/60'}`}>
                  {sw?.name || '—'}
                </span>
              </div>
              <div className="text-xs text-white/40">
                {sw ? `${sw.memberCount} lolos · ${formatTime(sw.lastLapTime)}` : '—'}
              </div>
            </div>
          ))}
        </div>

        {/* Close */}
        <button
          id="btn-close-modal"
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl font-bold text-sm
            bg-white/10 hover:bg-white/15 text-white/80
            transition-all duration-200 active:scale-95 cursor-pointer"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
