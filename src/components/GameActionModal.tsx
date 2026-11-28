import React from 'react';
import { Flag, Handshake, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { GMCoach } from '../types';

interface GameActionModalProps {
  isOpen: boolean;
  type: 'resign' | 'draw' | null;
  onClose: () => void;
  onConfirmResign: () => void;
  onConfirmDrawOffer: () => void;
  coach?: GMCoach;
  evalScore?: number;
}

export const GameActionModal: React.FC<GameActionModalProps> = ({
  isOpen,
  type,
  onClose,
  onConfirmResign,
  onConfirmDrawOffer,
  coach,
  evalScore = 0,
}) => {
  if (!isOpen || !type) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-5 flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                type === 'resign'
                  ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                  : 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
              }`}
            >
              {type === 'resign' ? <Flag className="w-4 h-4" /> : <Handshake className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">
                {type === 'resign' ? 'Resign Match?' : 'Offer Draw?'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {type === 'resign' ? 'Concede game to your opponent' : 'Propose mutual agreement to split point (½ - ½)'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 p-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="py-4 text-xs space-y-3">
          {type === 'resign' ? (
            <div className="p-3 rounded-2xl bg-red-950/20 border border-red-800/30 text-slate-300 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Resigning will end this match immediately as a loss. Your performance history and rating will be updated accordingly.
                </p>
              </div>
              {coach && (
                <div className="pt-2 border-t border-red-900/30 text-[11px] text-slate-400 italic">
                  "{coach.name}: An honorable resignation when the position is beyond salvation is the mark of a true chess player."
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-blue-950/20 border border-blue-800/30 text-slate-300 space-y-2">
              <div className="flex items-start gap-2">
                <Handshake className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Offering a draw sends a proposal to your opponent. If accepted, the game ends in a ½ - ½ split.
                </p>
              </div>
              {coach && (
                <div className="pt-2 border-t border-blue-900/30 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200">{coach.name}'s assessment:</span>{' '}
                  {Math.abs(evalScore) < 1.0
                    ? 'The dynamic balance is equal. A draw offer is strategically sound.'
                    : evalScore > 1.5
                    ? 'You have good winning chances, consider pressing for the full point!'
                    : 'A draw proposal is a prudent resource in an uphill battle.'}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs cursor-pointer transition-colors"
          >
            Cancel
          </button>

          {type === 'resign' ? (
            <button
              onClick={() => {
                onConfirmResign();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-lg shadow-red-950"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Confirm Resign</span>
            </button>
          ) : (
            <button
              onClick={() => {
                onConfirmDrawOffer();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-lg shadow-blue-950"
            >
              <Handshake className="w-3.5 h-3.5" />
              <span>Offer Draw</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
