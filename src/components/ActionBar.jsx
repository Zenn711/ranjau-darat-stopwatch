export default function ActionBar({
  onFinishSession,
  onCompareResults,
  canFinish,
  canCompare,
  isSessionFinished,
  activeSessionWinner,
}) {
  return (
    <div className="flex gap-2.5 w-full" id="action-bar">
      {/* Finish Session */}
      <button
        id="btn-finish-session"
        onClick={onFinishSession}
        disabled={!canFinish || isSessionFinished}
        className={`
          flex-1 py-3.5 rounded-2xl font-bold text-sm transition-all duration-200 active:scale-95
          ${!canFinish || isSessionFinished
            ? 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5'
            : 'bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 cursor-pointer'
          }
        `}
      >
        {isSessionFinished ? `🏆 ${activeSessionWinner}` : '📋 Selesaikan Sesi'}
      </button>

      {/* Compare Results */}
      <button
        id="btn-compare"
        onClick={onCompareResults}
        disabled={!canCompare}
        className={`
          flex-1 py-3.5 rounded-2xl font-bold text-sm transition-all duration-200 active:scale-95
          ${!canCompare
            ? 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5'
            : 'bg-amber-500 hover:bg-amber-400 text-navy-950 shadow-lg shadow-amber-500/30 cursor-pointer'
          }
        `}
      >
        🏅 Bandingkan Hasil
      </button>
    </div>
  );
}
