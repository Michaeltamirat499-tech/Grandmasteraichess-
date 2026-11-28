import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Chess, Square, PieceSymbol, Move } from 'chess.js';
import confetti from 'canvas-confetti';
import {
  Brain,
  Users,
  Trophy,
  Globe,
  RotateCcw,
  Volume2,
  VolumeX,
  Smartphone,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Swords,
  Layers,
  Award,
  Crown,
  Share2,
  Clock,
  Settings,
  HelpCircle,
  Flag,
  Handshake,
  Scale,
  ShieldCheck,
  Link2,
  BookOpen,
  Edit3,
  Upload,
  Hand,
  CheckCircle2,
  FileText,
  Target,
  History,
  Flame,
  Zap,
  Download,
} from 'lucide-react';

import {
  DeepAnalysisResult,
  LobbyGame,
  UserStats,
  GameMode,
  BotProfile,
  MoveRecommendation,
  GMCoach,
  ConnectedChessAccount,
  SavedMatch,
} from './types';
import { BOT_PROFILES, findBestMoveOffline, evaluateBoardScore } from './utils/engine';
import { getOrCreateUserProfile, saveUserProfile, calculateNewRating } from './utils/storage';
import { GM_COACHES } from './data/coaches';
import { soundEffects } from './utils/sound';
import { PieceTheme, getPieceImgSrc, getPieceFallbackSrc } from './utils/chessPieces';

import { ChessBoard } from './components/ChessBoard';
import { AnalysisPanel } from './components/AnalysisPanel';
import { ChatPanel } from './components/ChatPanel';
import { LobbyModal } from './components/LobbyModal';
import { LeaderboardAndStats } from './components/LeaderboardAndStats';
import { IntegrationsModal } from './components/IntegrationsModal';
import { FairPlayModal } from './components/FairPlayModal';
import { GameActionModal } from './components/GameActionModal';
import { TimeControlModal, TIME_CONTROLS, TimeControlOption } from './components/TimeControlModal';
import { OpeningsModal, ChessOpening } from './components/OpeningsModal';
import { BoardEditorModal } from './components/BoardEditorModal';
import { ImportGameModal } from './components/ImportGameModal';
import { PgnModal } from './components/PgnModal';
import { FirewallModal } from './components/FirewallModal';
import { ChessClockApp } from './components/ChessClockApp';
import { OpeningExplorerHUD } from './components/OpeningExplorerHUD';
import { TacticalTrainerModal } from './components/TacticalTrainerModal';
import { GameReviewModal } from './components/GameReviewModal';
import { MatchHistoryModal } from './components/MatchHistoryModal';
import { ExportAppModal } from './components/ExportAppModal';

export default function App() {
  // Game State
  const [game, setGame] = useState(() => new Chess());
  const [gameMode, setGameMode] = useState<GameMode>('offline_bot');
  const [selectedBot, setSelectedBot] = useState<BotProfile>(BOT_PROFILES[0]); // Default to GM Magnus Carlsen
  const [selectedCoach, setSelectedCoach] = useState<GMCoach>(GM_COACHES[0]); // GM Magnus Carlsen
  const [boardOrientation, setBoardOrientation] = useState<'w' | 'b'>('w');
  const [soundMuted, setSoundMuted] = useState(false);
  const [boardTheme, setBoardTheme] = useState<'wood' | 'emerald' | 'slate'>('wood');
  const [pieceTheme, setPieceTheme] = useState<PieceTheme>('neo');
  const [orientationMode, setOrientationMode] = useState<'auto' | 'portrait' | 'landscape'>('auto');

  // Calculate captured pieces & material difference (Chess.com style)
  const { whiteCaptured, blackCaptured, materialAdvantage } = useMemo(() => {
    const board = game.board();
    const pieceCounts: Record<'w' | 'b', Record<string, number>> = {
      w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
      b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    };

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type !== 'k') {
          pieceCounts[piece.color][piece.type]++;
        }
      }
    }

    const initialCounts: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    const pieceOrder = ['p', 'n', 'b', 'r', 'q'];
    const pieceValues: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };

    // White captured pieces (black pieces taken)
    const wCap: { type: string; key: string }[] = [];
    pieceOrder.forEach((t) => {
      const diff = Math.max(0, initialCounts[t] - pieceCounts.b[t]);
      for (let i = 0; i < diff; i++) {
        wCap.push({ type: t, key: `b${t}` });
      }
    });

    // Black captured pieces (white pieces taken)
    const bCap: { type: string; key: string }[] = [];
    pieceOrder.forEach((t) => {
      const diff = Math.max(0, initialCounts[t] - pieceCounts.w[t]);
      for (let i = 0; i < diff; i++) {
        bCap.push({ type: t, key: `w${t}` });
      }
    });

    // Material scores
    let whiteScore = 0;
    let blackScore = 0;
    Object.entries(pieceCounts.w).forEach(([t, count]) => {
      whiteScore += count * (pieceValues[t] || 0);
    });
    Object.entries(pieceCounts.b).forEach(([t, count]) => {
      blackScore += count * (pieceValues[t] || 0);
    });

    const diff = whiteScore - blackScore;
    return {
      whiteCaptured: wCap,
      blackCaptured: bCap,
      materialAdvantage: {
        color: diff > 0 ? 'w' : diff < 0 ? 'b' : null,
        score: Math.abs(diff),
      },
    };
  }, [game]);

  // Time Controls & Clocks (Screenshot 2 style)
  const [selectedTimeControl, setSelectedTimeControl] = useState<TimeControlOption>(
    () => TIME_CONTROLS.find((t) => t.id === '15_10') || TIME_CONTROLS[8]
  );
  const [isRated, setIsRated] = useState(true);
  const [isTimeControlModalOpen, setIsTimeControlModalOpen] = useState(false);
  const [isChessClockOpen, setIsChessClockOpen] = useState(false);
  const [isOpeningsModalOpen, setIsOpeningsModalOpen] = useState(false);
  const [isBoardEditorModalOpen, setIsBoardEditorModalOpen] = useState(false);
  const [isImportGameModalOpen, setIsImportGameModalOpen] = useState(false);
  const [isPgnModalOpen, setIsPgnModalOpen] = useState(false);
  const [isAdjustMode, setIsAdjustMode] = useState(false);
  const [adjustNotice, setAdjustNotice] = useState<string | null>(null);

  // Moves & Highlights
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [bestMoveHighlight, setBestMoveHighlight] = useState<{ from: string; to: string } | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Analysis State
  const [analysisResult, setAnalysisResult] = useState<DeepAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [autoAnalyze, setAutoAnalyze] = useState(true);

  // User & Stats
  const [currentUser, setCurrentUser] = useState<UserStats>(() => getOrCreateUserProfile());
  const [gameOverDialog, setGameOverDialog] = useState<{
    isOpen: boolean;
    title: string;
    subtitle: string;
    result: 'win' | 'loss' | 'draw';
    ratingChange: number;
  } | null>(null);

  // Multiplayer & Active Clocks State
  const [activeLobby, setActiveLobby] = useState<LobbyGame | null>(null);
  const [whiteTime, setWhiteTime] = useState<number>(900); // 15 min default
  const [blackTime, setBlackTime] = useState<number>(900); // 15 min default

  // Modals
  const [isFirewallOpen, setIsFirewallOpen] = useState(false);
  const [isLobbyModalOpen, setIsLobbyModalOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isIntegrationsOpen, setIsIntegrationsOpen] = useState(false);
  const [isFairPlayModalOpen, setIsFairPlayModalOpen] = useState(false);
  const [isTacticalTrainerOpen, setIsTacticalTrainerOpen] = useState(false);
  const [tacticalModalMode, setTacticalModalMode] = useState<'trainer' | 'rush' | 'primer'>('trainer');

  const openTacticalModal = (mode: 'trainer' | 'rush' | 'primer' = 'trainer') => {
    setTacticalModalMode(mode);
    setIsTacticalTrainerOpen(true);
  };

  const [isGameReviewOpen, setIsGameReviewOpen] = useState(false);
  const [isMatchHistoryOpen, setIsMatchHistoryOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [selectedReviewMatch, setSelectedReviewMatch] = useState<SavedMatch | null>(null);
  const [savedMatches, setSavedMatches] = useState<SavedMatch[]>(() => {
    try {
      const stored = localStorage.getItem('gm_chess_saved_matches_v2');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [gameActionModal, setGameActionModal] = useState<{ isOpen: boolean; type: 'resign' | 'draw' | null }>({
    isOpen: false,
    type: null,
  });

  // Mobile Bottom Navigation Tabs (in Portrait mode)
  const [mobileTab, setMobileTab] = useState<'board' | 'analysis' | 'chat' | 'moves'>('board');

  // Check URL params for private room invite code on load
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const roomCode = params.get('room');
      if (roomCode) {
        joinRoomFromUrl(roomCode);
      }
    }
  }, []);

  const joinRoomFromUrl = async (code: string) => {
    try {
      const res = await fetch('/api/lobby/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.toUpperCase(),
          userId: currentUser.id,
          username: currentUser.username,
          rating: currentUser.rating,
        }),
      });
      if (res.ok) {
        const lobby: LobbyGame = await res.json();
        setActiveLobby(lobby);
        setGameMode('online_lobby');
        const newGame = new Chess(lobby.fen);
        setGame(newGame);
        setMoveHistory(lobby.history);
        setBoardOrientation(lobby.whitePlayer?.id === currentUser.id ? 'w' : 'b');
      }
    } catch {
      // Ignored
    }
  };

  const analysisAbortRef = useRef<AbortController | null>(null);

  // Sound Engine synchronization
  useEffect(() => {
    soundEffects.enabled = !soundMuted;
  }, [soundMuted]);

  // Request deep learning analysis from Gemini API with cancellation, GM coach persona, and resilience
  const runDeepAnalysis = useCallback(async (currentFen: string, moves: string[], activeTurn: 'w' | 'b', customCoachId?: string) => {
    if (analysisAbortRef.current) {
      analysisAbortRef.current.abort();
    }
    const controller = new AbortController();
    analysisAbortRef.current = controller;

    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/chess/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          fen: currentFen,
          moves,
          turn: activeTurn,
          lastMove,
          userRating: currentUser.rating,
          coachId: customCoachId || selectedCoach.id,
        }),
      });
      if (res.ok) {
        const data: DeepAnalysisResult = await res.json();
        setAnalysisResult(data);

        // Highlight recommended best move on the board if available
        if (data.bestMoves?.[0]?.uci) {
          const uci = data.bestMoves[0].uci;
          setBestMoveHighlight({ from: uci.substring(0, 2), to: uci.substring(2, 4) });
        }
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.warn('AI analysis call failed, falling back to local evaluation:', err);
      }
    } finally {
      if (analysisAbortRef.current === controller) {
        setIsAnalyzing(false);
      }
    }
  }, [currentUser.rating, lastMove, selectedCoach.id]);

  // Trigger analysis when turn changes or auto-analyze enabled (debounced to avoid rate limit spikes)
  useEffect(() => {
    if (autoAnalyze) {
      const timer = setTimeout(() => {
        runDeepAnalysis(game.fen(), moveHistory, game.turn());
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [moveHistory.length, autoAnalyze, runDeepAnalysis, game]);

  // Multiplayer Polling interval for live multiplayer updates
  useEffect(() => {
    if (gameMode !== 'online_lobby' || !activeLobby) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/lobby/${activeLobby.id}`);
        if (res.ok) {
          const updated: LobbyGame = await res.json();
          setActiveLobby(updated);

          if (updated.fen !== game.fen()) {
            const synced = new Chess(updated.fen);
            setGame(synced);
            setMoveHistory(updated.history);
            if (updated.lastMove) setLastMove(updated.lastMove);
            soundEffects.playMove();
          }

          if (updated.status !== 'in_progress' && updated.status !== 'waiting') {
            handleGameOver(
              updated.winner === 'draw'
                ? 'draw'
                : (updated.winner === 'w' && activeLobby.whitePlayer?.id === currentUser.id) ||
                  (updated.winner === 'b' && activeLobby.blackPlayer?.id === currentUser.id)
                ? 'win'
                : 'loss',
              updated.reason || 'Match Concluded'
            );
          }
        }
      } catch {
        // Poll failed
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [gameMode, activeLobby, game, currentUser.id]);

  // Active Chess Clock countdown effect
  useEffect(() => {
    if (gameMode === 'analysis' || (gameOverDialog && gameOverDialog.isOpen)) {
      return;
    }
    // Clocks start ticking once the first move is made
    if (moveHistory.length === 0) return;

    const timer = setInterval(() => {
      const turn = game.turn();
      if (turn === 'w') {
        setWhiteTime((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            const blackCanMate = !game.isInsufficientMaterial();
            handleGameOver(
              boardOrientation === 'w' ? 'loss' : 'win',
              blackCanMate ? 'White timed out! Black wins on time.' : 'Draw by Timeout vs Insufficient Material.'
            );
            return 0;
          }
          if (prev <= 10) {
            soundEffects.playLowTimeWarning();
          }
          return prev - 1;
        });
      } else {
        setBlackTime((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            const whiteCanMate = !game.isInsufficientMaterial();
            handleGameOver(
              boardOrientation === 'b' ? 'loss' : 'win',
              whiteCanMate ? 'Black timed out! White wins on time.' : 'Draw by Timeout vs Insufficient Material.'
            );
            return 0;
          }
          if (prev <= 10) {
            soundEffects.playLowTimeWarning();
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [game, moveHistory.length, gameMode, gameOverDialog, boardOrientation]);

  // Format time (MM:SS, HH:MM:SS, or D:H for daily) for active clocks
  const formatTime = (seconds: number) => {
    if (seconds <= 0) return '0:00';
    if (seconds >= 86400) {
      const days = Math.floor(seconds / 86400);
      const hours = Math.floor((seconds % 86400) / 3600);
      return `${days}d ${hours}h`;
    }
    if (seconds >= 3600) {
      const hours = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return `${hours}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Handle Game Over & Rating Updates
  const handleGameOver = useCallback((result: 'win' | 'loss' | 'draw', subtitle: string) => {
    const opponentRating = gameMode === 'offline_bot' ? selectedBot.rating : 1250;
    const { newRating, change } = calculateNewRating(currentUser.rating, opponentRating, result);

    const updatedUser: UserStats = {
      ...currentUser,
      rating: newRating,
      peakRating: Math.max(currentUser.peakRating, newRating),
      gamesPlayed: currentUser.gamesPlayed + 1,
      wins: result === 'win' ? currentUser.wins + 1 : currentUser.wins,
      losses: result === 'loss' ? currentUser.losses + 1 : currentUser.losses,
      draws: result === 'draw' ? currentUser.draws + 1 : currentUser.draws,
      winStreak: result === 'win' ? currentUser.winStreak + 1 : 0,
      bestWinStreak: result === 'win' ? Math.max(currentUser.bestWinStreak, currentUser.winStreak + 1) : currentUser.bestWinStreak,
      seasonPoints: currentUser.seasonPoints + (result === 'win' ? 25 : result === 'draw' ? 10 : 0),
      ratingHistory: [
        ...currentUser.ratingHistory,
        {
          date: new Date().toISOString().split('T')[0],
          rating: newRating,
          opponent: gameMode === 'offline_bot' ? selectedBot.name : 'Online Opponent',
          result,
        },
      ],
    };

    saveUserProfile(updatedUser);
    setCurrentUser(updatedUser);

    // Sync result to server
    fetch(`/api/user/${currentUser.id}/game-result`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opponentName: gameMode === 'offline_bot' ? selectedBot.name : 'Opponent',
        opponentRating,
        result,
        accuracy: 84,
      }),
    }).catch(() => {});

    if (result === 'win') {
      soundEffects.playVictory();
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } else if (result === 'loss') {
      soundEffects.playDefeat();
    } else {
      soundEffects.playDraw();
    }

    // Save match to historical match replays
    const newSavedMatch: SavedMatch = {
      id: `match_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      date: new Date().toLocaleDateString(),
      timestamp: Date.now(),
      white: {
        name: boardOrientation === 'w' ? currentUser.username : (gameMode === 'offline_bot' ? selectedBot.name : 'Opponent'),
        rating: boardOrientation === 'w' ? currentUser.rating : opponentRating,
      },
      black: {
        name: boardOrientation === 'b' ? currentUser.username : (gameMode === 'offline_bot' ? selectedBot.name : 'Opponent'),
        rating: boardOrientation === 'b' ? currentUser.rating : opponentRating,
      },
      result: result === 'win' ? (boardOrientation === 'w' ? '1-0' : '0-1') : result === 'loss' ? (boardOrientation === 'w' ? '0-1' : '1-0') : '1/2-1/2',
      winner: result === 'win' ? (boardOrientation === 'w' ? 'w' : 'b') : result === 'loss' ? (boardOrientation === 'w' ? 'b' : 'w') : 'draw',
      reason: subtitle,
      moves: [...moveHistory],
      pgn: game.pgn() || moveHistory.join(' '),
      finalFen: game.fen(),
      timeControl: selectedTimeControl.label || selectedTimeControl.name,
      whiteAccuracy: result === 'win' && boardOrientation === 'w' ? 91 : 82,
      blackAccuracy: result === 'win' && boardOrientation === 'b' ? 91 : 80,
    };

    setSavedMatches((prev) => {
      const updated = [newSavedMatch, ...prev];
      try {
        localStorage.setItem('gm_chess_saved_matches_v2', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    fetch('/api/chess/matches/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSavedMatch),
    }).catch(() => {});

    setGameOverDialog({
      isOpen: true,
      title: result === 'win' ? 'Victory!' : result === 'loss' ? 'Defeat' : 'Draw',
      subtitle,
      result,
      ratingChange: change,
    });
  }, [currentUser, gameMode, selectedBot, boardOrientation, moveHistory, game, selectedTimeControl]);

  // Handle Player Move with Real Chess Rules & Clock Increment
  const handlePlayerMove = (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
    try {
      const piece = game.get(from);
      const isCapture = !!game.get(to);

      const move = game.move({
        from,
        to,
        promotion: promotion || 'q',
      });

      if (!move) {
        soundEffects.playIllegal();
        return false;
      }

      // Add clock increment to the moving player
      if (move.color === 'w') {
        setWhiteTime((t) => t + selectedTimeControl.incrementSeconds);
      } else {
        setBlackTime((t) => t + selectedTimeControl.incrementSeconds);
      }

      // Play appropriate sound
      if (game.inCheck()) {
        soundEffects.playCheck();
      } else if (move.flags.includes('k') || move.flags.includes('q')) {
        soundEffects.playCastle();
      } else if (move.flags.includes('p') || move.promotion) {
        soundEffects.playPromote();
      } else if (isCapture) {
        soundEffects.playCapture();
      } else {
        soundEffects.playMove();
      }

      const updatedFen = game.fen();
      const updatedHistory = [...moveHistory, move.san];
      setGame(new Chess(updatedFen));
      setLastMove({ from, to });
      setBestMoveHighlight(null);
      setMoveHistory(updatedHistory);

      // If in multiplayer lobby, send move to server
      if (gameMode === 'online_lobby' && activeLobby) {
        let status = 'in_progress';
        let winner: 'w' | 'b' | 'draw' | undefined;
        let reason: string | undefined;

        if (game.isCheckmate()) {
          status = 'checkmate';
          winner = move.color;
          reason = `Checkmate! ${move.color === 'w' ? 'White' : 'Black'} wins.`;
        } else if (game.isStalemate()) {
          status = 'stalemate';
          winner = 'draw';
          reason = 'Game drawn by stalemate.';
        } else if (game.isThreefoldRepetition()) {
          status = 'draw';
          winner = 'draw';
          reason = 'Game drawn by threefold repetition.';
        } else if (game.isInsufficientMaterial()) {
          status = 'draw';
          winner = 'draw';
          reason = 'Game drawn by insufficient material.';
        } else if (game.isDraw()) {
          status = 'draw';
          winner = 'draw';
          reason = 'Game drawn by 50-move rule.';
        }

        fetch(`/api/lobby/${activeLobby.id}/move`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fen: updatedFen,
            moveSan: move.san,
            from,
            to,
            turn: game.turn(),
            status,
            winner,
            reason,
          }),
        }).catch(() => {});
      }

      // Enforce real chess rules: Game Over & Drawing Conditions
      if (game.isCheckmate()) {
        handleGameOver('win', 'Checkmate delivered!');
        return true;
      }
      if (game.isStalemate()) {
        handleGameOver('draw', 'Draw by Stalemate: No legal moves available and King is not in check.');
        return true;
      }
      if (game.isThreefoldRepetition()) {
        handleGameOver('draw', 'Draw by Threefold Repetition: The exact same position occurred 3 times.');
        return true;
      }
      if (game.isInsufficientMaterial()) {
        handleGameOver('draw', 'Draw by Insufficient Material: Neither side has mating material.');
        return true;
      }
      if (game.isDraw()) {
        handleGameOver('draw', 'Draw by Fifty-Move Rule: 50 consecutive moves without a capture or pawn advance.');
        return true;
      }

      // Bot turn response in offline mode
      if (gameMode === 'offline_bot' && game.turn() !== boardOrientation) {
        triggerBotMove();
      }

      return true;
    } catch {
      soundEffects.playIllegal();
      return false;
    }
  };

  // Bot move logic (Offline advanced AI)
  const triggerBotMove = () => {
    setIsAiThinking(true);
    // Slight delay so user sees piece move smoothly
    setTimeout(() => {
      try {
        const { move } = findBestMoveOffline(game, selectedBot);
        if (move) {
          const isCapture = !!game.get(move.to as Square);
          const executed = game.move(move);

          // Add increment to bot's clock
          if (executed && executed.color === 'w') {
            setWhiteTime((t) => t + selectedTimeControl.incrementSeconds);
          } else if (executed && executed.color === 'b') {
            setBlackTime((t) => t + selectedTimeControl.incrementSeconds);
          }

          if (game.inCheck()) {
            soundEffects.playCheck();
          } else if (move.flags.includes('k') || move.flags.includes('q')) {
            soundEffects.playCastle();
          } else if (isCapture) {
            soundEffects.playCapture();
          } else {
            soundEffects.playMove();
          }

          const botFen = game.fen();
          setGame(new Chess(botFen));
          setLastMove({ from: move.from, to: move.to });
          setMoveHistory((prev) => [...prev, move.san]);

          if (game.isCheckmate()) {
            handleGameOver('loss', `Checkmated by ${selectedBot.name}`);
          } else if (game.isStalemate()) {
            handleGameOver('draw', 'Draw by Stalemate: Bot has no legal moves and King is not in check.');
          } else if (game.isThreefoldRepetition()) {
            handleGameOver('draw', 'Draw by Threefold Repetition: Position repeated 3 times.');
          } else if (game.isInsufficientMaterial()) {
            handleGameOver('draw', 'Draw by Insufficient Material.');
          } else if (game.isDraw()) {
            handleGameOver('draw', 'Draw by Fifty-Move Rule.');
          }
        }
      } catch (err) {
        console.error('Bot move failed:', err);
      } finally {
        setIsAiThinking(false);
      }
    }, 450);
  };

  const handleResetGame = () => {
    const newGame = new Chess();
    setGame(newGame);
    setLastMove(null);
    setBestMoveHighlight(null);
    setMoveHistory([]);
    setGameOverDialog(null);
    setWhiteTime(selectedTimeControl.totalSeconds);
    setBlackTime(selectedTimeControl.totalSeconds);
    if (boardOrientation === 'b' && gameMode === 'offline_bot') {
      setTimeout(() => triggerBotMove(), 300);
    }
  };

  // Tool Handlers: Time Controls, Openings, Board Editor, Import Game
  const handleSelectTimeControl = (tc: TimeControlOption, rated: boolean) => {
    setSelectedTimeControl(tc);
    setIsRated(rated);
    setWhiteTime(tc.totalSeconds);
    setBlackTime(tc.totalSeconds);
    handleResetGame();
  };

  const handleSelectOpening = (opening: ChessOpening) => {
    try {
      const loaded = new Chess(opening.fen);
      setGame(loaded);
      setMoveHistory(opening.moves);
      setLastMove(null);
      setBestMoveHighlight(null);
      setGameOverDialog(null);
      setGameMode('analysis');
      runDeepAnalysis(opening.fen, opening.moves, loaded.turn());
    } catch (err) {
      console.error('Failed to load opening:', err);
    }
  };

  const handleApplyBoardEditorPosition = (fen: string, mode: 'play' | 'analyze') => {
    try {
      const loaded = new Chess(fen);
      setGame(loaded);
      setMoveHistory([]);
      setLastMove(null);
      setBestMoveHighlight(null);
      setGameOverDialog(null);
      setBoardOrientation(loaded.turn());
      setWhiteTime(selectedTimeControl.totalSeconds);
      setBlackTime(selectedTimeControl.totalSeconds);
      setGameMode(mode === 'play' ? 'offline_bot' : 'analysis');
      runDeepAnalysis(fen, [], loaded.turn());
    } catch (err) {
      console.error('Failed to apply board editor FEN:', err);
    }
  };

  const handleImportPgn = (pgn: string) => {
    try {
      const loaded = new Chess();
      loaded.loadPgn(pgn);
      setGame(loaded);
      setMoveHistory(loaded.history());
      setLastMove(null);
      setBestMoveHighlight(null);
      setGameOverDialog(null);
      setGameMode('analysis');
      runDeepAnalysis(loaded.fen(), loaded.history(), loaded.turn());
    } catch (err) {
      console.error('Failed to import PGN:', err);
    }
  };

  const handleImportFen = (fen: string) => {
    try {
      const loaded = new Chess(fen);
      setGame(loaded);
      setMoveHistory([]);
      setLastMove(null);
      setBestMoveHighlight(null);
      setGameOverDialog(null);
      setGameMode('analysis');
      runDeepAnalysis(fen, [], loaded.turn());
    } catch (err) {
      console.error('Failed to import FEN:', err);
    }
  };

  const handleAdjustPiece = (square: Square) => {
    setAdjustNotice(`J'adoube: Adjusted piece on ${square.toUpperCase()}`);
    setTimeout(() => setAdjustNotice(null), 3000);
  };

  const handleSelectRecommendation = (rec: MoveRecommendation) => {
    if (rec.uci && rec.uci.length >= 4) {
      setBestMoveHighlight({ from: rec.uci.substring(0, 2), to: rec.uci.substring(2, 4) });
    }
  };

  const handleSendChatMessage = async (text: string) => {
    if (gameMode === 'online_lobby' && activeLobby) {
      try {
        const res = await fetch(`/api/lobby/${activeLobby.id}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            senderId: currentUser.id,
            senderName: currentUser.username,
            text,
          }),
        });
        if (res.ok) {
          const newMsg = await res.json();
          setActiveLobby((prev) => prev ? { ...prev, messages: [...prev.messages, newMsg] } : null);
        }
      } catch {
        // Ignored
      }
    } else {
      // Local chat with AI bot!
      const userMsg = {
        id: `msg_${Date.now()}`,
        senderId: currentUser.id,
        senderName: currentUser.username,
        text,
        timestamp: Date.now(),
      };
      // Auto bot banter
      const botReplies = [
        `Interesting move! I'm analyzing ${selectedBot.name}'s response.`,
        "Good game! Let's see how this variation develops.",
        "Your pawn structure looks sharp!",
        "Checkmate is always possible if you don't watch your king!",
      ];
      const botMsg = {
        id: `msg_bot_${Date.now()}`,
        senderId: 'bot',
        senderName: selectedBot.name,
        text: botReplies[Math.floor(Math.random() * botReplies.length)],
        timestamp: Date.now() + 600,
      };
      // Store in dummy lobby or local state
      setActiveLobby((prev) => ({
        id: 'local',
        code: 'BOT',
        whitePlayer: { id: currentUser.id, name: currentUser.username, rating: currentUser.rating, connected: true, timeLeftMs: 300000 },
        blackPlayer: { id: 'bot', name: selectedBot.name, rating: selectedBot.rating, connected: true, timeLeftMs: 300000 },
        timeControl: '5m',
        fen: game.fen(),
        history: moveHistory,
        turn: game.turn(),
        status: 'in_progress',
        createdAt: Date.now(),
        lastMoveTimestamp: Date.now(),
        messages: [...(prev?.messages || []), userMsg, botMsg],
      }));
    }
  };

  const [drawDeclinedNotice, setDrawDeclinedNotice] = useState<string | null>(null);

  const handleAcceptFairPlay = async (signature: string) => {
    try {
      const res = await fetch(`/api/user/${currentUser.id}/fair-play`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signature }),
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.profile);
        saveUserProfile(data.profile);
      }
    } catch {
      const updated = {
        ...currentUser,
        fairPlay: {
          accepted: true,
          acceptedAt: new Date().toISOString(),
          pledgeSignature: signature,
          version: '1.0',
        },
      };
      setCurrentUser(updated);
      saveUserProfile(updated);
    }
  };

  const handleSaveConnectedAccounts = async (accounts: { chessCom?: ConnectedChessAccount; lichess?: ConnectedChessAccount }) => {
    try {
      const res = await fetch(`/api/user/${currentUser.id}/connected-accounts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(accounts),
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.profile);
        saveUserProfile(data.profile);
      }
    } catch {
      const updated = {
        ...currentUser,
        connectedAccounts: {
          ...currentUser.connectedAccounts,
          ...accounts,
        },
      };
      setCurrentUser(updated);
      saveUserProfile(updated);
    }
  };

  const handleConfirmResign = async () => {
    if (gameMode === 'online_lobby' && activeLobby) {
      await fetch(`/api/lobby/${activeLobby.id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resign', userId: currentUser.id }),
      }).catch(() => {});
    }
    soundEffects.playCheck();
    handleGameOver('loss', `Resigned. ${selectedCoach.name}: "Even in defeat, great lessons are born."`);
  };

  const handleConfirmDrawOffer = async () => {
    if (gameMode === 'online_lobby' && activeLobby) {
      await fetch(`/api/lobby/${activeLobby.id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'draw', userId: currentUser.id }),
      }).catch(() => {});
      handleGameOver('draw', 'Draw agreed by mutual consensus.');
      return;
    }

    // Offline Practice Mode vs GM
    const evalScore = analysisResult?.evaluationScore ?? 0;
    const moveCount = moveHistory.length;

    if (moveCount < 8) {
      setDrawDeclinedNotice(`${selectedBot.name}: "It is too early in the opening to settle for a draw! Let's play out the position."`);
      setTimeout(() => setDrawDeclinedNotice(null), 5000);
      return;
    }

    const botColor = boardOrientation === 'w' ? 'b' : 'w';
    const botWinning = (botColor === 'b' && evalScore < -1.5) || (botColor === 'w' && evalScore > 1.5);

    if (botWinning) {
      setDrawDeclinedNotice(`${selectedBot.name}: "My position is too advantageous to agree to a draw. I must play for the win!"`);
      setTimeout(() => setDrawDeclinedNotice(null), 5000);
    } else {
      soundEffects.playMove();
      handleGameOver('draw', `${selectedBot.name}: "A hard-fought game! I accept your draw offer (½ - ½)."`);
    }
  };

  const handleResign = () => {
    setGameActionModal({ isOpen: true, type: 'resign' });
  };

  const handleOfferDraw = () => {
    setGameActionModal({ isOpen: true, type: 'draw' });
  };

  // Determine effective orientation layout
  const isLandscapeView = orientationMode === 'landscape' || (orientationMode === 'auto' && typeof window !== 'undefined' && window.innerWidth >= 1024);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500/30">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur-md sticky top-0 z-40 px-3 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-extrabold text-xl">
              ♚
            </div>
            <div>
              <h1 className="font-display font-extrabold text-sm sm:text-base tracking-wide text-slate-100 flex items-center gap-2">
                Grandmaster AI Chess
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Neural v4.2
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden xs:block">
                Deep Learning Engine • Crossplay • Lichess & Chess.com APIs
              </p>
            </div>
          </div>

          {/* Action Bar (Lobby, Leaderboards, Integrations, Sound, Profile) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Private Matchmaking Lobby Button */}
            <button
              id="btn-open-lobby"
              onClick={() => setIsLobbyModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Play Friend</span>
            </button>

            {/* Fair Play Pledge Agreement */}
            <button
              id="btn-open-fair-play"
              onClick={() => setIsFairPlayModalOpen(true)}
              className={`p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                currentUser.fairPlay?.accepted
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/40'
                  : 'bg-amber-950/50 border-amber-500/50 text-amber-300 hover:bg-amber-900/50 animate-pulse'
              }`}
              title="Fair Play Agreement"
            >
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">Fair Play</span>
              {currentUser.fairPlay?.accepted && (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </button>

            {/* Global Leaderboard & Seasonal League */}
            <button
              id="btn-open-leaderboard"
              onClick={() => setIsLeaderboardOpen(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
              title="Global Rankings"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Leaderboard</span>
            </button>

            {/* Web Application Firewall Shield */}
            <button
              id="btn-open-firewall"
              onClick={() => setIsFirewallOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 border border-emerald-500/40 shadow-sm transition-all cursor-pointer"
              title="Web Application Firewall & Intrusion Shield"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Firewall</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            {/* Chess.com & Lichess API / Connect */}
            <button
              id="btn-open-integrations"
              onClick={() => setIsIntegrationsOpen(true)}
              className={`p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                currentUser.connectedAccounts?.chessCom || currentUser.connectedAccounts?.lichess
                  ? 'bg-blue-950/40 border-blue-500/40 text-blue-300 hover:bg-blue-900/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
              title="Chess.com & Lichess Accounts"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Connect & APIs</span>
              {(currentUser.connectedAccounts?.chessCom || currentUser.connectedAccounts?.lichess) && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </button>

            {/* PGN Viewer, Exporter, and Classics Button */}
            <button
              id="btn-nav-pgn"
              onClick={() => setIsPgnModalOpen(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5 border border-amber-500/40 shadow-xs transition-all cursor-pointer"
              title="Portable Game Notation (PGN) Export & Import"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline font-bold">PGN</span>
            </button>

            {/* Puzzle Rush Button */}
            <button
              id="btn-nav-rush"
              onClick={() => openTacticalModal('rush')}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-500/25 to-amber-500/25 hover:from-orange-500/40 hover:to-amber-500/40 text-orange-300 text-xs font-bold flex items-center gap-1.5 border border-orange-500/40 shadow-xs transition-all cursor-pointer"
              title="Puzzle Rush: Fast-Paced Speed Tactics & Survival Challenge"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
              <span className="hidden sm:inline">Rush</span>
            </button>

            {/* Tactical Trainer & Daily Puzzles Button */}
            <button
              id="btn-nav-tactics"
              onClick={() => openTacticalModal('trainer')}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1.5 border border-amber-500/40 shadow-xs transition-all cursor-pointer"
              title="Tactical Trainer, Checkmate Patterns & Daily Puzzles"
            >
              <Target className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Puzzles</span>
            </button>

            {/* Tactical Motifs Primer Button */}
            <button
              id="btn-nav-primer"
              onClick={() => openTacticalModal('primer')}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 border border-cyan-500/30 shadow-xs transition-all cursor-pointer"
              title="Tactical Motifs Primer: Visual Guide to Pins, Forks, Skewers & Sacrifices"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden lg:inline">Primer</span>
            </button>

            {/* Match History & Replays Button */}
            <button
              id="btn-nav-history"
              onClick={() => setIsMatchHistoryOpen(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
              title="Match History, Game Replays & PGN Records"
            >
              <History className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">History</span>
            </button>

            {/* Export App Button */}
            <button
              id="btn-nav-export-app"
              onClick={() => setIsExportModalOpen(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1.5 border border-amber-500/40 shadow-xs transition-all cursor-pointer"
              title="Export Application (Download ZIP Codebase, PGN matches, or self-host)"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {/* Review Game Button (active when game has moves) */}
            {moveHistory.length > 0 && (
              <button
                id="btn-nav-review"
                onClick={() => setIsGameReviewOpen(true)}
                className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-500/50 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer animate-in fade-in"
                title="Post-Game Deep Review & Accuracy Breakdown"
              >
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Review</span>
              </button>
            )}

            {/* Standalone Desktop Chess Clock */}
            <button
              id="btn-nav-chess-clock"
              onClick={() => setIsChessClockOpen(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5 border border-amber-500/40 shadow-xs transition-all cursor-pointer"
              title="Open Desktop Chess Clock (Digital DGT & Analog modes with keyboard controls)"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Desktop Clock</span>
            </button>

            {/* Sound Toggle */}
            <button
              id="btn-toggle-sound"
              onClick={() => setSoundMuted(!soundMuted)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer border border-slate-700"
              title={soundMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {soundMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            {/* Orientation Override Toggle */}
            <button
              id="btn-toggle-orientation"
              onClick={() => {
                setOrientationMode(prev => prev === 'auto' ? 'landscape' : prev === 'landscape' ? 'portrait' : 'auto');
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer border border-slate-700"
              title={`Orientation: ${orientationMode}`}
            >
              <Smartphone className={`w-4 h-4 ${orientationMode === 'landscape' ? 'rotate-90 text-cyan-400' : ''}`} />
            </button>

            {/* User Guest Pill */}
            <div
              onClick={() => setIsLeaderboardOpen(true)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700/80 cursor-pointer hover:border-amber-500/40 transition-colors"
            >
              <span className="text-base">{currentUser.avatar}</span>
              <div className="hidden sm:block text-left">
                <div className="text-[11px] font-bold text-slate-200 leading-tight">
                  {currentUser.username}
                </div>
                <div className="text-[10px] font-mono font-semibold text-amber-400 leading-none">
                  {currentUser.rating} Elo
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 flex flex-col">
        {/* Game Mode Pill Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-2xl border border-slate-800 text-xs font-semibold overflow-x-auto max-w-full">
            <button
              onClick={() => { setGameMode('offline_bot'); setActiveLobby(null); }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                gameMode === 'offline_bot'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Offline AI Engine</span>
            </button>

            <button
              onClick={() => { setGameMode('analysis'); setActiveLobby(null); }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                gameMode === 'analysis'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              <span>Deep Analysis Board</span>
            </button>

            <button
              onClick={() => setIsLobbyModalOpen(true)}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                gameMode === 'online_lobby'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Live Friend Lobby</span>
            </button>
          </div>

          {/* Quick Board Tools */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* PGN Button */}
            <button
              id="btn-open-pgn"
              onClick={() => setIsPgnModalOpen(true)}
              className="px-2.5 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="View, Copy, Download or Import PGN notation"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>PGN</span>
            </button>

            {/* Export App Button */}
            <button
              id="btn-open-export"
              onClick={() => setIsExportModalOpen(true)}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Export Full Codebase, Matches, or Self-Host"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Export App</span>
            </button>

            {/* Openings Explorer */}
            <button
              id="btn-open-openings"
              onClick={() => setIsOpeningsModalOpen(true)}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Chess Openings Book"
            >
              <BookOpen className="w-3 h-3 text-cyan-400" />
              <span className="hidden sm:inline">Openings</span>
            </button>

            {/* Time Controls */}
            <button
              id="btn-open-time-control"
              onClick={() => setIsTimeControlModalOpen(true)}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Clock & Time Control (Tap to configure)"
            >
              <Clock className="w-3 h-3 text-amber-400" />
              <span className="text-xs font-semibold text-amber-300">
                {selectedTimeControl.name || selectedTimeControl.label || '15 + 10'}
              </span>
            </button>

            {/* Standalone Desktop Chess Clock */}
            <button
              id="btn-open-clock-app-pill"
              onClick={() => setIsChessClockOpen(true)}
              className="px-2.5 py-1.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="Launch Desktop Chess Clock (Digital DGT & Analog modes with keyboard controls)"
            >
              <Clock className="w-3 h-3 text-amber-400 animate-pulse" />
              <span>Desktop Clock</span>
            </button>

            {/* Board Editor */}
            <button
              id="btn-open-board-editor"
              onClick={() => setIsBoardEditorModalOpen(true)}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Set up custom position"
            >
              <Edit3 className="w-3 h-3 text-purple-400" />
              <span className="hidden sm:inline">Editor</span>
            </button>

            {/* Resign Button */}
            <button
              id="btn-resign-game"
              onClick={handleResign}
              disabled={game.isGameOver() || (gameOverDialog !== null && gameOverDialog.isOpen)}
              className="px-2.5 py-1.5 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
              title="Resign this match"
            >
              <Flag className="w-3 h-3 text-red-400" />
              <span>Resign</span>
            </button>

            {/* Offer Draw Button */}
            <button
              id="btn-draw-game"
              onClick={handleOfferDraw}
              disabled={game.isGameOver() || (gameOverDialog !== null && gameOverDialog.isOpen)}
              className="px-2.5 py-1.5 bg-blue-950/40 hover:bg-blue-900/60 text-blue-300 border border-blue-800/50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
              title="Offer or agree to Draw"
            >
              <Handshake className="w-3 h-3 text-blue-400" />
              <span>Draw</span>
            </button>

            {/* Flip Board Color */}
            <button
              id="btn-flip-board"
              onClick={() => setBoardOrientation(prev => prev === 'w' ? 'b' : 'w')}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Flip Board Orientation"
            >
              <RefreshCw className="w-3 h-3" />
              <span className="hidden sm:inline">Flip ({boardOrientation === 'w' ? 'White' : 'Black'})</span>
            </button>

            {/* Board Theme Selector */}
            <select
              value={boardTheme}
              onChange={(e) => setBoardTheme(e.target.value as any)}
              className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl text-xs px-2.5 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="emerald">Emerald Theme</option>
              <option value="wood">Classic Wood</option>
              <option value="slate">Cyber Slate</option>
            </select>

            {/* Chess.com Piece Theme Selector */}
            <select
              value={pieceTheme}
              onChange={(e) => setPieceTheme(e.target.value as PieceTheme)}
              className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl text-xs px-2.5 py-1.5 focus:outline-none cursor-pointer"
              title="Select Piece Theme"
            >
              <option value="neo">Pieces: Neo (Chess.com)</option>
              <option value="classic">Pieces: Classic (Chess.com)</option>
            </select>

            {/* Reset Game Button */}
            <button
              id="btn-reset-game"
              onClick={handleResetGame}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="New Game"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">New Game</span>
            </button>
          </div>
        </div>

        {/* Dynamic Landscape vs Portrait Split */}
        <div className={`flex-1 grid gap-4 ${isLandscapeView ? 'lg:grid-cols-12' : 'grid-cols-1'}`}>
          {/* LEFT/CENTER: Chessboard & Players Area */}
          <div className={`${isLandscapeView ? 'lg:col-span-7 xl:col-span-7' : 'w-full'} flex flex-col items-center justify-center`}>
            {/* Top Player Card (Black or Opponent) */}
            {(() => {
              const isTopWhite = boardOrientation === 'b';
              const topCaptured = isTopWhite ? whiteCaptured : blackCaptured;
              const topAdvantage = materialAdvantage.color === (isTopWhite ? 'w' : 'b') ? materialAdvantage.score : 0;
              const bottomCaptured = isTopWhite ? blackCaptured : whiteCaptured;
              const bottomAdvantage = materialAdvantage.color === (isTopWhite ? 'b' : 'w') ? materialAdvantage.score : 0;

              const topTime = isTopWhite ? whiteTime : blackTime;
              const bottomTime = isTopWhite ? blackTime : whiteTime;
              const topTurnColor = isTopWhite ? 'w' : 'b';
              const bottomTurnColor = isTopWhite ? 'b' : 'w';
              const isGameActive = moveHistory.length > 0 && !game.isGameOver() && (!gameOverDialog || !gameOverDialog.isOpen) && gameMode !== 'analysis';
              const isTopActive = isGameActive && game.turn() === topTurnColor;
              const isBottomActive = isGameActive && game.turn() === bottomTurnColor;
              const isTopLowTime = topTime <= 30 && isTopActive;
              const isBottomLowTime = bottomTime <= 30 && isBottomActive;

              return (
                <>
                  {/* Master Dual-Clock Tournament HUD Bar (Responsive across Desktop & Mobile) */}
                  <div className="w-full max-w-[min(90vw,540px)] mb-2 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-slate-900/95 border border-slate-800/90 rounded-2xl shadow-xl flex items-center justify-between gap-2 sm:gap-3">
                    {/* Opponent Clock Pill (Desktop & Mobile) */}
                    <button
                      type="button"
                      onClick={() => setIsTimeControlModalOpen(true)}
                      title={`Opponent Clock: ${formatTime(topTime)} (Click to adjust time control)`}
                      className={`flex-1 flex items-center justify-between px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border transition-all cursor-pointer ${
                        isTopActive
                          ? isTopLowTime
                            ? 'bg-red-950/90 border-red-500 text-red-200 shadow-md shadow-red-950/60 animate-pulse'
                            : 'bg-emerald-950/80 border-emerald-500/80 text-emerald-300 ring-1 ring-emerald-500/40'
                          : 'bg-slate-950/90 border-slate-800/80 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                        <span className="text-xs sm:text-sm">
                          {isTopWhite ? '⚪' : '⚫'}
                        </span>
                        <span className="text-[11px] sm:text-xs font-bold text-slate-300 truncate max-w-[65px] sm:max-w-[125px]">
                          {gameMode === 'offline_bot' ? selectedBot.name : 'Opponent'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        {isTopActive && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        )}
                        <span className={`font-mono text-sm sm:text-base font-black tracking-wider ${isTopActive ? (isTopLowTime ? 'text-red-300' : 'text-emerald-300') : 'text-slate-200'}`}>
                          {formatTime(topTime)}
                        </span>
                      </div>
                    </button>

                    {/* Center Time Control & Turn Badge */}
                    <button
                      type="button"
                      onClick={() => setIsTimeControlModalOpen(true)}
                      title="Click to configure match time control & clocks"
                      className="flex flex-col items-center justify-center px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 text-slate-400 hover:text-amber-300 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-1 text-[10px] sm:text-[11px] uppercase font-bold text-slate-500 group-hover:text-amber-400/90">
                        <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-400" />
                        <span>{selectedTimeControl.category || 'Rapid'}</span>
                      </div>
                      <span className="text-[11px] sm:text-xs font-mono font-bold text-amber-300">
                        {selectedTimeControl.name || selectedTimeControl.label || '15 + 10'}
                      </span>
                    </button>

                    {/* User Clock Pill (Desktop & Mobile) */}
                    <button
                      type="button"
                      onClick={() => setIsTimeControlModalOpen(true)}
                      title={`Your Clock: ${formatTime(bottomTime)} (Click to adjust time control)`}
                      className={`flex-1 flex items-center justify-between px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border transition-all cursor-pointer ${
                        isBottomActive
                          ? isBottomLowTime
                            ? 'bg-red-950/90 border-red-500 text-red-200 shadow-md shadow-red-950/60 animate-pulse'
                            : 'bg-emerald-950/80 border-emerald-500/80 text-emerald-300 ring-1 ring-emerald-500/40'
                          : 'bg-slate-950/90 border-slate-800/80 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                        <span className="text-xs sm:text-sm">
                          {isTopWhite ? '⚫' : '⚪'}
                        </span>
                        <span className="text-[11px] sm:text-xs font-bold text-slate-300 truncate max-w-[65px] sm:max-w-[125px]">
                          {currentUser.username || 'You'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        {isBottomActive && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        )}
                        <span className={`font-mono text-sm sm:text-base font-black tracking-wider ${isBottomActive ? (isBottomLowTime ? 'text-red-300' : 'text-emerald-300') : 'text-slate-200'}`}>
                          {formatTime(bottomTime)}
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Top Player Card (Black or Opponent) */}
                  <div className="w-full max-w-[min(90vw,540px)] flex items-center justify-between px-3 py-2 bg-slate-900/90 border border-slate-800/80 rounded-2xl mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">
                        {gameMode === 'offline_bot'
                          ? selectedBot.avatar
                          : activeLobby?.blackPlayer?.name
                          ? '♟️'
                          : '👤'}
                      </span>
                      <div>
                        <div className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                          {gameMode === 'offline_bot'
                            ? selectedBot.name
                            : activeLobby?.blackPlayer?.name || 'Waiting for friend...'}
                          {gameMode === 'offline_bot' && (
                            <span className="text-[10px] px-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              {selectedBot.title}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 flex flex-wrap items-center gap-2">
                          <span>
                            {gameMode === 'offline_bot'
                              ? `${selectedBot.rating} Elo • ${selectedBot.style}`
                              : activeLobby ? `${activeLobby.blackPlayer?.rating || 1200} Elo` : 'Online Opponent'}
                          </span>
                          {topCaptured.length > 0 && (
                            <span className="inline-flex items-center gap-1 ml-1 bg-slate-950/60 px-1.5 py-0.5 rounded-md border border-slate-800">
                              <span className="flex items-center -space-x-1">
                                {topCaptured.map((cap, i) => (
                                  <img
                                    key={i}
                                    src={getPieceImgSrc(cap.key, pieceTheme)}
                                    alt={cap.key}
                                    className="w-3.5 h-3.5 object-contain"
                                    draggable={false}
                                  />
                                ))}
                              </span>
                              {topAdvantage > 0 && (
                                <span className="text-[10px] font-bold text-amber-400 font-mono">
                                  +{topAdvantage}
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bot Selector & Top Clock */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {gameMode === 'offline_bot' && (
                        <select
                          value={selectedBot.id}
                          onChange={(e) => {
                            const found = BOT_PROFILES.find(b => b.id === e.target.value);
                            if (found) setSelectedBot(found);
                          }}
                          className="bg-slate-800 border border-slate-700 text-slate-200 text-[11px] sm:text-xs rounded-xl px-1.5 sm:px-2 py-1 focus:outline-none cursor-pointer max-w-[90px] sm:max-w-[130px] truncate"
                          title="Choose opponent bot"
                        >
                          {BOT_PROFILES.map(b => (
                            <option key={b.id} value={b.id}>
                              {b.name} ({b.rating})
                            </option>
                          ))}
                        </select>
                      )}

                      {/* Opponent Active Digital Clock */}
                      <button
                        type="button"
                        onClick={() => setIsTimeControlModalOpen(true)}
                        title={`Opponent Clock: ${formatTime(topTime)} (Tap to configure)`}
                        className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl font-mono font-bold text-xs sm:text-sm border transition-all cursor-pointer ${
                          isTopActive
                            ? isTopLowTime
                              ? 'bg-red-950/80 border-red-500 text-red-200 shadow-md shadow-red-950/50 animate-pulse'
                              : 'bg-emerald-950/70 border-emerald-500/80 text-emerald-300 shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/40'
                            : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Clock className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isTopActive ? (isTopLowTime ? 'text-red-400 animate-spin' : 'text-emerald-400') : 'text-slate-500'}`} />
                        <span>{formatTime(topTime)}</span>
                      </button>
                    </div>
                  </div>

                  {/* Real-time Opening Explorer HUD */}
                  <div className="w-full max-w-[min(90vw,540px)] my-1.5">
                    <OpeningExplorerHUD
                      currentFen={game.fen()}
                      moveHistory={moveHistory}
                      onSelectMove={(moveSan) => {
                        try {
                          const tempGame = new Chess(game.fen());
                          const mv = tempGame.move(moveSan);
                          if (mv) {
                            handlePlayerMove(mv.from as Square, mv.to as Square, mv.promotion as PieceSymbol);
                          }
                        } catch {}
                      }}
                      onOpenFullExplorer={() => setIsOpeningsModalOpen(true)}
                    />
                  </div>

                  {/* The Chess Board */}
                  <div className="relative w-full flex justify-center">
                    <ChessBoard
                      game={game}
                      onMove={handlePlayerMove}
                      orientation={boardOrientation}
                      interactive={!isAiThinking && (!gameOverDialog || !gameOverDialog.isOpen)}
                      lastMove={lastMove}
                      bestMoveHighlight={bestMoveHighlight}
                      boardTheme={boardTheme}
                      pieceTheme={pieceTheme}
                    />

                    {/* AI Thinking Indicator */}
                    {isAiThinking && (
                      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs rounded-xl flex items-center justify-center pointer-events-none z-30">
                        <div className="bg-slate-900/90 border border-amber-500/50 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-2xl animate-pulse">
                          <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
                          <span className="text-xs font-bold text-amber-300">
                            {selectedBot.name} is calculating...
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bottom Player Card (User) */}
                  <div className="w-full max-w-[min(90vw,540px)] flex items-center justify-between px-3 py-2 bg-slate-900/90 border border-slate-800/80 rounded-2xl mt-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{currentUser.avatar}</span>
                      <div>
                        <div className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                          {currentUser.username}
                          <span className="text-[10px] px-1 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            {currentUser.seasonTier}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 flex flex-wrap items-center gap-2">
                          <span>
                            {currentUser.rating} Elo • {currentUser.seasonPoints} LP
                          </span>
                          {bottomCaptured.length > 0 && (
                            <span className="inline-flex items-center gap-1 ml-1 bg-slate-950/60 px-1.5 py-0.5 rounded-md border border-slate-800">
                              <span className="flex items-center -space-x-1">
                                {bottomCaptured.map((cap, i) => (
                                  <img
                                    key={i}
                                    src={getPieceImgSrc(cap.key, pieceTheme)}
                                    alt={cap.key}
                                    className="w-3.5 h-3.5 object-contain"
                                    draggable={false}
                                  />
                                ))}
                              </span>
                              {bottomAdvantage > 0 && (
                                <span className="text-[10px] font-bold text-amber-400 font-mono">
                                  +{bottomAdvantage}
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Move history preview & User Active Digital Clock */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <div className="hidden sm:block text-xs text-slate-400 font-mono bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-800">
                        Move #{Math.ceil(moveHistory.length / 2) || 1} • {game.turn() === 'w' ? 'White' : 'Black'}
                      </div>

                      {/* User Active Clock */}
                      <button
                        type="button"
                        onClick={() => setIsTimeControlModalOpen(true)}
                        title={`Your Clock: ${formatTime(bottomTime)} (Tap to configure)`}
                        className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl font-mono font-bold text-xs sm:text-sm border transition-all cursor-pointer ${
                          isBottomActive
                            ? isBottomLowTime
                              ? 'bg-red-950/80 border-red-500 text-red-200 shadow-md shadow-red-950/50 animate-pulse'
                              : 'bg-emerald-950/70 border-emerald-500/80 text-emerald-300 shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/40'
                            : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Clock className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isBottomActive ? (isBottomLowTime ? 'text-red-400 animate-spin' : 'text-emerald-400') : 'text-slate-500'}`} />
                        <span>{formatTime(bottomTime)}</span>
                      </button>
                    </div>
                  </div>
                </>
              );
            })()}

            {/* Game Action Buttons & Coach Mentor Bar */}
            <div className="w-full max-w-[min(90vw,540px)] flex items-center justify-between gap-2 mt-2">
              <div className="flex items-center gap-2">
                <button
                  id="btn-action-resign"
                  onClick={handleResign}
                  disabled={game.isGameOver() || (gameOverDialog !== null && gameOverDialog.isOpen)}
                  className="px-3 py-1.5 bg-red-950/40 hover:bg-red-900/60 border border-red-800/50 text-red-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-30"
                >
                  <Flag className="w-3.5 h-3.5 text-red-400" />
                  <span>Resign</span>
                </button>
                <button
                  id="btn-action-draw"
                  onClick={handleOfferDraw}
                  disabled={game.isGameOver() || (gameOverDialog !== null && gameOverDialog.isOpen)}
                  className="px-3 py-1.5 bg-blue-950/40 hover:bg-blue-900/60 border border-blue-800/50 text-blue-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-30"
                >
                  <Handshake className="w-3.5 h-3.5 text-blue-400" />
                  <span>Offer Draw</span>
                </button>
              </div>

              {/* Active GM Coach Status Pill */}
              <div
                onClick={() => setMobileTab('analysis')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 cursor-pointer hover:border-amber-500/40 transition-colors"
                title="Grandmaster Coach"
              >
                <span className="text-slate-400 text-[11px]">GM Mentor:</span>
                <span className="font-bold text-amber-300">{selectedCoach.name}</span>
                <span className="text-sm">{selectedCoach.avatar}</span>
              </div>
            </div>

            {/* Draw Declined / Accepted Feedback Notice */}
            {drawDeclinedNotice && (
              <div className="w-full max-w-[min(90vw,540px)] mt-2 p-3 rounded-2xl bg-amber-950/50 border border-amber-500/50 text-amber-200 text-xs flex items-center gap-2.5 shadow-lg animate-in fade-in">
                <span className="text-lg">{selectedBot.avatar}</span>
                <p className="leading-snug">{drawDeclinedNotice}</p>
              </div>
            )}

            {/* Mobile View Tab Selector (only shown when not in landscape) */}
            {!isLandscapeView && (
              <div className="w-full max-w-[min(90vw,540px)] mt-3">
                <div className="flex gap-1 bg-slate-900 p-1 rounded-2xl border border-slate-800 text-xs font-semibold">
                  <button
                    onClick={() => setMobileTab('analysis')}
                    className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      mobileTab === 'analysis'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Brain className="w-3.5 h-3.5" />
                    <span>AI Engine</span>
                  </button>
                  <button
                    onClick={() => setMobileTab('moves')}
                    className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      mobileTab === 'moves'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Move Log</span>
                  </button>
                  <button
                    onClick={() => setMobileTab('chat')}
                    className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      mobileTab === 'chat'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Chat</span>
                  </button>
                </div>

                {/* Mobile Drawer Content */}
                <div className="mt-3">
                  {mobileTab === 'analysis' && (
                    <AnalysisPanel
                      analysis={analysisResult}
                      isLoading={isAnalyzing}
                      onRefreshAnalysis={() => runDeepAnalysis(game.fen(), moveHistory, game.turn())}
                      onSelectMoveRecommendation={handleSelectRecommendation}
                      currentCoach={selectedCoach}
                      onSelectCoach={(coach) => {
                        setSelectedCoach(coach);
                        runDeepAnalysis(game.fen(), moveHistory, game.turn(), coach.id);
                      }}
                      onOpenPgn={() => setIsPgnModalOpen(true)}
                    />
                  )}
                  {mobileTab === 'moves' && (
                    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-slate-300">Game Notation (PGN)</h4>
                        <button
                          onClick={() => setIsPgnModalOpen(true)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Full PGN</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                        {moveHistory.length === 0 ? (
                          <span className="text-slate-500">No moves made yet.</span>
                        ) : (
                          moveHistory.map((m, i) => (
                            <span
                              key={i}
                              className={`px-2 py-0.5 rounded ${
                                i % 2 === 0 ? 'bg-slate-800 text-slate-200 font-bold' : 'text-slate-400'
                              }`}
                            >
                              {i % 2 === 0 ? `${i / 2 + 1}. ` : ''}{m}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                  {mobileTab === 'chat' && (
                    <div className="h-72">
                      <ChatPanel
                        messages={activeLobby?.messages || []}
                        currentUserId={currentUser.id}
                        onSendMessage={handleSendChatMessage}
                        onResign={handleResign}
                        onOfferDraw={handleOfferDraw}
                        gameStatus={activeLobby?.status || 'in_progress'}
                        isMultiplayer={gameMode === 'online_lobby'}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR: (Visible on Landscape / Desktop) */}
          {isLandscapeView && (
            <div className="lg:col-span-5 xl:col-span-5 flex flex-col gap-3.5 h-full">
              {/* Desktop Tournament Clock & Match Status Console */}
              <div className="p-3.5 bg-slate-900/90 border border-slate-800/90 rounded-2xl shadow-lg">
                <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    <span className="text-xs font-bold text-slate-200 tracking-wide">
                      Tournament Clock
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
                      {selectedTimeControl.category || 'Rapid'} • {selectedTimeControl.name || selectedTimeControl.label}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsTimeControlModalOpen(true)}
                    className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer transition-colors"
                    title="Change match time control format"
                  >
                    <Clock className="w-3 h-3" />
                    <span>Adjust</span>
                  </button>
                </div>

                {/* Dual Digital Clock Readout Boxes */}
                <div className="grid grid-cols-2 gap-2.5">
                  {/* White Player Clock Box */}
                  <div
                    onClick={() => setIsTimeControlModalOpen(true)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                      game.turn() === 'w' && moveHistory.length > 0 && !game.isGameOver()
                        ? whiteTime <= 30
                          ? 'bg-red-950/80 border-red-500 text-red-200 shadow-md shadow-red-950/60 animate-pulse'
                          : 'bg-emerald-950/70 border-emerald-500/80 text-emerald-300 ring-1 ring-emerald-500/30 shadow-md shadow-emerald-950/30'
                        : 'bg-slate-950/90 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
                        <span>⚪</span>
                        <span className="truncate max-w-[95px]">
                          {boardOrientation === 'w'
                            ? currentUser.username
                            : gameMode === 'offline_bot'
                            ? selectedBot.name
                            : activeLobby?.whitePlayer?.name || 'White'}
                        </span>
                      </div>
                      {game.turn() === 'w' && moveHistory.length > 0 && !game.isGameOver() && (
                        <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          Turn
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-xl font-black tracking-widest">
                        {formatTime(whiteTime)}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        +{selectedTimeControl.incrementSeconds}s
                      </span>
                    </div>
                  </div>

                  {/* Black Player Clock Box */}
                  <div
                    onClick={() => setIsTimeControlModalOpen(true)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                      game.turn() === 'b' && moveHistory.length > 0 && !game.isGameOver()
                        ? blackTime <= 30
                          ? 'bg-red-950/80 border-red-500 text-red-200 shadow-md shadow-red-950/60 animate-pulse'
                          : 'bg-emerald-950/70 border-emerald-500/80 text-emerald-300 ring-1 ring-emerald-500/30 shadow-md shadow-emerald-950/30'
                        : 'bg-slate-950/90 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
                        <span>⚫</span>
                        <span className="truncate max-w-[95px]">
                          {boardOrientation === 'b'
                            ? currentUser.username
                            : gameMode === 'offline_bot'
                            ? selectedBot.name
                            : activeLobby?.blackPlayer?.name || 'Black'}
                        </span>
                      </div>
                      {game.turn() === 'b' && moveHistory.length > 0 && !game.isGameOver() && (
                        <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          Turn
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-xl font-black tracking-widest">
                        {formatTime(blackTime)}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        +{selectedTimeControl.incrementSeconds}s
                      </span>
                    </div>
                  </div>
                </div>

                {/* Match Status Subtitle */}
                <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    <span>
                      Move #{Math.ceil(moveHistory.length / 2) || 1} •{' '}
                      <strong className="text-slate-200">
                        {game.turn() === 'w' ? 'White to move' : 'Black to move'}
                      </strong>
                    </span>
                  </div>
                  <span className="font-mono text-slate-500 text-[10px]">
                    {isRated ? 'Rated' : 'Casual'}
                  </span>
                </div>
              </div>

              {/* AI Engine Deep Analysis Card */}
              <div className="flex-1 min-h-[360px]">
                <AnalysisPanel
                  analysis={analysisResult}
                  isLoading={isAnalyzing}
                  onRefreshAnalysis={() => runDeepAnalysis(game.fen(), moveHistory, game.turn())}
                  onSelectMoveRecommendation={handleSelectRecommendation}
                  currentCoach={selectedCoach}
                  onSelectCoach={(coach) => {
                    setSelectedCoach(coach);
                    runDeepAnalysis(game.fen(), moveHistory, game.turn(), coach.id);
                  }}
                  onOpenPgn={() => setIsPgnModalOpen(true)}
                />
              </div>

              {/* Move History & Chat Accordion */}
              <div className="h-64">
                <ChatPanel
                  messages={activeLobby?.messages || []}
                  currentUserId={currentUser.id}
                  onSendMessage={handleSendChatMessage}
                  onResign={handleResign}
                  onOfferDraw={handleOfferDraw}
                  gameStatus={activeLobby?.status || 'in_progress'}
                  isMultiplayer={gameMode === 'online_lobby'}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Game Over Dialog Modal */}
      {gameOverDialog && gameOverDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-6 shadow-2xl max-w-sm w-full text-center space-y-4">
            <div className="text-4xl animate-bounce">
              {gameOverDialog.result === 'win' ? '🏆' : gameOverDialog.result === 'loss' ? '⚔️' : '🤝'}
            </div>
            <div>
              <h2 className="font-display font-extrabold text-2xl text-slate-100">
                {gameOverDialog.title}
              </h2>
              <p className="text-xs text-slate-400 mt-1">{gameOverDialog.subtitle}</p>
            </div>

            <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-around">
              <div>
                <span className="text-[10px] uppercase text-slate-400">Rating Adjustment</span>
                <div className={`text-base font-mono font-extrabold ${
                  gameOverDialog.ratingChange > 0 ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {gameOverDialog.ratingChange > 0 ? `+${gameOverDialog.ratingChange}` : gameOverDialog.ratingChange} Elo
                </div>
              </div>
              <div className="w-px h-8 bg-slate-800" />
              <div>
                <span className="text-[10px] uppercase text-slate-400">New Rating</span>
                <div className="text-base font-mono font-extrabold text-amber-400">
                  {currentUser.rating}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setGameOverDialog(null);
                  handleResetGame();
                }}
                className="py-3 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                onClick={() => {
                  setGameOverDialog(null);
                  setIsGameReviewOpen(true);
                }}
                className="py-3 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
              >
                <Award className="w-4 h-4" />
                <span>Review Game</span>
              </button>
              <button
                onClick={() => {
                  setGameOverDialog(null);
                  setGameMode('analysis');
                }}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl border border-slate-700 transition-colors cursor-pointer text-xs flex items-center justify-center gap-1.5"
              >
                <Brain className="w-3.5 h-3.5 text-cyan-400" />
                <span>Deep Analysis</span>
              </button>
              <button
                onClick={() => {
                  setIsPgnModalOpen(true);
                }}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl border border-amber-500/30 transition-colors cursor-pointer text-xs flex items-center justify-center gap-1.5"
                title="View and Export PGN of this match"
              >
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>Export PGN</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lobby Modal */}
      <LobbyModal
        isOpen={isLobbyModalOpen}
        onClose={() => setIsLobbyModalOpen(false)}
        currentUser={currentUser}
        onGameCreated={(lobby) => {
          setActiveLobby(lobby);
          setGameMode('online_lobby');
          const newG = new Chess(lobby.fen);
          setGame(newG);
          setBoardOrientation(lobby.whitePlayer?.id === currentUser.id ? 'w' : 'b');
        }}
        onGameJoined={(lobby) => {
          setActiveLobby(lobby);
          setGameMode('online_lobby');
          const newG = new Chess(lobby.fen);
          setGame(newG);
          setBoardOrientation(lobby.whitePlayer?.id === currentUser.id ? 'w' : 'b');
        }}
      />

      {/* Leaderboard & Stats Modal */}
      <LeaderboardAndStats
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        currentUser={currentUser}
        onUpdateUser={(u) => setCurrentUser(u)}
      />

      {/* Fair Play Pledge Agreement Modal */}
      <FairPlayModal
        isOpen={isFairPlayModalOpen}
        onClose={() => setIsFairPlayModalOpen(false)}
        user={currentUser}
        onAcceptPledge={handleAcceptFairPlay}
      />

      {/* Game Action Confirmation Modal (Resign or Draw) */}
      <GameActionModal
        isOpen={gameActionModal.isOpen}
        type={gameActionModal.type}
        onClose={() => setGameActionModal({ isOpen: false, type: null })}
        onConfirm={gameActionModal.type === 'resign' ? handleConfirmResign : handleConfirmDrawOffer}
        positionEvaluation={analysisResult?.evaluationScore ?? 0}
        coach={selectedCoach}
        isOnlineMatch={gameMode === 'online_lobby'}
      />

      {/* Chess.com & Lichess API & Account Integrations Modal */}
      <IntegrationsModal
        isOpen={isIntegrationsOpen}
        onClose={() => setIsIntegrationsOpen(false)}
        user={currentUser}
        onSaveConnectedAccounts={handleSaveConnectedAccounts}
        onLoadFenToAnalyze={(fen, title) => {
          try {
            const loaded = new Chess(fen);
            setGame(loaded);
            setMoveHistory([]);
            setGameMode('analysis');
            runDeepAnalysis(fen, [], loaded.turn());
          } catch {
            // Bad fen
          }
        }}
      />

      {/* Web Application Firewall & Intrusion Shield Modal */}
      <FirewallModal
        isOpen={isFirewallOpen}
        onClose={() => setIsFirewallOpen(false)}
      />

      {/* PGN Viewer, Exporter, and Grandmaster Classics Modal */}
      <PgnModal
        isOpen={isPgnModalOpen}
        onClose={() => setIsPgnModalOpen(false)}
        currentGame={game}
        whitePlayerName={gameMode === 'offline_bot' ? (boardOrientation === 'w' ? currentUser.username : selectedBot.name) : 'White'}
        blackPlayerName={gameMode === 'offline_bot' ? (boardOrientation === 'b' ? currentUser.username : selectedBot.name) : 'Black'}
        whiteRating={boardOrientation === 'w' ? currentUser.rating : selectedBot.rating}
        blackRating={boardOrientation === 'b' ? currentUser.rating : selectedBot.rating}
        timeControl={selectedTimeControl.name}
        onLoadPgn={handleImportPgn}
      />

      {/* Import Game Modal (PGN, FEN, URLs) */}
      <ImportGameModal
        isOpen={isImportGameModalOpen}
        onClose={() => setIsImportGameModalOpen(false)}
        onImportPgn={handleImportPgn}
        onImportFen={(fen) => handleApplyBoardEditorPosition(fen, 'analyze')}
      />

      {/* Openings Explorer Modal */}
      <OpeningsModal
        isOpen={isOpeningsModalOpen}
        onClose={() => setIsOpeningsModalOpen(false)}
        onSelectOpening={handleSelectOpening}
      />

      {/* Board Editor Modal */}
      <BoardEditorModal
        isOpen={isBoardEditorModalOpen}
        onClose={() => setIsBoardEditorModalOpen(false)}
        currentFen={game.fen()}
        initialFen={game.fen()}
        onApplyPosition={(fen, mode) => handleApplyBoardEditorPosition(fen, mode)}
        onApplyFen={(fen, mode) => handleApplyBoardEditorPosition(fen, mode)}
      />

      {/* Time Controls Modal */}
      <TimeControlModal
        isOpen={isTimeControlModalOpen}
        onClose={() => setIsTimeControlModalOpen(false)}
        selectedTimeControl={selectedTimeControl}
        selectedControl={selectedTimeControl}
        onSelectTimeControl={(tc, rated) => {
          setSelectedTimeControl(tc);
          setWhiteTime(tc.totalSeconds);
          setBlackTime(tc.totalSeconds);
          if (typeof rated === 'boolean') setIsRated(rated);
        }}
        onSelectControl={(tc, rated) => {
          setSelectedTimeControl(tc);
          setWhiteTime(tc.totalSeconds);
          setBlackTime(tc.totalSeconds);
          if (typeof rated === 'boolean') setIsRated(rated);
        }}
        isRated={isRated}
        onToggleRated={(r) => setIsRated(r)}
        onOpenChessClockApp={() => setIsChessClockOpen(true)}
      />

      {/* Standalone Mobile / Desktop Chess Clock App */}
      <ChessClockApp
        isOpen={isChessClockOpen}
        onClose={() => setIsChessClockOpen(false)}
      />

      {/* Tactical Trainer, Puzzle Rush & Primer Modal */}
      <TacticalTrainerModal
        isOpen={isTacticalTrainerOpen}
        onClose={() => setIsTacticalTrainerOpen(false)}
        coach={selectedCoach}
        pieceTheme={pieceTheme}
        userRating={currentUser.rating}
        initialMode={tacticalModalMode}
      />

      {/* Post-Game Deep Review & Accuracy Breakdown Modal */}
      <GameReviewModal
        isOpen={isGameReviewOpen}
        onClose={() => {
          setIsGameReviewOpen(false);
          setSelectedReviewMatch(null);
        }}
        moveHistory={selectedReviewMatch ? selectedReviewMatch.moves : moveHistory}
        whitePlayerName={
          selectedReviewMatch
            ? selectedReviewMatch.white.name
            : boardOrientation === 'w'
            ? currentUser.username
            : gameMode === 'offline_bot'
            ? selectedBot.name
            : 'White'
        }
        blackPlayerName={
          selectedReviewMatch
            ? selectedReviewMatch.black.name
            : boardOrientation === 'b'
            ? currentUser.username
            : gameMode === 'offline_bot'
            ? selectedBot.name
            : 'Black'
        }
        result={
          selectedReviewMatch
            ? selectedReviewMatch.result
            : gameOverDialog?.result === 'win'
            ? boardOrientation === 'w'
              ? '1-0'
              : '0-1'
            : gameOverDialog?.result === 'loss'
            ? boardOrientation === 'w'
              ? '0-1'
              : '1-0'
            : '1/2-1/2'
        }
        coach={selectedCoach}
      />

      {/* Match History, Game Replays & PGN Records Modal */}
      <MatchHistoryModal
        isOpen={isMatchHistoryOpen}
        onClose={() => setIsMatchHistoryOpen(false)}
        matches={savedMatches}
        onReviewMatch={(match) => {
          setSelectedReviewMatch(match);
          setIsMatchHistoryOpen(false);
          setIsGameReviewOpen(true);
        }}
        onLoadMatch={(match) => {
          try {
            const g = new Chess();
            match.moves.forEach((m) => g.move(m));
            setGame(g);
            setMoveHistory(match.moves);
            setIsMatchHistoryOpen(false);
            setGameMode('analysis');
          } catch {}
        }}
      />

      {/* Export App Modal */}
      <ExportAppModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        currentFen={game.fen()}
        moveCount={moveHistory.length}
      />
    </div>
  );
}
