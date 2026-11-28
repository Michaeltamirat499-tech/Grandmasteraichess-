import React, { useState } from 'react';
import { TimeControl, LobbyGame, UserStats } from '../types';
import { Users, Copy, Check, Play, Clock, Share2, Shield, Smartphone, Globe } from 'lucide-react';

interface LobbyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserStats;
  onGameCreated: (game: LobbyGame) => void;
  onGameJoined: (game: LobbyGame) => void;
}

export const LobbyModal: React.FC<LobbyModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onGameCreated,
  onGameJoined,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'join' | 'public'>('create');
  const [timeControl, setTimeControl] = useState<TimeControl>('5m');
  const [colorPreference, setColorPreference] = useState<'w' | 'b' | 'random'>('random');
  const [joinCode, setJoinCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [createdLobby, setCreatedLobby] = useState<LobbyGame | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const handleCreateLobby = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/lobby/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          username: currentUser.username,
          rating: currentUser.rating,
          timeControl,
          colorPreference,
        }),
      });

      if (!res.ok) throw new Error('Failed to create private lobby');
      const game: LobbyGame = await res.json();
      setCreatedLobby(game);
      onGameCreated(game);
    } catch (err) {
      setErrorMessage((err as Error).message || 'Server error creating lobby');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinLobby = async (codeToJoin?: string) => {
    const code = (codeToJoin || joinCode).trim().toUpperCase();
    if (!code) {
      setErrorMessage('Please enter a valid room code');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/lobby/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          userId: currentUser.id,
          username: currentUser.username,
          rating: currentUser.rating,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not join lobby');
      }

      const game: LobbyGame = await res.json();
      onGameJoined(game);
      onClose();
    } catch (err) {
      setErrorMessage((err as Error).message || 'Could not join lobby');
    } finally {
      setIsLoading(false);
    }
  };

  const copyInviteLink = (code: string) => {
    const url = `${window.location.origin}?room=${code}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 cursor-pointer"
        >
          ✕
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-slate-100">
              Live Chess Matchmaking
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <Smartphone className="w-3 h-3 text-cyan-400" />
              Cross-Platform: iOS, Android, PC
            </p>
          </div>
        </div>

        {/* Tab Selection */}
        {!createdLobby && (
          <div className="flex gap-2 p-1 bg-slate-950 rounded-xl mb-5 border border-slate-800">
            <button
              onClick={() => { setActiveTab('create'); setErrorMessage(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'create'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Private Room
            </button>
            <button
              onClick={() => { setActiveTab('join'); setErrorMessage(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'join'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Join by Code
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-800/60 text-xs text-red-200">
            {errorMessage}
          </div>
        )}

        {/* Created Lobby Waiting Room */}
        {createdLobby ? (
          <div className="space-y-4 text-center py-2 animate-in zoom-in-95">
            <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                Private Room Invite Code
              </span>
              <div className="text-3xl font-mono font-extrabold text-amber-400 tracking-wider mt-1 mb-2">
                {createdLobby.code}
              </div>
              <p className="text-xs text-slate-300">
                Share this 6-character code with your friend on any mobile or desktop browser!
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => copyInviteLink(createdLobby.code)}
                className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Link Copied!' : 'Copy Invite Link'}</span>
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Play Grandmaster Chess with me!',
                      text: `Join my live chess match using room code: ${createdLobby.code}`,
                      url: `${window.location.origin}?room=${createdLobby.code}`,
                    }).catch(() => {});
                  } else {
                    copyInviteLink(createdLobby.code);
                  }
                }}
                className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors cursor-pointer"
                title="Share"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Waiting for opponent to enter the room...</span>
            </div>

            <button
              onClick={() => { setCreatedLobby(null); onClose(); }}
              className="text-xs text-slate-500 hover:text-slate-300 underline cursor-pointer"
            >
              Close and wait on board
            </button>
          </div>
        ) : activeTab === 'create' ? (
          /* Create Lobby Configuration */
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" /> Time Control
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['1m', '3m', '5m', '10m', '15m', 'unlimited'] as TimeControl[]).map((tc) => (
                  <button
                    key={tc}
                    type="button"
                    onClick={() => setTimeControl(tc)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      timeControl === tc
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-xs'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {tc === '1m' ? '1 min (Bullet)' :
                     tc === '3m' ? '3 min (Blitz)' :
                     tc === '5m' ? '5 min (Blitz)' :
                     tc === '10m' ? '10 min (Rapid)' :
                     tc === '15m' ? '15 min (Rapid)' : 'Unlimited'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-400" /> Play As
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'w', label: 'White', icon: '♔' },
                  { id: 'random', label: 'Random', icon: '☯' },
                  { id: 'b', label: 'Black', icon: '♚' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorPreference(c.id as 'w' | 'b' | 'random')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      colorPreference === c.id
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-base leading-none">{c.icon}</span>
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleCreateLobby}
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg mt-2"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>{isLoading ? 'Creating Room...' : 'Create Private Game Room'}</span>
            </button>
          </div>
        ) : (
          /* Join by Code */
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Enter 6-Character Room Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={joinCode ?? ''}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g. GM-7492 or AB12CD"
                className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3.5 text-center font-mono text-xl font-bold tracking-widest text-amber-400 placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              onClick={() => handleJoinLobby()}
              disabled={isLoading || !joinCode.trim()}
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>{isLoading ? 'Joining Match...' : 'Join Game Now'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
