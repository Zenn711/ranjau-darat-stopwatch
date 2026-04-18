import { useState, useEffect, useCallback, useRef } from 'react';
import SessionSelector, { SESSIONS } from './components/SessionSelector';
import GlobalTimer, { formatTime } from './components/GlobalTimer';
import TeamPanel from './components/TeamPanel';
import ActionBar from './components/ActionBar';
import GrandWinnerModal from './components/GrandWinnerModal';

/* ─── Storage Keys ─── */
const STORAGE_KEY = 'ranjau-darat-data';

/* ─── Initial Session Data ─── */
function createEmptySession() {
  return {
    teamA: { laps: [] },
    teamB: { laps: [] },
    winner: null, // { name, memberCount, lastLapTime }
    finished: false,
  };
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        activeSession: parsed.activeSession || 1,
        sessions: {
          1: parsed.sessions?.[1] || createEmptySession(),
          2: parsed.sessions?.[2] || createEmptySession(),
        },
      };
    }
  } catch { /* ignore corrupt data */ }
  return {
    activeSession: 1,
    sessions: {
      1: createEmptySession(),
      2: createEmptySession(),
    },
  };
}

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { /* storage full — ignore */ }
}

/* ─── Winner Logic ─── */
function determineWinner(teamAName, teamBName, teamALaps, teamBLaps) {
  const aCount = teamALaps.length;
  const bCount = teamBLaps.length;
  const aLastTime = aCount > 0 ? teamALaps[aCount - 1] : Infinity;
  const bLastTime = bCount > 0 ? teamBLaps[bCount - 1] : Infinity;

  let winnerName;
  let winnerCount;
  let winnerTime;

  if (aCount > bCount) {
    winnerName = teamAName;
    winnerCount = aCount;
    winnerTime = aLastTime;
  } else if (bCount > aCount) {
    winnerName = teamBName;
    winnerCount = bCount;
    winnerTime = bLastTime;
  } else {
    // Seri — waktu orang terakhir tercepat
    if (aLastTime <= bLastTime) {
      winnerName = teamAName;
      winnerCount = aCount;
      winnerTime = aLastTime;
    } else {
      winnerName = teamBName;
      winnerCount = bCount;
      winnerTime = bLastTime;
    }
  }

  return { name: winnerName, memberCount: winnerCount, lastLapTime: winnerTime };
}

function determineGrandWinner(session1Winner, session2Winner) {
  if (!session1Winner || !session2Winner) return null;

  const a = session1Winner;
  const b = session2Winner;

  if (a.memberCount > b.memberCount) return a;
  if (b.memberCount > a.memberCount) return b;
  // Seri
  return a.lastLapTime <= b.lastLapTime ? a : b;
}

/* ─── App ─── */
export default function App() {
  const stored = useRef(loadFromStorage());
  const [activeSession, setActiveSession] = useState(stored.current.activeSession);
  const [sessions, setSessions] = useState(stored.current.sessions);
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);

  const timerRef = useRef(null);

  const currentSession = sessions[activeSession];
  const sessionInfo = SESSIONS.find((s) => s.id === activeSession);

  /* ─── Persist to localStorage ─── */
  useEffect(() => {
    saveToStorage({ activeSession, sessions });
  }, [activeSession, sessions]);

  /* ─── Toast Auto-dismiss ─── */
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  /* ─── Session Switch ─── */
  const handleSessionChange = useCallback((sessionId) => {
    if (isRunning) return; // Block switch while timer running
    setActiveSession(sessionId);
    // Reset timer display for new session
    setElapsed(0);
  }, [isRunning]);

  /* ─── Timer callbacks ─── */
  const handleTick = useCallback((secs) => {
    setElapsed(secs);
  }, []);

  const handleTimeUp = useCallback(() => {
    setToast({ type: 'error', message: '🚨 Waktu Habis! Timer berhenti otomatis.' });
  }, []);

  const handleRunningChange = useCallback((running) => {
    setIsRunning(running);
  }, []);

  /* ─── Member Lolos ─── */
  const handleMemberLolos = useCallback((team, lapTime) => {
    setSessions((prev) => {
      const session = { ...prev[activeSession] };
      const teamData = { ...session[team] };
      teamData.laps = [...teamData.laps, lapTime];
      session[team] = teamData;
      return { ...prev, [activeSession]: session };
    });
  }, [activeSession]);

  /* ─── Finish Session ─── */
  const handleFinishSession = useCallback(() => {
    const teamAName = sessionInfo.teams[0];
    const teamBName = sessionInfo.teams[1];
    const winner = determineWinner(
      teamAName, teamBName,
      currentSession.teamA.laps,
      currentSession.teamB.laps,
    );

    setSessions((prev) => ({
      ...prev,
      [activeSession]: {
        ...prev[activeSession],
        winner,
        finished: true,
      },
    }));

    setToast({ type: 'success', message: `🏆 Pemenang Sesi ${activeSession}: ${winner.name}!` });

    // Also reset timer via ref trigger — we'll just rely on the finished flag to lock the timer
    if (timerRef.current?.reset) {
      timerRef.current.reset();
    }
  }, [activeSession, currentSession, sessionInfo]);

  /* ─── Compare Results ─── */
  const handleCompareResults = useCallback(() => {
    setShowModal(true);
  }, []);

  /* ─── Derived State ─── */
  const canFinish =
    !currentSession.finished &&
    (currentSession.teamA.laps.length > 0 || currentSession.teamB.laps.length > 0);

  const canCompare = sessions[1].finished && sessions[2].finished;

  const grandWinner = determineGrandWinner(sessions[1].winner, sessions[2].winner);

  return (
    <div className="h-full flex flex-col px-3 py-3 sm:px-4 sm:py-4 max-w-lg mx-auto gap-3" id="app-root">
      {/* ── Header: Session Selector ── */}
      <SessionSelector
        activeSession={activeSession}
        onChange={handleSessionChange}
        disabled={isRunning}
      />

      {/* ── Global Timer ── */}
      <GlobalTimer
        onTick={handleTick}
        onTimeUp={handleTimeUp}
        onRunningChange={handleRunningChange}
        isSessionFinished={currentSession.finished}
        key={activeSession}
      />

      {/* ── Team Panels (2-column grid) ── */}
      <div className="flex-1 grid grid-cols-2 gap-2.5 min-h-0">
        <TeamPanel
          teamName={sessionInfo.teams[0]}
          laps={currentSession.teamA.laps}
          elapsed={elapsed}
          isRunning={isRunning}
          isTimeUp={elapsed >= 15 * 60}
          isSessionFinished={currentSession.finished}
          onMemberLolos={(lapTime) => handleMemberLolos('teamA', lapTime)}
          color="emerald"
        />
        <TeamPanel
          teamName={sessionInfo.teams[1]}
          laps={currentSession.teamB.laps}
          elapsed={elapsed}
          isRunning={isRunning}
          isTimeUp={elapsed >= 15 * 60}
          isSessionFinished={currentSession.finished}
          onMemberLolos={(lapTime) => handleMemberLolos('teamB', lapTime)}
          color="blue"
        />
      </div>

      {/* ── Action Bar ── */}
      <ActionBar
        onFinishSession={handleFinishSession}
        onCompareResults={handleCompareResults}
        canFinish={canFinish}
        canCompare={canCompare}
        isSessionFinished={currentSession.finished}
        activeSessionWinner={currentSession.winner?.name}
      />

      {/* ── Grand Winner Modal ── */}
      <GrandWinnerModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        winner={grandWinner}
        session1Winner={sessions[1].winner}
        session2Winner={sessions[2].winner}
      />

      {/* ── Toast Notification ── */}
      {toast && (
        <div className="fixed bottom-6 left-4 right-4 max-w-lg mx-auto z-50 toast-animate" id="toast">
          <div className={`
            px-4 py-3 rounded-2xl font-semibold text-sm text-center
            backdrop-blur-xl border
            ${toast.type === 'error'
              ? 'bg-red-glow/20 border-red-glow/30 text-red-bright'
              : 'bg-emerald-glow/20 border-emerald-glow/30 text-emerald-bright'
            }
          `}>
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
