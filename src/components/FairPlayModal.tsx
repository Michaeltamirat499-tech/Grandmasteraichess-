import React, { useState } from 'react';
import { ShieldCheck, Scale, AlertTriangle, CheckCircle2, UserCheck, Lock } from 'lucide-react';
import { UserProfile, FairPlayAgreement } from '../types';

interface FairPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onAcceptAgreement: (signature: string) => Promise<void>;
}

export const FairPlayModal: React.FC<FairPlayModalProps> = ({
  isOpen,
  onClose,
  user,
  onAcceptAgreement,
}) => {
  const [signature, setSignature] = useState(user?.username || '');
  const [agreedTerms, setAgreedTerms] = useState(user?.fairPlay?.accepted || false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (user?.username) {
      setSignature(user.username);
    }
    if (user?.fairPlay?.accepted !== undefined) {
      setAgreedTerms(!!user.fairPlay.accepted);
    }
  }, [user?.username, user?.fairPlay?.accepted]);

  if (!isOpen) return null;

  const isAlreadySigned = !!user.fairPlay?.accepted;

  const handleSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms || !signature.trim()) return;
    setIsSubmitting(true);
    try {
      await onAcceptAgreement(signature.trim());
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
                Fair Play & Sportsmanship Agreement
                {isAlreadySigned && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                    Signed & Verified
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                Official Grandmaster Standard for Honest Chess Competition
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200/90 leading-relaxed flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
            <span>
              Chess is an honorable battle of minds. To safeguard competitive integrity across live matches, friend lobbies, and Grandmaster analysis, all players must adhere to our universal Fair Play code.
            </span>
          </div>

          {/* Pillars */}
          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-200 mb-1">
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                1. Zero Tolerance for Engine Assistance
              </div>
              <p className="text-slate-400 leading-relaxed pl-5.5">
                You strictly pledge not to use chess engines (e.g. Stockfish, Leela, Komodo), opening databases, or AI calculation bots during live games or uncompleted matches.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-200 mb-1">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                2. Sole Decision-Making & No Outside Consultation
              </div>
              <p className="text-slate-400 leading-relaxed pl-5.5">
                All moves must be your own. Consulting coaches, spectators, or running parallel analysis boards while a rated or lobby game is in progress is prohibited.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-200 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                3. Respectful Game Resolution (Draws & Resignations)
              </div>
              <p className="text-slate-400 leading-relaxed pl-5.5">
                Players agree to use the <strong>Resign</strong> and <strong>Draw</strong> buttons honorably. Intentionally stalling time in lost positions or spamming draw offers when severely down in material violates our sportsmanship charter.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-200 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
                4. Anti-Sandbagging & Authentic Rating
              </div>
              <p className="text-slate-400 leading-relaxed pl-5.5">
                Intentionally losing games to lower your rating or manipulate tournament brackets is strictly forbidden.
              </p>
            </div>
          </div>

          {/* Existing signature info or Pledge Form */}
          {isAlreadySigned ? (
            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 text-slate-300">
              <div className="flex items-center gap-2 text-emerald-400 font-bold mb-1">
                <CheckCircle2 className="w-4 h-4" />
                Fair Play Agreement Signed
              </div>
              <p className="text-xs text-slate-300">
                Signed by: <span className="font-semibold text-slate-100">{user.fairPlay?.pledgeSignature}</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Pledged on: {new Date(user.fairPlay?.acceptedAt || Date.now()).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSign} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-amber-400"
                />
                <span className="text-slate-300 leading-relaxed">
                  I pledge on my chess honor to play cleanly, without engine help or outside consultation, and to uphold sportsmanship across all matches.
                </span>
              </label>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">
                  Player Digital Signature / Full Name
                </label>
                <input
                  type="text"
                  value={signature ?? ''}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="Type your name or username to sign"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={!agreedTerms || !signature.trim() || isSubmitting}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-slate-100 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSubmitting ? 'Signing...' : 'Accept & Sign Fair Play Agreement'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
