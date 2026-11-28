import React, { useState } from 'react';
import { X, Clock, Zap, Rocket, Sun, ChevronDown, ChevronUp, Check, Info, Timer } from 'lucide-react';

export interface TimeControlOption {
  id: string;
  category: 'bullet' | 'blitz' | 'rapid' | 'daily' | 'custom';
  label: string;
  name?: string;
  totalSeconds: number;
  incrementSeconds: number;
  description: string;
}

export const TIME_CONTROLS: TimeControlOption[] = [
  // Bullet
  { id: '1_0', category: 'bullet', label: '1 min', name: '1 min', totalSeconds: 60, incrementSeconds: 0, description: '1 minute per player' },
  { id: '1_1', category: 'bullet', label: '1 + 1', name: '1 + 1', totalSeconds: 60, incrementSeconds: 1, description: '1 min with 1s increment' },
  { id: '2_1', category: 'bullet', label: '2 + 1', name: '2 + 1', totalSeconds: 120, incrementSeconds: 1, description: '2 min with 1s increment' },

  // Blitz
  { id: '3_0', category: 'blitz', label: '3 min', name: '3 min', totalSeconds: 180, incrementSeconds: 0, description: '3 minutes per player' },
  { id: '3_2', category: 'blitz', label: '3 + 2', name: '3 + 2', totalSeconds: 180, incrementSeconds: 2, description: '3 min with 2s increment' },
  { id: '5_0', category: 'blitz', label: '5 min', name: '5 min', totalSeconds: 300, incrementSeconds: 0, description: '5 minutes per player' },

  // Rapid
  { id: '10_0', category: 'rapid', label: '10 min', name: '10 min', totalSeconds: 600, incrementSeconds: 0, description: '10 minutes per player' },
  { id: '10_5', category: 'rapid', label: '10 + 5', name: '10 + 5', totalSeconds: 600, incrementSeconds: 5, description: '10 min with 5s increment' },
  { id: '15_10', category: 'rapid', label: '15 + 10', name: '15 + 10', totalSeconds: 900, incrementSeconds: 10, description: '15 min with 10s increment' },

  // Daily
  { id: '1_day', category: 'daily', label: '1 day', name: '1 day', totalSeconds: 86400, incrementSeconds: 0, description: '1 day per move' },
  { id: '3_days', category: 'daily', label: '3 days', name: '3 days', totalSeconds: 259200, incrementSeconds: 0, description: '3 days per move' },
  { id: '7_days', category: 'daily', label: '7 days', name: '7 days', totalSeconds: 604800, incrementSeconds: 0, description: '7 days per move' },
];

interface TimeControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTimeControl?: TimeControlOption;
  selectedControl?: TimeControlOption;
  onSelectTimeControl?: (tc: TimeControlOption, isRated: boolean) => void;
  onSelectControl?: (tc: TimeControlOption, isRated?: boolean) => void;
  isRated?: boolean;
  onToggleRated?: (isRated: boolean) => void;
  onOpenChessClockApp?: () => void;
}

export const TimeControlModal: React.FC<TimeControlModalProps> = ({
  isOpen,
  onClose,
  selectedTimeControl,
  selectedControl,
  onSelectTimeControl,
  onSelectControl,
  isRated: initialRated = true,
  onToggleRated,
  onOpenChessClockApp,
}) => {
  const fallbackTC = TIME_CONTROLS[8]; // Rapid 15+10
  const initialTC = selectedTimeControl || selectedControl || fallbackTC;

  const [selected, setSelected] = useState<TimeControlOption>(initialTC);
  const [isRated, setIsRated] = useState<boolean>(initialRated);
  const [isHeaderOpen, setIsHeaderOpen] = useState(true);
  const [showMoreControls, setShowMoreControls] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(20);
  const [customIncrement, setCustomIncrement] = useState(5);

  React.useEffect(() => {
    const nextTC = selectedTimeControl || selectedControl;
    if (nextTC) {
      setSelected(nextTC);
    }
  }, [selectedTimeControl, selectedControl]);

  React.useEffect(() => {
    setIsRated(initialRated);
  }, [initialRated]);

  if (!isOpen) return null;

  const currentSelection = selected || initialTC;

  const handleApply = () => {
    if (onSelectTimeControl) {
      onSelectTimeControl(currentSelection, isRated);
    }
    if (onSelectControl) {
      onSelectControl(currentSelection, isRated);
    }
    if (onToggleRated) {
      onToggleRated(isRated);
    }
    onClose();
  };

  const handleCustomApply = () => {
    const customTC: TimeControlOption = {
      id: `custom_${customMinutes}_${customIncrement}`,
      category: 'custom',
      label: `${customMinutes} + ${customIncrement}`,
      name: `${customMinutes} + ${customIncrement}`,
      totalSeconds: customMinutes * 60,
      incrementSeconds: customIncrement,
      description: `${customMinutes} min with ${customIncrement}s increment`,
    };
    setSelected(customTC);
    if (onSelectTimeControl) {
      onSelectTimeControl(customTC, isRated);
    }
    if (onSelectControl) {
      onSelectControl(customTC, isRated);
    }
    if (onToggleRated) {
      onToggleRated(isRated);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div 
        id="time-control-card"
        className="w-full max-w-[360px] bg-[#262421] text-stone-100 rounded-2xl shadow-2xl border border-stone-800 p-4 relative flex flex-col gap-3 max-h-[92vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 transition-colors p-1"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Selected Header Card (as in screenshot) */}
        <div 
          onClick={() => setIsHeaderOpen(!isHeaderOpen)}
          className="bg-[#302e2b] hover:bg-[#383531] transition-colors rounded-xl p-3 flex items-center justify-between cursor-pointer border border-stone-700/50 mt-1"
        >
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-[#81b64c]" />
            <span className="font-bold text-base text-stone-100">
              {currentSelection.label || currentSelection.name || '15 + 10'} ({currentSelection.category === 'rapid' ? 'Rapid' : currentSelection.category === 'blitz' ? 'Blitz' : currentSelection.category === 'bullet' ? 'Bullet' : 'Daily'})
            </span>
          </div>
          {isHeaderOpen ? (
            <ChevronUp className="w-5 h-5 text-stone-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-stone-400" />
          )}
        </div>

        {/* Variant Card */}
        <div className="bg-[#302e2b] rounded-xl p-3 flex items-center justify-between border border-stone-700/50">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">🏁</span>
            <span className="font-semibold text-sm text-stone-200">Standard</span>
          </div>
          <ChevronDown className="w-4 h-4 text-stone-400" />
        </div>

        {/* Rated Toggle Row */}
        <div className="flex items-center justify-between px-1 py-1">
          <span className="font-bold text-stone-200 text-sm">Rated</span>
          <button
            type="button"
            role="switch"
            aria-checked={isRated}
            onClick={() => setIsRated(!isRated)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
              isRated ? 'bg-[#81b64c] justify-end' : 'bg-stone-700 justify-start'
            }`}
          >
            <div className="bg-white w-4 h-4 rounded-full shadow-md transform transition-transform" />
          </button>
        </div>

        {/* Time Control Options Grid */}
        <div className="flex flex-col gap-3">
          {/* Bullet */}
          <div>
            <div className="flex items-center gap-1.5 text-stone-300 text-xs font-semibold mb-1.5">
              <Rocket className="w-3.5 h-3.5 text-amber-500" />
              <span>Bullet</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {TIME_CONTROLS.filter((tc) => tc.category === 'bullet').map((tc) => {
                const isCurrent = currentSelection.id === tc.id;
                return (
                  <button
                    key={tc.id}
                    onClick={() => setSelected(tc)}
                    className={`py-2.5 px-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[#363430] border-2 border-[#81b64c] text-white shadow-sm'
                        : 'bg-[#363430] hover:bg-[#403e39] text-stone-200 border border-stone-700/30'
                    }`}
                  >
                    {tc.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Blitz */}
          <div>
            <div className="flex items-center gap-1.5 text-stone-300 text-xs font-semibold mb-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Blitz</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {TIME_CONTROLS.filter((tc) => tc.category === 'blitz').map((tc) => {
                const isCurrent = currentSelection.id === tc.id;
                return (
                  <button
                    key={tc.id}
                    onClick={() => setSelected(tc)}
                    className={`py-2.5 px-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[#363430] border-2 border-[#81b64c] text-white shadow-sm'
                        : 'bg-[#363430] hover:bg-[#403e39] text-stone-200 border border-stone-700/30'
                    }`}
                  >
                    {tc.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rapid */}
          <div>
            <div className="flex items-center gap-1.5 text-stone-300 text-xs font-semibold mb-1.5">
              <Clock className="w-3.5 h-3.5 text-[#81b64c]" />
              <span>Rapid</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {TIME_CONTROLS.filter((tc) => tc.category === 'rapid').map((tc) => {
                const isCurrent = currentSelection.id === tc.id;
                return (
                  <button
                    key={tc.id}
                    onClick={() => setSelected(tc)}
                    className={`py-2.5 px-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[#363430] border-2 border-[#81b64c] text-white shadow-sm'
                        : 'bg-[#363430] hover:bg-[#403e39] text-stone-200 border border-stone-700/30'
                    }`}
                  >
                    {tc.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily */}
          <div>
            <div className="flex items-center gap-1.5 text-stone-300 text-xs font-semibold mb-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span>Daily</span>
              <Info className="w-3 h-3 text-stone-500 ml-0.5" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {TIME_CONTROLS.filter((tc) => tc.category === 'daily').map((tc) => {
                const isCurrent = currentSelection.id === tc.id;
                return (
                  <button
                    key={tc.id}
                    onClick={() => setSelected(tc)}
                    className={`py-2.5 px-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[#363430] border-2 border-[#81b64c] text-white shadow-sm'
                        : 'bg-[#363430] hover:bg-[#403e39] text-stone-200 border border-stone-700/30'
                    }`}
                  >
                    {tc.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* More Time Controls Accordion */}
        <div className="border-t border-stone-800/80 pt-2">
          <button
            onClick={() => setShowMoreControls(!showMoreControls)}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
          >
            <span>More Time Controls</span>
            {showMoreControls ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showMoreControls && (
            <div className="mt-2 bg-[#1f1d1b] p-3 rounded-xl flex flex-col gap-2.5 border border-stone-800">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-stone-400 block mb-1">Minutes</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-[#2a2825] border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-100 focus:border-[#81b64c] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-stone-400 block mb-1">Increment (sec)</label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={customIncrement}
                    onChange={(e) => setCustomIncrement(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-[#2a2825] border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-100 focus:border-[#81b64c] outline-none"
                  />
                </div>
              </div>
              <button
                onClick={handleCustomApply}
                className="w-full py-1.5 bg-stone-700 hover:bg-stone-600 text-stone-100 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Set Custom Clock
              </button>
            </div>
          )}
        </div>

        {/* Launch Standalone Chess Clock (Desktop & Mobile OTB play) */}
        {onOpenChessClockApp && (
          <button
            type="button"
            id="btn-modal-open-clock-app"
            onClick={() => {
              onClose();
              onOpenChessClockApp();
            }}
            className="w-full py-2.5 px-3 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400 text-amber-300 font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Timer className="w-4 h-4 text-amber-400" />
            <span>Launch Desktop Chess Clock (DGT & Analog)</span>
          </button>
        )}

        {/* Big Green Play / Confirm CTA Button */}
        <button
          onClick={handleApply}
          className="w-full py-3.5 bg-[#81b64c] hover:bg-[#8cc453] active:bg-[#72a142] text-white font-extrabold text-base rounded-xl transition-all shadow-lg hover:shadow-[#81b64c]/30 cursor-pointer flex items-center justify-center gap-2 mt-1"
        >
          <Check className="w-5 h-5" />
          <span>Play ({currentSelection.label || currentSelection.name || '15 + 10'})</span>
        </button>
      </div>
    </div>
  );
};
