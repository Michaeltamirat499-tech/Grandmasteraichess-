import React, { useState, useEffect } from 'react';
import { UserStats } from '../types';
import { Trophy, Award, TrendingUp, Flame, User, Swords, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { saveUserProfile, syncProfileWithServer } from '../utils/storage';

interface LeaderboardAndStatsProps {
  currentUser: UserStats;
  onUpdateUser: (user: UserStats) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface LeaderboardEntry {
  id: string;
  username: string;
  rating: number;
  seasonTier: string;
  seasonPoints: number;
  wins: number;
  gamesPlayed: number;
  avatar: string;
}

export const LeaderboardAndStats: React.FC<LeaderboardAndStatsProps> = ({
  currentUser,
  onUpdateUser,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'stats' | 'season'>('leaderboard');
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState(currentUser?.username || '');

  useEffect(() => {
    if (currentUser?.username) {
      setEditName(currentUser.username);
    }
  }, [currentUser?.username]);

  useEffect(() => {
    if (isOpen) {
      fetchLeaderboard();
    }
  }, [isOpen]);

  const fetchLeaderboard = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const data = await res.json();
        setLeaderboardData(data.leaderboard || []);
      }
    } catch {
      // Fallback local entries if offline
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveName = async () => {
    if (!editName.trim()) return;
    const updated = { ...currentUser, username: editName.trim() };
    saveUserProfile(updated);
    onUpdateUser(updated);
    setIsEditingName(false);
    await syncProfileWithServer(updated);
  };

  if (!isOpen) return null;

  const winRate = currentUser.gamesPlayed > 0
    ? Math.round((currentUser.wins / currentUser.gamesPlayed) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-100">
                Rankings & Performance
              </h2>
              <p className="text-xs text-slate-400">
                Cloud-synced performance statistics & seasonal league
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

        {/* Tab Buttons */}
        <div className="px-5 pt-3">
          <div className="flex gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                activeTab === 'leaderboard'
                  ? 'bg-amber-500 text-slate-950 shadow-xs font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Global Leaderboard
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                activeTab === 'stats'
                  ? 'bg-amber-500 text-slate-950 shadow-xs font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              My Performance Stats
            </button>
            <button
              onClick={() => setActiveTab('season')}
              className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                activeTab === 'season'
                  ? 'bg-amber-500 text-slate-950 shadow-xs font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Seasonal League
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {/* TAB 1: Global Leaderboard */}
          {activeTab === 'leaderboard' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 px-2">
                <span>Player</span>
                <span className="flex items-center gap-6">
                  <span>Tier</span>
                  <span>Rating</span>
                </span>
              </div>

              {isLoading ? (
                <div className="text-center py-8 text-xs text-slate-400">Loading standings...</div>
              ) : (
                <div className="space-y-2">
                  {leaderboardData.map((player, idx) => {
                    const isMe = player.id === currentUser.id;
                    const rankBadge = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                    return (
                      <div
                        key={player.id}
                        className={`p-3 rounded-2xl flex items-center justify-between border transition-all ${
                          isMe
                            ? 'bg-amber-500/10 border-amber-500/50 shadow-sm'
                            : 'bg-slate-950/60 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-center text-sm font-bold text-amber-400">
                            {rankBadge}
                          </span>
                          <span className="text-lg">{player.avatar || '♟️'}</span>
                          <div>
                            <span className="font-semibold text-xs text-slate-200 flex items-center gap-1.5">
                              {player.username}
                              {isMe && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-extrabold">
                                  YOU
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {player.wins}W / {player.gamesPlayed}G
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-5">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 border border-slate-700">
                            {player.seasonTier}
                          </span>
                          <span className="font-mono font-bold text-sm text-amber-400 min-w-[44px] text-right">
                            {player.rating}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Performance Stats & Ranking History */}
          {activeTab === 'stats' && (
            <div className="space-y-4 text-xs">
              {/* Profile Card with Guest Name Edit */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl">
                    {currentUser.avatar}
                  </div>
                  <div>
                    {isEditingName ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editName ?? ''}
                          onChange={(e) => setEditName(e.target.value)}
                          className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-100 font-semibold"
                        />
                        <button
                          onClick={handleSaveName}
                          className="p-1 bg-amber-500 text-slate-950 rounded-lg font-bold"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-100">{currentUser.username}</h3>
                        <button
                          onClick={() => setIsEditingName(true)}
                          className="text-[10px] text-amber-400 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    )}
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      {currentUser.isGuest ? 'Guest Account (No login needed)' : 'Registered Player'}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase text-slate-400">Current Rating</span>
                  <div className="text-xl font-mono font-extrabold text-amber-400">
                    {currentUser.rating}
                  </div>
                </div>
              </div>

              {/* Stats 4-Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <span className="text-[10px] uppercase text-slate-400 flex items-center justify-center gap-1">
                    <Swords className="w-3 h-3 text-cyan-400" /> Games
                  </span>
                  <div className="text-base font-bold text-slate-200 mt-0.5">{currentUser.gamesPlayed}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <span className="text-[10px] uppercase text-slate-400 flex items-center justify-center gap-1">
                    <TrendingUp className="w-3 h-3 text-emerald-400" /> Win Rate
                  </span>
                  <div className="text-base font-bold text-emerald-300 mt-0.5">{winRate}%</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <span className="text-[10px] uppercase text-slate-400 flex items-center justify-center gap-1">
                    <Flame className="w-3 h-3 text-amber-500" /> Streak
                  </span>
                  <div className="text-base font-bold text-amber-400 mt-0.5">{currentUser.winStreak}W</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <span className="text-[10px] uppercase text-slate-400 flex items-center justify-center gap-1">
                    <Award className="w-3 h-3 text-purple-400" /> Peak
                  </span>
                  <div className="text-base font-bold text-purple-300 mt-0.5">{currentUser.peakRating}</div>
                </div>
              </div>

              {/* Match History Table */}
              <div>
                <h4 className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-400" /> Ranking History & Match Log
                </h4>
                {currentUser.ratingHistory.length === 0 ? (
                  <p className="text-slate-500 text-center py-4">No match records yet. Play a game to record stats!</p>
                ) : (
                  <div className="space-y-1.5">
                    {currentUser.ratingHistory.slice(-5).reverse().map((rec, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-semibold text-slate-200">{rec.opponent}</span>
                          <span className="text-[10px] text-slate-400 ml-2">{rec.date}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                              rec.result === 'win'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : rec.result === 'loss'
                                ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                                : 'bg-slate-700 text-slate-300 border border-slate-600'
                            }`}
                          >
                            {rec.result}
                          </span>
                          <span className="font-mono font-bold text-slate-300">{rec.rating}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Seasonal League Ranking System */}
          {activeTab === 'season' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-cyan-950/40 border border-amber-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase font-bold tracking-wider text-amber-400">
                    Active Circuit • Season 4
                  </span>
                  <span className="text-[10px] text-slate-400">Ends in 24 Days</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-100 mb-1">
                  Championship Grand Prix
                </h3>
                <p className="text-slate-300 leading-relaxed">
                  Earn League Points for winning matches and completing AI Engine analysis challenges.
                </p>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400">Your League Tier</span>
                    <div className="font-bold text-amber-400 text-sm flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-amber-400" />
                      {currentUser.seasonTier} League
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400">League Points</span>
                    <div className="font-mono font-bold text-slate-200 text-sm">
                      {currentUser.seasonPoints} LP
                    </div>
                  </div>
                </div>
              </div>

              {/* Tiers Breakdown */}
              <div className="space-y-1.5">
                <h4 className="font-semibold text-slate-300 mb-1">Tier Progression</h4>
                {[
                  { tier: 'Grandmaster', rating: '2500+ Elo', color: 'text-amber-300', badge: '👑' },
                  { tier: 'Master', rating: '2300 - 2499 Elo', color: 'text-purple-300', badge: '💎' },
                  { tier: 'Diamond', rating: '2000 - 2299 Elo', color: 'text-cyan-300', badge: '🔷' },
                  { tier: 'Platinum', rating: '1700 - 1999 Elo', color: 'text-emerald-300', badge: '🛡️' },
                  { tier: 'Gold', rating: '1400 - 1699 Elo', color: 'text-yellow-300', badge: '⭐' },
                  { tier: 'Silver', rating: '1200 - 1399 Elo', color: 'text-slate-300', badge: '⚔️' },
                  { tier: 'Bronze', rating: '0 - 1199 Elo', color: 'text-orange-300', badge: '♟️' },
                ].map((t) => (
                  <div
                    key={t.tier}
                    className={`p-2.5 rounded-xl border flex items-center justify-between ${
                      currentUser.seasonTier === t.tier
                        ? 'bg-amber-500/15 border-amber-500/50'
                        : 'bg-slate-950/50 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{t.badge}</span>
                      <span className={`font-semibold ${t.color}`}>{t.tier}</span>
                    </div>
                    <span className="font-mono text-slate-400 text-[11px]">{t.rating}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
