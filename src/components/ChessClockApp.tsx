import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Settings,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  X,
  Check,
  ChevronDown,
  RotateCw,
  Smartphone,
  Keyboard,
  Vibrate,
  Flag,
  Monitor,
  ArrowLeftRight,
  Clock,
  Bookmark,
  Trash2,
  Plus,
  Star,
  Sparkles,
  Save,
} from 'lucide-react';
import { soundEffects } from '../utils/sound';

export interface ClockPreset {
  id: string;
  name: string;
  category: 'Bullet' | 'Blitz' | 'Rapid' | 'Classical' | 'Custom';
  totalSeconds: number;
  incrementSeconds: number;
  delaySeconds?: number;
  isCustom?: boolean;
}

export const CLOCK_PRESETS: ClockPreset[] = [
  { id: '1_0', name: '1 min', category: 'Bullet', totalSeconds: 60, incrementSeconds: 0 },
  { id: '1_1', name: '1 + 1', category: 'Bullet', totalSeconds: 60, incrementSeconds: 1 },
  { id: '2_1', name: '2 + 1', category: 'Bullet', totalSeconds: 120, incrementSeconds: 1 },
  { id: '3_0', name: '3 min', category: 'Blitz', totalSeconds: 180, incrementSeconds: 0 },
  { id: '3_2', name: '3 + 2', category: 'Blitz', totalSeconds: 180, incrementSeconds: 2 },
  { id: '5_0', name: '5 min', category: 'Blitz', totalSeconds: 300, incrementSeconds: 0 },
  { id: '5_3', name: '5 + 3', category: 'Blitz', totalSeconds: 300, incrementSeconds: 3 },
  { id: '5_5', name: '5 + 5', category: 'Blitz', totalSeconds: 300, incrementSeconds: 5 },
  { id: '10_0', name: '10 min', category: 'Rapid', totalSeconds: 600, incrementSeconds: 0 },
  { id: '15_10', name: '15 + 10', category: 'Rapid', totalSeconds: 900, incrementSeconds: 10 },
  { id: '30_0', name: '30 min', category: 'Rapid', totalSeconds: 1800, incrementSeconds: 0 },
  { id: '60_30', name: '60 + 30', category: 'Classical', totalSeconds: 3600, incrementSeconds: 30 },
  { id: '90_30', name: '90 + 30', category: 'Classical', totalSeconds: 5400, incrementSeconds: 30 },
];

export const DEFAULT_CUSTOM_PRESETS: ClockPreset[] = [
  {
    id: 'custom_endgame_drill',
    name: 'Endgame Drill',
    category: 'Custom',
    totalSeconds: 180,
    incrementSeconds: 5,
    isCustom: true,
  },
  {
    id: 'custom_rapid_training',
    name: 'Rapid Training',
    category: 'Custom',
    totalSeconds: 720,
    incrementSeconds: 5,
    isCustom: true,
  },
  {
    id: 'custom_tactics_blitz',
    name: 'Tactics Blitz',
    category: 'Custom',
    totalSeconds: 240,
    incrementSeconds: 2,
    isCustom: true,
  },
];

const CUSTOM_PRESETS_STORAGE_KEY = 'chess_clock_custom_presets_v2';
const LAST_PRESET_STORAGE_KEY = 'chess_clock_last_preset_id_v2';

export const getStoredCustomPresets = (): ClockPreset[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p) => ({ ...p, isCustom: true, category: 'Custom' as const }));
      }
    }
  } catch {
    // Fallback safely
  }
  return DEFAULT_CUSTOM_PRESETS;
};

export type ClockTheme = 'tournament' | 'digital' | 'wood' | 'monochrome';
export type ClockView = 'dgt' | 'analog' | 'pads';

interface ChessClockAppProps {
  isOpen: boolean;
  onClose: () => void;
  initialPreset?: ClockPreset;
}

/* ==========================================================================
   ANALOG CLOCK FACE COMPONENT
   Authentic mechanical dial with sweeping hands and classic red falling flag
   ========================================================================== */
interface AnalogFaceProps {
  timeMs: number;
  totalSeconds: number;
  isActive: boolean;
  isFlagged: boolean;
  playerNum: 1 | 2;
  playerLabel: string;
  theme: ClockTheme;
  onClick: () => void;
}

const AnalogClockFace: React.FC<AnalogFaceProps> = ({
  timeMs,
  isActive,
  isFlagged,
  playerLabel,
  onClick,
}) => {
  const totalSeconds = Math.max(0, timeMs / 1000);
  const remainingMinutes = totalSeconds / 60;
  const remainingSeconds = totalSeconds % 60;

  // In a chess clock, the minute hand reaches 12:00 (0 deg) when time expires.
  // 60 minutes = 360 deg, so 1 minute = 6 deg.
  const minuteAngle = 360 - (remainingMinutes % 60) * 6;
  const secondAngle = (totalSeconds % 60) * 6;
  // Hour hand advances slowly toward 12 o'clock
  const hourAngle = 360 - (totalSeconds / 3600) * 30;

  // Red mechanical flag at 12 o'clock (between 11:57 and 12:00, or last 3 minutes)
  // When within 3 minutes of expiration, minute hand pushes the flag up
  const isFlagLifted = remainingMinutes > 0 && remainingMinutes <= 3;

  return (
    <div
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center p-3 sm:p-5 rounded-3xl cursor-pointer transition-all duration-150 select-none ${
        isFlagged
          ? 'bg-red-950/80 border-2 border-red-500 shadow-2xl shadow-red-900/40'
          : isActive
          ? 'bg-amber-950/20 border-2 border-amber-500 ring-2 ring-amber-400/30 shadow-2xl'
          : 'bg-stone-900/80 border-2 border-stone-800 hover:border-stone-700'
      }`}
    >
      {/* SVG Clock Dial */}
      <div className="relative w-44 h-44 sm:w-60 sm:h-60 md:w-72 md:h-72 lg:w-80 lg:h-80 flex items-center justify-center">
        <svg viewBox="-110 -110 220 220" className="w-full h-full drop-shadow-xl">
          <defs>
            {/* Dial Bezel & Face Gradients */}
            <radialGradient id="dialGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#faf7ee" />
              <stop offset="85%" stopColor="#ede6d4" />
              <stop offset="100%" stopColor="#d5caa8" />
            </radialGradient>
            <linearGradient id="rimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8a7356" />
              <stop offset="50%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#5c4d3c" />
            </linearGradient>
            <filter id="handShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="#000" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Outer Metallic / Wood Rim */}
          <circle cx="0" cy="0" r="105" fill="url(#rimGrad)" stroke="#3a2f26" strokeWidth="2" />
          <circle cx="0" cy="0" r="98" fill="#2a221b" />
          <circle cx="0" cy="0" r="95" fill="url(#dialGrad)" stroke="#8c7853" strokeWidth="1.5" />

          {/* Minute Tick Marks (60 ticks) */}
          {Array.from({ length: 60 }).map((_, i) => {
            const isHour = i % 5 === 0;
            const angle = (i * 6 * Math.PI) / 180;
            const r1 = isHour ? 78 : 84;
            const r2 = 90;
            const x1 = Math.sin(angle) * r1;
            const y1 = -Math.cos(angle) * r1;
            const x2 = Math.sin(angle) * r2;
            const y2 = -Math.cos(angle) * r2;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#2a241e"
                strokeWidth={isHour ? 2.5 : 1}
                strokeLinecap="round"
              />
            );
          })}

          {/* Hour Numbers 1 to 12 */}
          {[
            { num: 12, x: 0, y: -68 },
            { num: 1, x: 34, y: -59 },
            { num: 2, x: 59, y: -34 },
            { num: 3, x: 68, y: 0 },
            { num: 4, x: 59, y: 34 },
            { num: 5, x: 34, y: 59 },
            { num: 6, x: 0, y: 68 },
            { num: 7, x: -34, y: 59 },
            { num: 8, x: -59, y: 34 },
            { num: 9, x: -68, y: 0 },
            { num: 10, x: -59, y: -34 },
            { num: 11, x: -34, y: -59 },
          ].map(({ num, x, y }) => (
            <text
              key={num}
              x={x}
              y={y + 4}
              textAnchor="middle"
              fill="#221b14"
              fontSize="12"
              fontWeight="900"
              fontFamily="serif"
            >
              {num}
            </text>
          ))}

          {/* Brand Mark on Dial */}
          <text
            x="0"
            y="-28"
            textAnchor="middle"
            fill="#735f49"
            fontSize="7"
            fontWeight="bold"
            letterSpacing="2"
            fontFamily="sans-serif"
          >
            GARDE CLASSIC
          </text>

          {/* Classic Red Falling Flag at 12 o'clock */}
          <g
            transform={`rotate(${isFlagged ? 25 : isFlagLifted ? -20 : 0}, 6, -80)`}
            className="transition-transform duration-200"
          >
            <path
              d="M 6,-86 L 22,-86 L 16,-76 L 22,-66 L 6,-66 Z"
              fill={isFlagged ? '#dc2626' : '#ef4444'}
              stroke="#991b1b"
              strokeWidth="0.8"
            />
            <circle cx="6" cy="-76" r="2" fill="#78350f" />
          </g>

          {/* Hour Hand */}
          <line
            x1="0"
            y1="10"
            x2="0"
            y2="-44"
            stroke="#1a1410"
            strokeWidth="4"
            strokeLinecap="round"
            transform={`rotate(${hourAngle})`}
            filter="url(#handShadow)"
          />

          {/* Minute Hand */}
          <line
            x1="0"
            y1="12"
            x2="0"
            y2="-76"
            stroke="#1a1410"
            strokeWidth="2.8"
            strokeLinecap="round"
            transform={`rotate(${minuteAngle})`}
            filter="url(#handShadow)"
          />

          {/* Second Hand (Fine red pointer) */}
          <line
            x1="0"
            y1="18"
            x2="0"
            y2="-84"
            stroke="#dc2626"
            strokeWidth="1.2"
            strokeLinecap="round"
            transform={`rotate(${secondAngle})`}
          />
          <circle cx="0" cy="0" r="4.5" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
          <circle cx="0" cy="0" r="2" fill="#faf7ee" />
        </svg>

        {/* Low-time or Flag-fell Badge */}
        {isFlagged && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="px-3 py-1 bg-red-600 text-white font-black text-xs sm:text-sm rounded-full shadow-lg animate-bounce">
              FLAG FELL!
            </span>
          </div>
        )}
      </div>

      {/* Digital readout under analog face */}
      <div className="mt-3 text-center">
        <div className="font-mono font-bold text-2xl sm:text-3xl text-slate-100">
          {Math.floor(totalSeconds / 60)}:
          {Math.floor(remainingSeconds) < 10 ? '0' : ''}
          {Math.floor(remainingSeconds)}
        </div>
        <div className="text-xs font-semibold tracking-wider uppercase opacity-75 mt-0.5 text-amber-300">
          {playerLabel}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   MAIN CHESS CLOCK APPLICATION
   ========================================================================== */
export const ChessClockApp: React.FC<ChessClockAppProps> = ({
  isOpen,
  onClose,
  initialPreset,
}) => {
  // Stored custom presets with local persistence
  const [customPresets, setCustomPresets] = useState<ClockPreset[]>(getStoredCustomPresets);

  const [selectedPreset, setSelectedPreset] = useState<ClockPreset>(() => {
    if (initialPreset) return initialPreset;
    try {
      const lastId = localStorage.getItem(LAST_PRESET_STORAGE_KEY);
      if (lastId) {
        const stored = getStoredCustomPresets();
        const all = [...stored, ...CLOCK_PRESETS];
        const found = all.find((p) => p.id === lastId);
        if (found) return found;
      }
    } catch {
      // Fallback
    }
    return CLOCK_PRESETS.find((p) => p.id === '5_3') || CLOCK_PRESETS[6];
  });

  // Millisecond-accurate times
  const [time1Ms, setTime1Ms] = useState<number>(selectedPreset.totalSeconds * 1000);
  const [time2Ms, setTime2Ms] = useState<number>(selectedPreset.totalSeconds * 1000);

  // Active state: null = not started, 1 = player 1, 2 = player 2
  const [activePlayer, setActivePlayer] = useState<1 | 2 | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(true);

  // Move counters
  const [moves1, setMoves1] = useState<number>(0);
  const [moves2, setMoves2] = useState<number>(0);

  // Flags fell (timeout)
  const [flagFell, setFlagFell] = useState<1 | 2 | null>(null);

  // Desktop Display & View Modes
  const [clockView, setClockView] = useState<ClockView>('dgt'); // DGT digital, classic analog, or full pads
  const [swapSides, setSwapSides] = useState<boolean>(false); // false: Left=White, Right=Black; true: Left=Black, Right=White
  const [faceToFace, setFaceToFace] = useState<boolean>(false); // For 2-in-1 touchscreen laptops laid flat
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [analogTickSound, setAnalogTickSound] = useState<boolean>(true);
  const [vibrateEnabled, setVibrateEnabled] = useState<boolean>(true);
  const [showTenths, setShowTenths] = useState<boolean>(true);
  const [showMoveCount, setShowMoveCount] = useState<boolean>(true);
  const [theme, setTheme] = useState<ClockTheme>('tournament');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Settings drawer & reset confirmation modal
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState<boolean>(false);

  // Custom time inputs & custom preset management
  const [customMinutes, setCustomMinutes] = useState<number>(5);
  const [customIncrement, setCustomIncrement] = useState<number>(3);
  const [customPresetName, setCustomPresetName] = useState<string>('');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [presetTabFilter, setPresetTabFilter] = useState<'all' | 'custom' | 'tournament'>('all');

  // Quick Preset switcher popover from bottom toolbar
  const [isQuickPresetOpen, setIsQuickPresetOpen] = useState<boolean>(false);
  const quickPresetRef = useRef<HTMLDivElement | null>(null);

  // Close quick preset popover on outside click
  useEffect(() => {
    if (!isQuickPresetOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (quickPresetRef.current && !quickPresetRef.current.contains(e.target as Node)) {
        setIsQuickPresetOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isQuickPresetOpen]);

  // Timestamp tracking for drift-free countdown
  const lastTickRef = useRef<number | null>(null);
  const lastSecRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Screen Wake Lock API to prevent desktop screen from sleeping during games
  useEffect(() => {
    if (!isOpen) return;
    let wakeLockSentinel: any = null;

    const requestWakeLock = async () => {
      try {
        if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
          wakeLockSentinel = await (navigator as any).wakeLock.request('screen');
        }
      } catch {
        // Safe fallback
      }
    };

    requestWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLockSentinel) {
        wakeLockSentinel.release().catch(() => {});
      }
    };
  }, [isOpen]);

  // Trigger haptic vibration on mobile / touchscreen
  const triggerVibrate = useCallback(() => {
    if (vibrateEnabled && typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(35);
      } catch {
        // Safe fallback
      }
    }
  }, [vibrateEnabled]);

  // Apply new preset
  const applyPreset = (preset: ClockPreset) => {
    setSelectedPreset(preset);
    setTime1Ms(preset.totalSeconds * 1000);
    setTime2Ms(preset.totalSeconds * 1000);
    setActivePlayer(null);
    setIsPaused(true);
    setMoves1(0);
    setMoves2(0);
    setFlagFell(null);
    lastTickRef.current = null;
    setIsSettingsOpen(false);
    setIsQuickPresetOpen(false);
    try {
      localStorage.setItem(LAST_PRESET_STORAGE_KEY, preset.id);
    } catch {
      // Safe fallback
    }
  };

  // Save custom time control as a persistent preset
  const handleSaveCustomPreset = (nameInput?: string) => {
    const mins = Math.max(1, Math.min(180, customMinutes || 5));
    const inc = Math.max(0, Math.min(120, customIncrement || 0));
    const rawName = (nameInput || customPresetName).trim();
    const finalName = rawName || (inc > 0 ? `${mins}m + ${inc}s` : `${mins} min`);

    const newPreset: ClockPreset = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: finalName,
      category: 'Custom',
      totalSeconds: mins * 60,
      incrementSeconds: inc,
      isCustom: true,
    };

    setCustomPresets((prev) => {
      const filtered = prev.filter((p) => p.name.toLowerCase() !== finalName.toLowerCase());
      const updated = [newPreset, ...filtered];
      try {
        localStorage.setItem(CUSTOM_PRESETS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Safe fallback
      }
      return updated;
    });

    applyPreset(newPreset);
    setCustomPresetName('');
    setSaveSuccessMessage(`Saved "${finalName}" to favorite presets!`);
    setTimeout(() => setSaveSuccessMessage(null), 3500);
  };

  // Delete custom preset from storage
  const handleDeleteCustomPreset = (presetId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCustomPresets((prev) => {
      const updated = prev.filter((p) => p.id !== presetId);
      try {
        localStorage.setItem(CUSTOM_PRESETS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Safe fallback
      }
      return updated;
    });

    // If active preset was the one deleted, fall back to standard 5+3 Blitz
    if (selectedPreset.id === presetId) {
      const fallback = CLOCK_PRESETS.find((p) => p.id === '5_3') || CLOCK_PRESETS[0];
      applyPreset(fallback);
    }
  };

  // Full reset
  const handleReset = () => {
    setTime1Ms(selectedPreset.totalSeconds * 1000);
    setTime2Ms(selectedPreset.totalSeconds * 1000);
    setActivePlayer(null);
    setIsPaused(true);
    setMoves1(0);
    setMoves2(0);
    setFlagFell(null);
    lastTickRef.current = null;
    setIsResetConfirmOpen(false);
  };

  // Switch player / press clock
  const handlePlayerTap = useCallback(
    (player: 1 | 2) => {
      if (flagFell !== null) return;

      // First tap ever to start the clock
      if (activePlayer === null) {
        // In tournament chess: Black hits their clock button to start White's clock!
        const nextPlayer = player === 1 ? 2 : 1;
        setActivePlayer(nextPlayer);
        setIsPaused(false);
        lastTickRef.current = performance.now();
        if (!soundMuted) soundEffects.playClockClick();
        triggerVibrate();
        return;
      }

      // If paused, unpause
      if (isPaused) {
        setIsPaused(false);
        lastTickRef.current = performance.now();
        if (!soundMuted) soundEffects.playClockClick();
        triggerVibrate();
        return;
      }

      // If the active player presses their clock or rocker
      if (activePlayer === player) {
        const nextPlayer = player === 1 ? 2 : 1;
        const incMs = selectedPreset.incrementSeconds * 1000;

        if (player === 1) {
          setTime1Ms((prev) => prev + incMs);
          setMoves1((m) => m + 1);
        } else {
          setTime2Ms((prev) => prev + incMs);
          setMoves2((m) => m + 1);
        }

        setActivePlayer(nextPlayer);
        lastTickRef.current = performance.now();
        if (!soundMuted) soundEffects.playClockClick();
        triggerVibrate();
      }
    },
    [activePlayer, isPaused, flagFell, selectedPreset.incrementSeconds, soundMuted, triggerVibrate]
  );

  // Pause or Resume
  const togglePause = () => {
    if (flagFell !== null) return;
    if (activePlayer === null) {
      setActivePlayer(1);
      setIsPaused(false);
      lastTickRef.current = performance.now();
    } else {
      setIsPaused((prev) => {
        const next = !prev;
        if (!next) {
          lastTickRef.current = performance.now();
        } else {
          lastTickRef.current = null;
        }
        return next;
      });
    }
  };

  // High precision countdown loop
  useEffect(() => {
    if (isPaused || activePlayer === null || flagFell !== null) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      lastTickRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      if (activePlayer === 1) {
        setTime1Ms((prev) => {
          const next = Math.max(0, prev - delta);
          if (next <= 0 && prev > 0) {
            setFlagFell(1);
            setIsPaused(true);
            if (!soundMuted) soundEffects.playClockBuzzer();
            triggerVibrate();
            return 0;
          }
          if (prev > 10000 && next <= 10000 && !soundMuted) {
            soundEffects.playLowTimeWarning();
          }
          // Optional ticking audio in analog mode
          if (clockView === 'analog' && analogTickSound && !soundMuted) {
            const sec = Math.floor(next / 1000);
            if (sec !== lastSecRef.current) {
              lastSecRef.current = sec;
              soundEffects.playClockTick();
            }
          }
          return next;
        });
      } else if (activePlayer === 2) {
        setTime2Ms((prev) => {
          const next = Math.max(0, prev - delta);
          if (next <= 0 && prev > 0) {
            setFlagFell(2);
            setIsPaused(true);
            if (!soundMuted) soundEffects.playClockBuzzer();
            triggerVibrate();
            return 0;
          }
          if (prev > 10000 && next <= 10000 && !soundMuted) {
            soundEffects.playLowTimeWarning();
          }
          if (clockView === 'analog' && analogTickSound && !soundMuted) {
            const sec = Math.floor(next / 1000);
            if (sec !== lastSecRef.current) {
              lastSecRef.current = sec;
              soundEffects.playClockTick();
            }
          }
          return next;
        });
      }

      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPaused, activePlayer, flagFell, soundMuted, triggerVibrate, clockView, analogTickSound]);

  // Robust Desktop Keyboard Shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      const leftPlayerId: 1 | 2 = swapSides ? 2 : 1;
      const rightPlayerId: 1 | 2 = swapSides ? 1 : 2;

      // Spacebar punches active player's clock (or starts/resumes if paused)
      if (e.code === 'Space') {
        e.preventDefault();
        if (activePlayer === null) {
          handlePlayerTap(2); // starts player 1 (White)
        } else if (isPaused) {
          togglePause();
        } else {
          handlePlayerTap(activePlayer);
        }
      }
      // Left clock tap keys: Left Shift, A, Z
      else if (e.code === 'ShiftLeft' || e.code === 'KeyA' || e.code === 'KeyZ') {
        e.preventDefault();
        handlePlayerTap(leftPlayerId);
      }
      // Right clock tap keys: Right Shift, Enter, L, M
      else if (
        e.code === 'ShiftRight' ||
        e.code === 'Enter' ||
        e.code === 'KeyL' ||
        e.code === 'KeyM'
      ) {
        e.preventDefault();
        handlePlayerTap(rightPlayerId);
      }
      // Pause toggle
      else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePause();
      }
      // Reset
      else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setIsResetConfirmOpen(true);
      }
      // Fullscreen
      else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      }
      // Swap sides
      else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setSwapSides((prev) => !prev);
      }
      // View cycle (DGT -> Analog -> Pads)
      else if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        setClockView((prev) => (prev === 'dgt' ? 'analog' : prev === 'analog' ? 'pads' : 'dgt'));
      }
      // Escape
      else if (e.key === 'Escape') {
        if (isQuickPresetOpen) {
          setIsQuickPresetOpen(false);
        } else if (isSettingsOpen) {
          setIsSettingsOpen(false);
        } else if (isResetConfirmOpen) {
          setIsResetConfirmOpen(false);
        } else if (showKeyboardShortcuts) {
          setShowKeyboardShortcuts(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    activePlayer,
    isPaused,
    handlePlayerTap,
    isQuickPresetOpen,
    isSettingsOpen,
    isResetConfirmOpen,
    showKeyboardShortcuts,
    swapSides,
    onClose,
  ]);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Format milliseconds into human-readable clock string
  const formatClock = (ms: number) => {
    if (ms <= 0) return '0.0';
    const totalSeconds = ms / 1000;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const tenths = Math.floor((ms % 1000) / 100);

    if (totalSeconds < 20 && showTenths) {
      return `${seconds}.${tenths}`;
    }

    if (hours > 0) {
      return `${hours}:${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    }

    return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  if (!isOpen) return null;

  // Identify Left and Right players based on swapSides
  const leftPlayer: 1 | 2 = swapSides ? 2 : 1;
  const rightPlayer: 1 | 2 = swapSides ? 1 : 2;
  const leftTime = leftPlayer === 1 ? time1Ms : time2Ms;
  const rightTime = rightPlayer === 1 ? time1Ms : time2Ms;
  const leftMoves = leftPlayer === 1 ? moves1 : moves2;
  const rightMoves = rightPlayer === 1 ? moves1 : moves2;
  const leftLabel = leftPlayer === 1 ? 'Player 1 (White)' : 'Player 2 (Black)';
  const rightLabel = rightPlayer === 1 ? 'Player 1 (White)' : 'Player 2 (Black)';
  const leftIcon = leftPlayer === 1 ? '⚪' : '⚫';
  const rightIcon = rightPlayer === 1 ? '⚪' : '⚫';

  // Physical Seesaw Rocker Switch Status:
  // When Left's turn is running: Left lever is pressed DOWN (-6px), Right lever is popped UP (+6px).
  // When Right's turn is running: Right lever is pressed DOWN (-6px), Left lever is popped UP (+6px).
  const isLeftDown = activePlayer === leftPlayer && !isPaused;
  const isRightDown = activePlayer === rightPlayer && !isPaused;

  return (
    <div
      ref={containerRef}
      id="desktop-chess-clock-app"
      className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-slate-100 select-none touch-manipulation overflow-hidden"
    >
      {/* TOP DESKTOP HEADER BAR */}
      <div className="w-full px-3 sm:px-6 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2 z-20 backdrop-blur-md">
        {/* Title and Badge */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <span className="font-black text-xs sm:text-sm tracking-wide text-white uppercase hidden xs:inline">
              Desktop Chess Clock
            </span>
          </div>

          {/* View Switcher: DGT Digital | Classic Analog | Split Pads */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setClockView('dgt')}
              className={`px-2 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${
                clockView === 'dgt'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="DGT 2010 Tournament Digital Clock console (V)"
            >
              DGT Digital
            </button>
            <button
              onClick={() => setClockView('analog')}
              className={`px-2 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${
                clockView === 'analog'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Classic Dual Mechanical Analog Clock (V)"
            >
              Analog Clock
            </button>
            <button
              onClick={() => setClockView('pads')}
              className={`px-2 sm:px-3 py-1 rounded-lg transition-all cursor-pointer ${
                clockView === 'pads'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Fullscreen Touch & Click Split Screen (V)"
            >
              Split Pads
            </button>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Swap Sides button */}
          <button
            onClick={() => setSwapSides(!swapSides)}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Swap White / Black positions on desktop (S)"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Swap Sides (S)</span>
          </button>

          {/* Keyboard Shortcuts Helper */}
          <button
            onClick={() => setShowKeyboardShortcuts(true)}
            className="p-1.5 sm:px-2.5 sm:py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Desktop Keyboard Hotkeys"
          >
            <Keyboard className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden lg:inline">Shortcuts</span>
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 sm:p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close */}
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/60 rounded-xl transition-colors cursor-pointer"
            title="Close Clock (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* CLOCK MAIN STAGE */}
      <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
        {/* ===================================================================
            VIEW 1: DGT DIGITAL TOURNAMENT CONSOLE (AUTHENTIC DESKTOP CLOCK)
            =================================================================== */}
        {clockView === 'dgt' && (
          <div className="w-full max-w-5xl flex flex-col items-center">
            {/* PHYSICAL MECHANICAL SEESAW ROCKER LEVER ON TOP */}
            <div className="w-11/12 max-w-3xl h-14 sm:h-16 flex items-end justify-between px-6 z-10 select-none">
              {/* Left Rocker Switch Button */}
              <button
                type="button"
                id="rocker-left"
                onClick={() => handlePlayerTap(leftPlayer)}
                className={`flex-1 h-12 sm:h-14 rounded-t-2xl border-t-2 border-x-2 border-slate-600 font-extrabold text-xs tracking-wider uppercase transition-all duration-150 cursor-pointer shadow-md flex items-center justify-center gap-2 ${
                  isLeftDown
                    ? 'translate-y-2.5 bg-gradient-to-b from-slate-800 to-slate-900 text-slate-500 border-slate-700 shadow-inner'
                    : 'bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 text-slate-900 border-white hover:brightness-105 shadow-xl'
                }`}
                title={`Click or press [L-Shift / A] to punch ${leftLabel}`}
              >
                <span>{leftIcon}</span>
                <span className="hidden sm:inline">{leftLabel}</span>
                <span className="text-[10px] opacity-75 font-mono">[L-Shift / A]</span>
              </button>

              {/* Center Rocker Pivot Fulcrum */}
              <div className="w-8 sm:w-12 h-6 bg-slate-950 border-t border-x border-slate-700 mx-2 rounded-t-lg flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-600 border border-slate-500 shadow-xs" />
              </div>

              {/* Right Rocker Switch Button */}
              <button
                type="button"
                id="rocker-right"
                onClick={() => handlePlayerTap(rightPlayer)}
                className={`flex-1 h-12 sm:h-14 rounded-t-2xl border-t-2 border-x-2 border-slate-600 font-extrabold text-xs tracking-wider uppercase transition-all duration-150 cursor-pointer shadow-md flex items-center justify-center gap-2 ${
                  isRightDown
                    ? 'translate-y-2.5 bg-gradient-to-b from-slate-800 to-slate-900 text-slate-500 border-slate-700 shadow-inner'
                    : 'bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 text-slate-900 border-white hover:brightness-105 shadow-xl'
                }`}
                title={`Click or press [R-Shift / Enter] to punch ${rightLabel}`}
              >
                <span>{rightIcon}</span>
                <span className="hidden sm:inline">{rightLabel}</span>
                <span className="text-[10px] opacity-75 font-mono">[R-Shift / Enter]</span>
              </button>
            </div>

            {/* MAIN CLOCK CHASSIS (Beveled Tournament Casing) */}
            <div className="w-full bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-4 border-slate-700/80 rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl relative">
              {/* Dual Digital LCD Windows (Side-by-Side on Desktop) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {/* LEFT CLOCK DISPLAY */}
                <div
                  id="dgt-display-left"
                  onClick={() => handlePlayerTap(leftPlayer)}
                  className={`relative p-5 sm:p-8 rounded-2xl border-3 flex flex-col items-center justify-center cursor-pointer transition-all duration-150 ${
                    flagFell === leftPlayer
                      ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse ring-4 ring-red-500/50'
                      : activePlayer === leftPlayer && !isPaused
                      ? 'bg-amber-500 border-amber-300 text-slate-950 ring-4 ring-amber-400/40 shadow-2xl shadow-amber-500/20'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {/* Top Info Header */}
                  <div className="w-full flex items-center justify-between mb-2 pointer-events-none">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{leftIcon}</span>
                      <span className="text-xs sm:text-sm font-black tracking-wider uppercase">
                        {leftLabel}
                      </span>
                    </div>
                    {showMoveCount && (
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded-full border bg-black/20 border-current font-bold">
                        Move {leftMoves}
                      </span>
                    )}
                  </div>

                  {/* Big Segmented Digits */}
                  <div className="font-mono font-black text-6xl sm:text-7xl lg:text-8xl tracking-tight leading-none pointer-events-none my-2 sm:my-4">
                    {formatClock(leftTime)}
                  </div>

                  {/* Status Banner */}
                  <div className="h-6 flex items-center justify-center pointer-events-none">
                    {flagFell === leftPlayer ? (
                      <span className="px-3 py-0.5 rounded-full bg-red-600 text-white font-extrabold text-xs flex items-center gap-1.5 animate-bounce">
                        <Flag className="w-3.5 h-3.5" /> FLAG FELL
                      </span>
                    ) : activePlayer === leftPlayer && !isPaused ? (
                      <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full bg-slate-950/20 text-slate-950">
                        Thinking...
                      </span>
                    ) : (
                      <span className="text-[11px] opacity-60 font-mono">
                        +{selectedPreset.incrementSeconds}s inc
                      </span>
                    )}
                  </div>

                  {/* Desktop Hotkey Tag */}
                  <div className="absolute bottom-2 left-3 text-[10px] font-mono opacity-50 pointer-events-none">
                    [L-Shift / A]
                  </div>
                </div>

                {/* RIGHT CLOCK DISPLAY */}
                <div
                  id="dgt-display-right"
                  onClick={() => handlePlayerTap(rightPlayer)}
                  className={`relative p-5 sm:p-8 rounded-2xl border-3 flex flex-col items-center justify-center cursor-pointer transition-all duration-150 ${
                    flagFell === rightPlayer
                      ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse ring-4 ring-red-500/50'
                      : activePlayer === rightPlayer && !isPaused
                      ? 'bg-amber-500 border-amber-300 text-slate-950 ring-4 ring-amber-400/40 shadow-2xl shadow-amber-500/20'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {/* Top Info Header */}
                  <div className="w-full flex items-center justify-between mb-2 pointer-events-none">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{rightIcon}</span>
                      <span className="text-xs sm:text-sm font-black tracking-wider uppercase">
                        {rightLabel}
                      </span>
                    </div>
                    {showMoveCount && (
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded-full border bg-black/20 border-current font-bold">
                        Move {rightMoves}
                      </span>
                    )}
                  </div>

                  {/* Big Segmented Digits */}
                  <div className="font-mono font-black text-6xl sm:text-7xl lg:text-8xl tracking-tight leading-none pointer-events-none my-2 sm:my-4">
                    {formatClock(rightTime)}
                  </div>

                  {/* Status Banner */}
                  <div className="h-6 flex items-center justify-center pointer-events-none">
                    {flagFell === rightPlayer ? (
                      <span className="px-3 py-0.5 rounded-full bg-red-600 text-white font-extrabold text-xs flex items-center gap-1.5 animate-bounce">
                        <Flag className="w-3.5 h-3.5" /> FLAG FELL
                      </span>
                    ) : activePlayer === rightPlayer && !isPaused ? (
                      <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full bg-slate-950/20 text-slate-950">
                        Thinking...
                      </span>
                    ) : (
                      <span className="text-[11px] opacity-60 font-mono">
                        +{selectedPreset.incrementSeconds}s inc
                      </span>
                    )}
                  </div>

                  {/* Desktop Hotkey Tag */}
                  <div className="absolute bottom-2 right-3 text-[10px] font-mono opacity-50 pointer-events-none">
                    [R-Shift / Enter]
                  </div>
                </div>
              </div>

              {/* Console Center Status Bar */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-amber-300 font-bold font-mono">
                    {selectedPreset.name}
                  </span>
                  <span>{selectedPreset.category}</span>
                  {selectedPreset.incrementSeconds > 0 && (
                    <span className="text-slate-500 font-mono">
                      (Fischer +{selectedPreset.incrementSeconds}s)
                    </span>
                  )}
                </div>

                <div className="text-slate-500 font-mono hidden sm:inline">
                  Punch: <kbd className="text-amber-300 font-bold">[Spacebar]</kbd> • Pause:{' '}
                  <kbd className="text-amber-300 font-bold">[P]</kbd>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            VIEW 2: CLASSIC DUAL MECHANICAL ANALOG CLOCK
            =================================================================== */}
        {clockView === 'analog' && (
          <div className="w-full max-w-5xl flex flex-col items-center">
            {/* Mechanical Wood Chassis */}
            <div className="w-full bg-[#241a14] border-4 border-[#3e2c22] rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl relative">
              {/* Dual Analog Clock Faces */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnalogClockFace
                  timeMs={leftTime}
                  totalSeconds={selectedPreset.totalSeconds}
                  isActive={activePlayer === leftPlayer && !isPaused}
                  isFlagged={flagFell === leftPlayer}
                  playerNum={leftPlayer}
                  playerLabel={`${leftIcon} ${leftLabel}`}
                  theme={theme}
                  onClick={() => handlePlayerTap(leftPlayer)}
                />
                <AnalogClockFace
                  timeMs={rightTime}
                  totalSeconds={selectedPreset.totalSeconds}
                  isActive={activePlayer === rightPlayer && !isPaused}
                  isFlagged={flagFell === rightPlayer}
                  playerNum={rightPlayer}
                  playerLabel={`${rightIcon} ${rightLabel}`}
                  theme={theme}
                  onClick={() => handlePlayerTap(rightPlayer)}
                />
              </div>

              {/* Vintage Analog Footnote */}
              <div className="mt-4 pt-3 border-t border-[#3e2c22] flex items-center justify-between text-xs text-[#b89f82]">
                <div className="flex items-center gap-2">
                  <span>Vintage Mechanical Ticking</span>
                  <button
                    onClick={() => setAnalogTickSound(!analogTickSound)}
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                      analogTickSound
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-black/30 border-stone-700 text-stone-500'
                    }`}
                  >
                    Tick Sound: {analogTickSound ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="font-mono text-[11px] opacity-75">
                  Red flag falls at 12:00 mark
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            VIEW 3: SPLIT SCREEN GIANT PADS (HIGH-CONTRAST TOUCH/CLICK)
            =================================================================== */}
        {clockView === 'pads' && (
          <div className="w-full h-full flex-1 flex flex-col md:flex-row gap-3 sm:gap-4 p-2">
            {/* LEFT PAD */}
            <div
              id="pad-left"
              onClick={() => handlePlayerTap(leftPlayer)}
              className={`flex-1 relative rounded-3xl border-3 flex flex-col items-center justify-center p-6 cursor-pointer transition-all duration-150 overflow-hidden ${
                flagFell === leftPlayer
                  ? 'bg-red-950 border-red-500 text-red-200 animate-pulse'
                  : activePlayer === leftPlayer && !isPaused
                  ? 'bg-gradient-to-br from-amber-500 to-amber-600 border-amber-300 text-slate-950 ring-4 ring-amber-400/40 shadow-2xl'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              } ${faceToFace ? 'rotate-180 md:rotate-0' : ''}`}
            >
              <div className="absolute top-4 left-6 right-6 flex items-center justify-between pointer-events-none">
                <span className="font-bold uppercase tracking-wider text-sm flex items-center gap-1.5">
                  <span>{leftIcon}</span>
                  <span>{leftLabel}</span>
                </span>
                {showMoveCount && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full border border-current">
                    Move {leftMoves}
                  </span>
                )}
              </div>

              <div className="font-mono font-black text-7xl sm:text-8xl lg:text-9xl pointer-events-none my-4">
                {formatClock(leftTime)}
              </div>

              {flagFell === leftPlayer ? (
                <div className="px-4 py-1 rounded-full bg-red-600 text-white font-black text-sm flex items-center gap-1.5 animate-bounce">
                  <Flag className="w-4 h-4" /> FLAG FELL
                </div>
              ) : (
                <div className="text-xs font-mono opacity-60 pointer-events-none">
                  [L-Shift / A] • +{selectedPreset.incrementSeconds}s
                </div>
              )}
            </div>

            {/* RIGHT PAD */}
            <div
              id="pad-right"
              onClick={() => handlePlayerTap(rightPlayer)}
              className={`flex-1 relative rounded-3xl border-3 flex flex-col items-center justify-center p-6 cursor-pointer transition-all duration-150 overflow-hidden ${
                flagFell === rightPlayer
                  ? 'bg-red-950 border-red-500 text-red-200 animate-pulse'
                  : activePlayer === rightPlayer && !isPaused
                  ? 'bg-gradient-to-br from-amber-500 to-amber-600 border-amber-300 text-slate-950 ring-4 ring-amber-400/40 shadow-2xl'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="absolute top-4 left-6 right-6 flex items-center justify-between pointer-events-none">
                <span className="font-bold uppercase tracking-wider text-sm flex items-center gap-1.5">
                  <span>{rightIcon}</span>
                  <span>{rightLabel}</span>
                </span>
                {showMoveCount && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full border border-current">
                    Move {rightMoves}
                  </span>
                )}
              </div>

              <div className="font-mono font-black text-7xl sm:text-8xl lg:text-9xl pointer-events-none my-4">
                {formatClock(rightTime)}
              </div>

              {flagFell === rightPlayer ? (
                <div className="px-4 py-1 rounded-full bg-red-600 text-white font-black text-sm flex items-center gap-1.5 animate-bounce">
                  <Flag className="w-4 h-4" /> FLAG FELL
                </div>
              ) : (
                <div className="text-xs font-mono opacity-60 pointer-events-none">
                  [R-Shift / Enter] • +{selectedPreset.incrementSeconds}s
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* FLOATING MASTER CONTROL TOOLBAR */}
      <div className="w-full px-3 sm:px-6 py-2.5 sm:py-3 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between gap-2 z-20 backdrop-blur-md">
        {/* Left tools: Presets / Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2 relative" ref={quickPresetRef}>
          {/* Preset Selector Dropdown / Quick Switcher Trigger */}
          <button
            id="btn-clock-presets"
            onClick={() => setIsQuickPresetOpen((prev) => !prev)}
            className="px-2.5 sm:px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 rounded-xl text-xs sm:text-sm font-semibold text-slate-200 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            title="Toggle between favorite & tournament presets"
          >
            {selectedPreset.isCustom ? (
              <Bookmark className="w-3.5 h-3.5 text-amber-400 fill-amber-400/40" />
            ) : (
              <Clock className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span className="text-amber-400 font-bold">{selectedPreset.name}</span>
            <span className="hidden sm:inline text-slate-400">({selectedPreset.category})</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                isQuickPresetOpen ? 'rotate-180 text-amber-400' : ''
              }`}
            />
          </button>

          {/* Quick Preset Selector Popover */}
          {isQuickPresetOpen && (
            <div
              id="popover-quick-presets"
              className="absolute bottom-full left-0 mb-2.5 w-76 sm:w-92 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-3.5 z-50 backdrop-blur-xl text-slate-200 max-h-[75vh] flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                <div className="flex items-center gap-1.5 font-bold text-xs text-white">
                  <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                  <span>Favorite & Tournament Presets</span>
                </div>
                <button
                  onClick={() => setIsQuickPresetOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 text-xs">
                {/* My Saved Training Presets */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-400/40" />
                      My Saved Presets ({customPresets.length})
                    </span>
                    <button
                      onClick={() => {
                        setIsQuickPresetOpen(false);
                        setIsSettingsOpen(true);
                        setPresetTabFilter('custom');
                      }}
                      className="text-[10px] text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
                    >
                      + Add New
                    </button>
                  </div>

                  {customPresets.length === 0 ? (
                    <div className="p-2.5 bg-slate-950/60 rounded-xl border border-dashed border-slate-800 text-[11px] text-slate-400 text-center">
                      No custom presets yet. Save your favorite training times in Settings!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {customPresets.map((preset) => {
                        const isSelected = selectedPreset.id === preset.id;
                        return (
                          <div
                            key={preset.id}
                            onClick={() => applyPreset(preset)}
                            className={`group p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                              isSelected
                                ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold shadow-xs'
                                : 'bg-slate-950 hover:bg-slate-800 border-slate-800 hover:border-slate-700 text-slate-200'
                            }`}
                          >
                            <div className="truncate pr-1">
                              <div className="font-bold text-xs truncate flex items-center gap-1">
                                {isSelected && <Check className="w-3 h-3 text-amber-400 inline shrink-0" />}
                                <span>{preset.name}</span>
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {Math.floor(preset.totalSeconds / 60)}m • +{preset.incrementSeconds}s
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteCustomPreset(preset.id, e)}
                              title="Delete saved preset"
                              className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-opacity cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tournament Standards */}
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Tournament Standards
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {CLOCK_PRESETS.slice(0, 9).map((preset) => {
                      const isSelected = selectedPreset.id === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => applyPreset(preset)}
                          className={`p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                              : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                          }`}
                        >
                          <div className="font-bold text-[11px] truncate">{preset.name}</div>
                          <div className="text-[9px] text-slate-500">
                            {preset.category}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Popover Footer: Open full Custom Builder */}
              <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => {
                    setIsQuickPresetOpen(false);
                    setIsSettingsOpen(true);
                  }}
                  className="w-full py-1.5 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Customize & Manage All Presets...</span>
                </button>
              </div>
            </div>
          )}

          {/* Settings Drawer Button */}
          <button
            id="btn-clock-settings"
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-xl transition-colors cursor-pointer"
            title="Clock options & customizations"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Center tools: Play/Pause and Reset */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Main Play / Pause Button */}
          <button
            id="btn-clock-play-pause"
            onClick={togglePause}
            className={`px-5 sm:px-8 py-2 sm:py-2.5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-lg ${
              isPaused
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
            }`}
            title={isPaused ? 'Resume Clock (Spacebar)' : 'Pause Clock (Spacebar or P)'}
          >
            {isPaused ? (
              <Play className="w-4 h-4 fill-current" />
            ) : (
              <Pause className="w-4 h-4 fill-current" />
            )}
            <span>{isPaused ? (activePlayer === null ? 'START' : 'RESUME') : 'PAUSE'}</span>
          </button>

          {/* Reset Clock Button */}
          <button
            id="btn-clock-reset"
            onClick={() => setIsResetConfirmOpen(true)}
            className="p-2 sm:px-3 sm:py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-red-400 border border-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Reset timers (R)"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        {/* Right tools: Sound, Face-to-Face, Keyboard */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundMuted(!soundMuted)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              soundMuted
                ? 'bg-slate-950 border-slate-800 text-slate-500'
                : 'bg-slate-950 border-slate-800 text-amber-400'
            }`}
            title={soundMuted ? 'Unmute Audio (M)' : 'Mute Audio (M)'}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Face-to-Face Inversion (for tablets / 2-in-1 laptops) */}
          <button
            onClick={() => setFaceToFace(!faceToFace)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              faceToFace
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-slate-950 border-slate-800 text-slate-400'
            }`}
            title={faceToFace ? 'Face-to-face mode ON (Inverted for flat table)' : 'Standard orientation'}
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SETTINGS DRAWER / MODAL */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-400" />
                <h2 className="text-base sm:text-lg font-bold text-white">Desktop Clock Settings</h2>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-1 text-xs sm:text-sm">
              {/* Success Notification Banner */}
              {saveSuccessMessage && (
                <div className="p-3 bg-emerald-500/20 border border-emerald-500/50 rounded-2xl flex items-center justify-between text-emerald-300 font-semibold text-xs animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-emerald-400 fill-emerald-400/40" />
                    <span>{saveSuccessMessage}</span>
                  </div>
                  <button
                    onClick={() => setSaveSuccessMessage(null)}
                    className="text-emerald-400 hover:text-white p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Presets Selection & Filter Tabs */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-slate-400 font-semibold uppercase text-[11px] tracking-wider">
                    Time Control Presets
                  </label>
                  <span className="text-[10px] text-slate-500">Click any preset to apply</span>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800 mb-3">
                  <button
                    type="button"
                    onClick={() => setPresetTabFilter('all')}
                    className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                      presetTabFilter === 'all'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    All ({customPresets.length + CLOCK_PRESETS.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetTabFilter('custom')}
                    className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                      presetTabFilter === 'custom'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-amber-400/90 hover:text-amber-300'
                    }`}
                  >
                    <Star className="w-3 h-3 fill-current" />
                    <span>Saved ({customPresets.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetTabFilter('tournament')}
                    className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                      presetTabFilter === 'tournament'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Tournament ({CLOCK_PRESETS.length})
                  </button>
                </div>

                {/* Saved Custom Presets Section */}
                {(presetTabFilter === 'all' || presetTabFilter === 'custom') && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                        <Bookmark className="w-3.5 h-3.5 fill-amber-400/30" />
                        My Saved Presets ({customPresets.length})
                      </span>
                      <span className="text-[10px] text-slate-500">Persistent favorites</span>
                    </div>

                    {customPresets.length === 0 ? (
                      <div className="p-3.5 bg-slate-950 rounded-2xl border border-dashed border-slate-800 text-center text-xs text-slate-400">
                        No custom presets saved yet. Configure your custom time below and click{' '}
                        <span className="text-amber-300 font-bold">Save as Preset</span>!
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {customPresets.map((preset) => {
                          const isSelected = selectedPreset.id === preset.id;
                          return (
                            <div
                              key={preset.id}
                              onClick={() => applyPreset(preset)}
                              className={`group relative p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                                isSelected
                                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold shadow-xs ring-2 ring-amber-400/20'
                                  : 'bg-slate-950 hover:bg-slate-850 border-amber-500/30 hover:border-amber-400/60 text-slate-200'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-1 mb-1">
                                <div className="text-xs font-black truncate pr-4 text-amber-200">
                                  {preset.name}
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteCustomPreset(preset.id, e)}
                                  title="Delete saved preset"
                                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all absolute top-2 right-2 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-amber-400/70" />
                                <span>
                                  {Math.floor(preset.totalSeconds / 60)}m • +{preset.incrementSeconds}s inc
                                </span>
                              </div>
                              {isSelected && (
                                <div className="mt-1.5 pt-1 border-t border-amber-500/30 flex items-center gap-1 text-[10px] text-amber-400 font-semibold">
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span>Active</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Tournament Standards Grid */}
                {(presetTabFilter === 'all' || presetTabFilter === 'tournament') && (
                  <div>
                    <label className="block text-slate-400 font-semibold mb-2 uppercase text-[11px] tracking-wider">
                      Tournament Controls
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {CLOCK_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => applyPreset(preset)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            selectedPreset.id === preset.id
                              ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 font-bold shadow-xs'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <div className="text-xs font-black">{preset.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {preset.category} • +{preset.incrementSeconds}s
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Custom Time Control & Preset Builder */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-slate-200 font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                    <Plus className="w-4 h-4 text-amber-400" />
                    <span>Create & Save Custom Preset</span>
                  </label>
                  <span className="text-[10px] text-slate-400">Save your favorite training times</span>
                </div>

                {/* Preset Name */}
                <div>
                  <span className="text-[11px] font-semibold text-slate-400">Preset Name (Optional)</span>
                  <input
                    type="text"
                    placeholder={`e.g. Endgame Drill, ${customMinutes}m + ${customIncrement}s, Tactics Sprint`}
                    value={customPresetName}
                    onChange={(e) => setCustomPresetName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveCustomPreset();
                      }
                    }}
                    className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs placeholder:text-slate-600 focus:border-amber-400 focus:outline-hidden"
                  />
                </div>

                {/* Minutes & Increment Inputs */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400">Minutes per player (1-180)</span>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={customMinutes}
                      onChange={(e) =>
                        setCustomMinutes(Math.max(1, Math.min(180, parseInt(e.target.value) || 1)))
                      }
                      className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-amber-400 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400">Increment (seconds, 0-120)</span>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      value={customIncrement}
                      onChange={(e) =>
                        setCustomIncrement(Math.max(0, Math.min(120, parseInt(e.target.value) || 0)))
                      }
                      className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-amber-400 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Quick duration chips */}
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold block mb-1">Quick Minutes:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[1, 2, 3, 5, 10, 12, 15, 20, 30].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setCustomMinutes(m)}
                        className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono transition-colors cursor-pointer ${
                          customMinutes === m
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick increment chips */}
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold block mb-1">Quick Increments:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 1, 2, 3, 5, 10, 15].map((inc) => (
                      <button
                        key={inc}
                        type="button"
                        onClick={() => setCustomIncrement(inc)}
                        className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono transition-colors cursor-pointer ${
                          customIncrement === inc
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        +{inc}s
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSaveCustomPreset()}
                    className="flex-1 py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                    <span>Save as Preset & Apply</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const customPreset: ClockPreset = {
                        id: `temp_${customMinutes}_${customIncrement}`,
                        name: `${customMinutes} + ${customIncrement}`,
                        category: 'Custom',
                        totalSeconds: customMinutes * 60,
                        incrementSeconds: customIncrement,
                      };
                      applyPreset(customPreset);
                    }}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white font-bold rounded-xl transition-all cursor-pointer text-xs"
                    title="Apply custom time without saving to presets"
                  >
                    Apply Once
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="space-y-3 pt-2">
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <div>
                    <div className="font-semibold text-slate-200">Sub-second Tenths</div>
                    <div className="text-[11px] text-slate-500">
                      Show tenths of a second when remaining time &lt; 20s
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={showTenths}
                    onChange={(e) => setShowTenths(e.target.checked)}
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <div>
                    <div className="font-semibold text-slate-200">Move Counters</div>
                    <div className="text-[11px] text-slate-500">
                      Track and display move number on player pads
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={showMoveCount}
                    onChange={(e) => setShowMoveCount(e.target.checked)}
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <div>
                    <div className="font-semibold text-slate-200">Analog Ticking Sound</div>
                    <div className="text-[11px] text-slate-500">
                      Play mechanical tick sound every second in analog mode
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={analogTickSound}
                    onChange={(e) => setAnalogTickSound(e.target.checked)}
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESET CONFIRMATION MODAL */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl text-center">
            <RotateCcw className="w-10 h-10 text-amber-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-1">Reset Chess Clock?</h3>
            <p className="text-xs text-slate-400 mb-5">
              This will reset both clocks back to {selectedPreset.name} and clear move counts.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-colors cursor-pointer shadow-md shadow-red-600/30"
              >
                Reset Clock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KEYBOARD SHORTCUTS HELPER MODAL */}
      {showKeyboardShortcuts && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Desktop Keyboard Controls</h3>
              </div>
              <button
                onClick={() => setShowKeyboardShortcuts(false)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium">Punch Active Clock (Switch Turn)</span>
                <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg font-mono text-amber-400 font-bold">
                  Spacebar
                </kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium">Left Clock Tap</span>
                <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg font-mono text-slate-200">
                  Left Shift / A / Z
                </kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium">Right Clock Tap</span>
                <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg font-mono text-slate-200">
                  Right Shift / Enter / L / M
                </kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium">Pause / Resume</span>
                <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg font-mono text-slate-200">
                  P
                </kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium">Swap Left/Right Sides</span>
                <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg font-mono text-slate-200">
                  S
                </kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium">Switch View (DGT / Analog / Pads)</span>
                <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg font-mono text-slate-200">
                  V
                </kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium">Reset Clock</span>
                <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg font-mono text-slate-200">
                  R
                </kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium">Toggle Fullscreen</span>
                <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg font-mono text-slate-200">
                  F
                </kbd>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowKeyboardShortcuts(false)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
