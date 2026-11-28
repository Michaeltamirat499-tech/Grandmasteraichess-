import React, { useState, useEffect } from 'react';
import { Globe, Search, ExternalLink, Flame, Trophy, Play, Puzzle, Radio, Tv, Link2, CheckCircle2, RefreshCw, AlertCircle, Swords } from 'lucide-react';
import { UserProfile, ConnectedChessAccount, ConnectedGameRecord } from '../types';

interface IntegrationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onLoadFenToAnalyze?: (fen: string, title: string) => void;
  onSaveConnectedAccounts?: (accounts: { chessCom?: ConnectedChessAccount; lichess?: ConnectedChessAccount }) => Promise<void>;
}

export const IntegrationsModal: React.FC<IntegrationsModalProps> = ({
  isOpen,
  onClose,
  user,
  onLoadFenToAnalyze,
  onSaveConnectedAccounts,
}) => {
  const [activeTab, setActiveTab] = useState<'connect' | 'chesscom' | 'lichess'>('connect');

  // Account linking states
  const [chessComUsername, setChessComUsername] = useState(user.connectedAccounts?.chessCom?.username || '');
  const [lichessUsername, setLichessUsername] = useState(user.connectedAccounts?.lichess?.username || '');
  const [isLinkingChessCom, setIsLinkingChessCom] = useState(false);
  const [isLinkingLichess, setIsLinkingLichess] = useState(false);
  const [linkingError, setLinkingError] = useState('');
  const [linkingSuccess, setLinkingSuccess] = useState('');

  useEffect(() => {
    if (user?.connectedAccounts?.chessCom?.username !== undefined) {
      setChessComUsername(user.connectedAccounts.chessCom.username || '');
    }
    if (user?.connectedAccounts?.lichess?.username !== undefined) {
      setLichessUsername(user.connectedAccounts.lichess.username || '');
    }
  }, [user?.connectedAccounts?.chessCom?.username, user?.connectedAccounts?.lichess?.username]);

  // Search & Explorer states
  const [searchUsername, setSearchUsername] = useState('hikaru');
  const [playerData, setPlayerData] = useState<any>(null);
  const [recentGames, setRecentGames] = useState<ConnectedGameRecord[]>([]);
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [dailyPuzzle, setDailyPuzzle] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (activeTab === 'chesscom') {
        fetchChessComLeaderboard();
        searchChessComPlayer('hikaru');
      } else if (activeTab === 'lichess') {
        fetchLichessTop();
        fetchLichessDailyPuzzle();
      } else if (activeTab === 'connect') {
        loadUserConnectedGames();
      }
    }
  }, [isOpen, activeTab]);

  const loadUserConnectedGames = async () => {
    const ccUser = user.connectedAccounts?.chessCom?.username;
    const liUser = user.connectedAccounts?.lichess?.username;
    if (!ccUser && !liUser) return;

    setIsLoading(true);
    const games: ConnectedGameRecord[] = [];
    try {
      if (ccUser) {
        const res = await fetch(`/api/integrations/chesscom/player/${encodeURIComponent(ccUser)}/games`);
        if (res.ok) {
          const data = await res.json();
          if (data.games) games.push(...data.games);
        }
      }
      if (liUser) {
        const res = await fetch(`/api/integrations/lichess/player/${encodeURIComponent(liUser)}/games`);
        if (res.ok) {
          const data = await res.json();
          if (data.games) games.push(...data.games);
        }
      }
      setRecentGames(games);
    } catch {
      // Ignored
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectChessCom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chessComUsername.trim()) return;
    setIsLinkingChessCom(true);
    setLinkingError('');
    setLinkingSuccess('');

    try {
      const res = await fetch(`/api/integrations/chesscom/player/${encodeURIComponent(chessComUsername.trim().toLowerCase())}`);
      if (!res.ok) throw new Error('Chess.com player not found. Please check spelling.');
      const data = await res.json();

      const rating = data.stats?.chess_blitz?.last?.rating || data.stats?.chess_rapid?.last?.rating || 1500;
      const account: ConnectedChessAccount = {
        platform: 'chesscom',
        username: data.profile.username,
        rating,
        title: data.profile.title,
        avatar: data.profile.avatar,
        verified: true,
        profileUrl: data.profile.url || `https://www.chess.com/member/${data.profile.username}`,
        lastSynced: new Date().toISOString(),
      };

      if (onSaveConnectedAccounts) {
        await onSaveConnectedAccounts({ chessCom: account });
      }
      setLinkingSuccess(`Connected Chess.com account @${data.profile.username} successfully!`);
      loadUserConnectedGames();
    } catch (err: any) {
      setLinkingError(err.message || 'Failed to connect Chess.com account');
    } finally {
      setIsLinkingChessCom(false);
    }
  };

  const handleConnectLichess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lichessUsername.trim()) return;
    setIsLinkingLichess(true);
    setLinkingError('');
    setLinkingSuccess('');

    try {
      const res = await fetch(`/api/integrations/lichess/player/${encodeURIComponent(lichessUsername.trim().toLowerCase())}`);
      if (!res.ok) throw new Error('Lichess player not found. Please check spelling.');
      const data = await res.json();

      const rating = data.profile.perfs?.blitz?.rating || data.profile.perfs?.rapid?.rating || 1500;
      const account: ConnectedChessAccount = {
        platform: 'lichess',
        username: data.profile.username,
        rating,
        title: data.profile.title,
        verified: true,
        profileUrl: `https://lichess.org/@/${data.profile.username}`,
        lastSynced: new Date().toISOString(),
      };

      if (onSaveConnectedAccounts) {
        await onSaveConnectedAccounts({ lichess: account });
      }
      setLinkingSuccess(`Connected Lichess account @${data.profile.username} successfully!`);
      loadUserConnectedGames();
    } catch (err: any) {
      setLinkingError(err.message || 'Failed to connect Lichess account');
    } finally {
      setIsLinkingLichess(false);
    }
  };

  const fetchChessComLeaderboard = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/integrations/chesscom/leaderboards');
      if (res.ok) {
        const data = await res.json();
        setLeaderboardData(data.leaderboards?.live_blitz || data.leaderboards?.daily || []);
      }
    } catch {
      // Ignored
    } finally {
      setIsLoading(false);
    }
  };

  const searchChessComPlayer = async (uname: string) => {
    if (!uname.trim()) return;
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/integrations/chesscom/player/${encodeURIComponent(uname.trim().toLowerCase())}`);
      if (!res.ok) throw new Error('Player not found on Chess.com');
      const data = await res.json();
      setPlayerData(data);
    } catch (err: any) {
      setErrorMsg(err.message);
      setPlayerData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLichessTop = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/integrations/lichess/leaderboard?perf=blitz');
      if (res.ok) {
        const data = await res.json();
        setLeaderboardData(data.users || []);
      }
    } catch {
      // Ignored
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLichessDailyPuzzle = async () => {
    try {
      const res = await fetch('/api/integrations/lichess/puzzle');
      if (res.ok) {
        const data = await res.json();
        setDailyPuzzle(data);
      }
    } catch {
      // Ignored
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
                Chess.com & Lichess Connection
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold uppercase">
                  Live API
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Link personal accounts, browse global leaderboards & import games for GM analysis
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

        {/* Platform Navigation Tabs */}
        <div className="px-5 pt-4">
          <div className="flex gap-2 p-1 bg-slate-950 rounded-2xl border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setActiveTab('connect')}
              className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'connect'
                  ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-black shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Connect Accounts</span>
            </button>
            <button
              onClick={() => setActiveTab('chesscom')}
              className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'chesscom'
                  ? 'bg-emerald-600 text-slate-100 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>♟️ Chess.com API</span>
            </button>
            <button
              onClick={() => setActiveTab('lichess')}
              className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'lichess'
                  ? 'bg-blue-600 text-slate-100 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>♞ Lichess API</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs">
          {/* TAB 1: CONNECT ACCOUNTS */}
          {activeTab === 'connect' && (
            <div className="space-y-4">
              {linkingSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{linkingSuccess}</span>
                </div>
              )}
              {linkingError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{linkingError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Chess.com Connect Card */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">♟️</span>
                      <div>
                        <h4 className="font-bold text-slate-100">Chess.com Account</h4>
                        <p className="text-[10px] text-slate-400">Sync ratings & import games</p>
                      </div>
                    </div>
                    {user.connectedAccounts?.chessCom?.verified && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Linked
                      </span>
                    )}
                  </div>

                  {user.connectedAccounts?.chessCom?.verified ? (
                    <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/40 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        {user.connectedAccounts.chessCom.avatar ? (
                          <img
                            src={user.connectedAccounts.chessCom.avatar}
                            alt="avatar"
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full border border-emerald-500/40"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-emerald-900/60 flex items-center justify-center text-sm">
                            ♟️
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-100 flex items-center gap-1">
                            {user.connectedAccounts.chessCom.title && (
                              <span className="px-1 rounded bg-red-600 text-white font-extrabold text-[9px]">
                                {user.connectedAccounts.chessCom.title}
                              </span>
                            )}
                            <span>@{user.connectedAccounts.chessCom.username}</span>
                          </div>
                          <span className="text-emerald-400 font-mono font-semibold text-[11px]">
                            {user.connectedAccounts.chessCom.rating} Elo
                          </span>
                        </div>
                      </div>
                      <a
                        href={user.connectedAccounts.chessCom.profileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 transition-colors"
                        title="View Chess.com Profile"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ) : (
                    <form onSubmit={handleConnectChessCom} className="space-y-2">
                      <input
                        type="text"
                        value={chessComUsername ?? ''}
                        onChange={(e) => setChessComUsername(e.target.value)}
                        placeholder="Chess.com Username"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="submit"
                        disabled={isLinkingChessCom || !chessComUsername.trim()}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>{isLinkingChessCom ? 'Connecting...' : 'Link Chess.com'}</span>
                      </button>
                    </form>
                  )}
                </div>

                {/* Lichess Connect Card */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-blue-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">♞</span>
                      <div>
                        <h4 className="font-bold text-slate-100">Lichess Account</h4>
                        <p className="text-[10px] text-slate-400">Open-source chess profile</p>
                      </div>
                    </div>
                    {user.connectedAccounts?.lichess?.verified && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40 text-[10px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Linked
                      </span>
                    )}
                  </div>

                  {user.connectedAccounts?.lichess?.verified ? (
                    <div className="p-3 rounded-xl bg-blue-950/20 border border-blue-800/40 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-blue-900/60 flex items-center justify-center text-sm">
                          ♞
                        </div>
                        <div>
                          <div className="font-bold text-slate-100 flex items-center gap-1">
                            {user.connectedAccounts.lichess.title && (
                              <span className="px-1 rounded bg-red-600 text-white font-extrabold text-[9px]">
                                {user.connectedAccounts.lichess.title}
                              </span>
                            )}
                            <span>@{user.connectedAccounts.lichess.username}</span>
                          </div>
                          <span className="text-blue-400 font-mono font-semibold text-[11px]">
                            {user.connectedAccounts.lichess.rating} Elo
                          </span>
                        </div>
                      </div>
                      <a
                        href={user.connectedAccounts.lichess.profileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-blue-400 transition-colors"
                        title="View Lichess Profile"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ) : (
                    <form onSubmit={handleConnectLichess} className="space-y-2">
                      <input
                        type="text"
                        value={lichessUsername ?? ''}
                        onChange={(e) => setLichessUsername(e.target.value)}
                        placeholder="Lichess Username"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="submit"
                        disabled={isLinkingLichess || !lichessUsername.trim()}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>{isLinkingLichess ? 'Connecting...' : 'Link Lichess'}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Connected Recent Games */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-200 flex items-center gap-2">
                    <Swords className="w-4 h-4 text-amber-400" />
                    Recent Games from Connected Accounts
                  </h4>
                  <button
                    onClick={loadUserConnectedGames}
                    disabled={isLoading}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                    title="Refresh Games"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {recentGames.length === 0 ? (
                  <p className="text-slate-400 text-center py-4">
                    {user.connectedAccounts?.chessCom || user.connectedAccounts?.lichess
                      ? 'No recent games found yet. Click Refresh to query the archives.'
                      : 'Connect your Chess.com or Lichess account above to auto-import your latest matches for GM coaching.'}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {recentGames.map((game, idx) => (
                      <div
                        key={game.id || idx}
                        className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs">
                              {game.platform === 'chesscom' ? '♟️ Chess.com' : '♞ Lichess'}
                            </span>
                            <span className="text-[10px] text-slate-400 uppercase font-mono">
                              {game.timeControl}
                            </span>
                            <span
                              className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded border ${
                                game.userResult === 'win'
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                  : game.userResult === 'loss'
                                  ? 'bg-red-500/20 text-red-300 border-red-500/40'
                                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              }`}
                            >
                              {game.userResult}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
                            <span className="font-semibold text-slate-100">{game.white?.username}</span>
                            <span className="text-slate-500">vs</span>
                            <span className="font-semibold text-slate-100">{game.black?.username}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {game.fen && onLoadFenToAnalyze && (
                            <button
                              onClick={() => {
                                onLoadFenToAnalyze(game.fen!, `${game.platform === 'chesscom' ? 'Chess.com' : 'Lichess'} Game`);
                                onClose();
                              }}
                              className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer text-[11px]"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>Analyze with GM</span>
                            </button>
                          )}
                          {game.url && (
                            <a
                              href={game.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CHESS.COM EXPLORER */}
          {activeTab === 'chesscom' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                <label className="block font-semibold text-slate-300 mb-2">
                  Inspect Real Chess.com Player Profile
                </label>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    searchChessComPlayer(searchUsername);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={searchUsername ?? ''}
                    onChange={(e) => setSearchUsername(e.target.value)}
                    placeholder="Enter Chess.com username (e.g. magnuscarlsen, hikaru)"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-100 font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Search</span>
                  </button>
                </form>

                {errorMsg && <p className="text-red-400 mt-2">{errorMsg}</p>}

                {playerData && (
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {playerData.profile?.avatar ? (
                        <img
                          src={playerData.profile.avatar}
                          alt="avatar"
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full border border-slate-700"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-lg">
                          ♟️
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-slate-100 flex items-center gap-1.5">
                          {playerData.profile?.title && (
                            <span className="px-1.5 py-0.2 rounded bg-red-600 text-white font-extrabold text-[10px]">
                              {playerData.profile.title}
                            </span>
                          )}
                          <span>{playerData.profile?.username}</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">{playerData.profile?.name || 'Verified Player'}</p>
                      </div>
                    </div>

                    <div className="flex gap-3 text-right">
                      {playerData.stats?.chess_blitz && (
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase">Blitz</span>
                          <div className="font-mono font-bold text-amber-400">
                            {playerData.stats.chess_blitz.last?.rating}
                          </div>
                        </div>
                      )}
                      {playerData.stats?.chess_rapid && (
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase">Rapid</span>
                          <div className="font-mono font-bold text-emerald-400">
                            {playerData.stats.chess_rapid.last?.rating}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Official Chess.com Blitz Leaderboard */}
              <div>
                <h4 className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-emerald-400" />
                  Official Chess.com Top Blitz Leaderboard
                </h4>

                {isLoading && leaderboardData.length === 0 ? (
                  <p className="text-slate-500 text-center py-4">Fetching live leaderboard from Chess.com API...</p>
                ) : (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {leaderboardData.slice(0, 8).map((entry, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 text-center font-bold text-amber-400">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-slate-200">
                            {entry.username || entry.name}
                          </span>
                        </div>
                        <div className="font-mono font-bold text-amber-400">
                          {entry.score || entry.rating || 2800} Elo
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: LICHESS EXPLORER */}
          {activeTab === 'lichess' && (
            <div className="space-y-4">
              {/* Daily Puzzle Card */}
              {dailyPuzzle && dailyPuzzle.puzzle && (
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-blue-500/40">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-blue-400 flex items-center gap-1.5">
                      <Puzzle className="w-4 h-4 text-blue-400" />
                      Lichess Daily Puzzle
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Rating: {dailyPuzzle.puzzle.rating || '1850'}
                    </span>
                  </div>
                  <p className="text-slate-300 mb-3 leading-relaxed">
                    Themes: {dailyPuzzle.puzzle.themes?.slice(0, 3).join(', ') || 'Tactics'}
                  </p>
                  {dailyPuzzle.game?.fen && onLoadFenToAnalyze && (
                    <button
                      onClick={() => {
                        onLoadFenToAnalyze(dailyPuzzle.game.fen, 'Lichess Daily Puzzle');
                        onClose();
                      }}
                      className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-500 text-slate-100 font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Load Puzzle onto Board for AI Analysis</span>
                    </button>
                  )}
                </div>
              )}

              {/* Lichess Top 10 Leaderboard */}
              <div>
                <h4 className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-blue-400" />
                  Official Lichess Top 10 Grandmasters (Blitz)
                </h4>

                {isLoading && leaderboardData.length === 0 ? (
                  <p className="text-slate-500 text-center py-4">Fetching from Lichess Open API...</p>
                ) : (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {leaderboardData.slice(0, 10).map((user, idx) => (
                      <div
                        key={user.id || idx}
                        className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 text-center font-bold text-amber-400">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-slate-200 flex items-center gap-1">
                            {user.title && (
                              <span className="text-[9px] px-1 rounded bg-red-600 text-white font-extrabold">
                                {user.title}
                              </span>
                            )}
                            {user.username}
                          </span>
                        </div>
                        <div className="font-mono font-bold text-blue-400">
                          {user.rating || user.perfs?.blitz?.rating}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
