import { useState } from 'react';

const SESSIONS = [
  { id: 1, label: 'Sesi 1', teams: ['Tim 1', 'Tim 2'] },
  { id: 2, label: 'Sesi 2', teams: ['Tim 3', 'Tim 4'] },
];

export default function SessionSelector({ activeSession, onChange, disabled }) {
  const [isOpen, setIsOpen] = useState(false);

  const current = SESSIONS.find((s) => s.id === activeSession);

  return (
    <div className="relative w-full">
      <button
        id="session-selector"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full glass flex items-center justify-between px-4 py-3 
          text-sm font-semibold transition-all duration-200
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-white/10 active:scale-[0.98]'}
        `}
        style={{ borderRadius: '12px' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">⚔️</span>
          <span className="text-white/90">{current.label}</span>
          <span className="text-white/40 text-xs">—</span>
          <span className="text-emerald-400 text-xs font-medium">
            {current.teams[0]} vs {current.teams[1]}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-white/50 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 z-50 glass-strong overflow-hidden fade-in">
          {SESSIONS.map((session) => (
            <button
              key={session.id}
              id={`session-option-${session.id}`}
              onClick={() => {
                onChange(session.id);
                setIsOpen(false);
              }}
              className={`
                w-full flex items-center gap-3 px-4 py-3.5 text-left text-sm transition-all
                ${activeSession === session.id
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'text-white/70 hover:bg-white/[0.08] hover:text-white'
                }
              `}
            >
              <span className="text-base">{session.id === 1 ? '🟢' : '🔵'}</span>
              <div>
                <div className="font-semibold">{session.label}</div>
                <div className="text-xs opacity-60">{session.teams[0]} vs {session.teams[1]}</div>
              </div>
              {activeSession === session.id && (
                <svg className="w-4 h-4 ml-auto text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export { SESSIONS };
