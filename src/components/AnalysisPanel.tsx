import React, { useState } from 'react';
import { DeepAnalysisResult, MoveRecommendation, GMCoach } from '../types';
import { Sparkles, Brain, ShieldAlert, TrendingUp, Compass, RefreshCw, Zap, Award, Quote, ChevronDown, FileText } from 'lucide-react';
import { GM_COACHES } from '../data/coaches';

interface AnalysisPanelProps {
  analysis: DeepAnalysisResult | null;
  isLoading: boolean;
  onRefreshAnalysis: () => void;
  onSelectMoveRecommendation?: (rec: MoveRecommendation) => void;
  currentCoach?: GMCoach;
  onSelectCoach?: (coach: GMCoach) => void;
  onOpenPgn?: () => void;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  analysis,
  isLoading,
  onRefreshAnalysis,
  onSelectMoveRecommendation,
  currentCoach = GM_COACHES[0],
  onSelectCoach,
  onOpenPgn,
}) => {
  const [activeTab, setActiveTab] = useState<'moves' | 'strategy' | 'coach'>('moves');
  const [showCoachMenu, setShowCoachMenu] = useState(false);

  // Calculate eval bar height percentage for white
  const whiteAdvantagePct = React.useMemo(() => {
    if (!analysis) return 50;
    const score = analysis.evaluationScore;
    // Map score (-8 to +8) to 5% - 95%
    const clamped = Math.max(-8, Math.min(8, score));
    return Math.round(50 + (clamped / 8) * 45);
  }, [analysis]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col h-full shadow-xl">
      {/* Header with Live Engine & Eval */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-200 text-sm flex items-center gap-1.5">
              Deep Neural Engine
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                Gemini AI
              </span>
            </h3>
            <p className="text-xs text-slate-400 truncate max-w-[200px]">
              {analysis?.openingName || 'Live Grandmaster Analysis'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onOpenPgn && (
            <button
              id="btn-analysis-pgn"
              onClick={onOpenPgn}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
              title="View & Export PGN"
            >
              <FileText className="w-4 h-4 text-amber-400" />
            </button>
          )}

          <button
            id="btn-refresh-analysis"
            onClick={onRefreshAnalysis}
            disabled={isLoading}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-400 transition-colors disabled:opacity-50 cursor-pointer"
            title="Recalculate Deep Analysis"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Evaluation Gauge Bar */}
      <div className="py-3">
        <div className="flex items-center justify-between text-xs font-semibold mb-1">
          <span className="text-slate-300 flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-white inline-block border border-slate-400" />
            White: {analysis?.winProbability?.white ?? 50}%
          </span>
          <span className="font-mono text-cyan-300 text-sm font-bold">
            {isLoading ? '...' : (analysis?.evaluationDisplay || '0.0')}
          </span>
          <span className="text-slate-400 flex items-center gap-1">
            Black: {analysis?.winProbability?.black ?? 50}%
            <span className="w-2.5 h-2.5 rounded-full bg-slate-800 inline-block border border-slate-600" />
          </span>
        </div>
        <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden flex border border-slate-700">
          <div
            className="bg-white transition-all duration-500 ease-out"
            style={{ width: `${whiteAdvantagePct}%` }}
          />
          <div
            className="bg-slate-900 transition-all duration-500 ease-out"
            style={{ width: `${100 - whiteAdvantagePct}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800 text-xs mb-3">
        <button
          onClick={() => setActiveTab('moves')}
          className={`flex-1 py-1.5 px-2 rounded-lg font-medium transition-all cursor-pointer ${
            activeTab === 'moves'
              ? 'bg-slate-800 text-cyan-300 shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Top Moves
        </button>
        <button
          onClick={() => setActiveTab('strategy')}
          className={`flex-1 py-1.5 px-2 rounded-lg font-medium transition-all cursor-pointer ${
            activeTab === 'strategy'
              ? 'bg-slate-800 text-cyan-300 shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Tactics & Themes
        </button>
        <button
          onClick={() => setActiveTab('coach')}
          className={`flex-1 py-1.5 px-2 rounded-lg font-medium transition-all cursor-pointer ${
            activeTab === 'coach'
              ? 'bg-slate-800 text-cyan-300 shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Coach Advice
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[160px]">
        {isLoading && !analysis && (
          <div className="flex flex-col items-center justify-center h-full py-8 text-slate-400 text-xs gap-2">
            <Sparkles className="w-6 h-6 text-cyan-400 animate-spin" />
            <p>Consulting Grandmaster Deep Learning Model...</p>
          </div>
        )}

        {/* Top Moves Tab */}
        {activeTab === 'moves' && analysis && (
          <div className="space-y-2">
            {analysis.bestMoves.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-4">No recommended moves computed.</p>
            )}
            {analysis.bestMoves.map((moveRec, idx) => {
              const badgeColors = {
                brilliant: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
                great: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
                best: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
                good: 'bg-slate-700 text-slate-300 border-slate-600',
                inaccuracy: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
                mistake: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
                blunder: 'bg-red-500/20 text-red-300 border-red-500/40',
                book: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
              }[moveRec.classification] || 'bg-slate-700 text-slate-300 border-slate-600';

              return (
                <div
                  key={idx}
                  onClick={() => onSelectMoveRecommendation?.(moveRec)}
                  className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-300 text-sm group-hover:text-cyan-300">
                        {idx + 1}. {moveRec.san}
                      </span>
                      <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${badgeColors}`}>
                        {moveRec.classification}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-300">
                      {moveRec.evaluation}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {moveRec.explanation}
                  </p>
                  {moveRec.keyThreat && (
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-400/90">
                      <ShieldAlert className="w-3 h-3 shrink-0" />
                      <span>{moveRec.keyThreat}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Strategy & Tactics Tab */}
        {activeTab === 'strategy' && analysis && (
          <div className="space-y-3 text-xs">
            {analysis.strategicThemes?.length > 0 && (
              <div>
                <h4 className="font-semibold text-slate-300 mb-1.5 flex items-center gap-1 text-slate-200">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" /> Strategic Themes
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.strategicThemes.map((theme, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                      {theme}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {analysis.keyTactics?.length > 0 && (
              <div>
                <h4 className="font-semibold text-slate-300 mb-1.5 flex items-center gap-1 text-amber-300">
                  <Zap className="w-3.5 h-3.5 text-amber-400" /> Tactical Motifs
                </h4>
                <ul className="list-disc list-inside space-y-1 text-slate-300">
                  {analysis.keyTactics.map((tactic, i) => (
                    <li key={i}>{tactic}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.suggestedPlan && (
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <h4 className="font-semibold text-cyan-300 mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Recommended Plan
                </h4>
                <p className="text-slate-300 leading-relaxed">{analysis.suggestedPlan}</p>
              </div>
            )}
          </div>
        )}

        {/* Grandmaster Coach Tab */}
        {activeTab === 'coach' && (
          <div className="space-y-3">
            {/* Active Coach Selector */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-lg">
                    {currentCoach.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-red-600 text-white">
                        {currentCoach.title}
                      </span>
                      <span className="font-bold text-slate-100 text-xs">{currentCoach.name}</span>
                      <span className="text-[11px]">{currentCoach.flag}</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Peak Elo: {currentCoach.peakRating} • {currentCoach.playStyle}</p>
                  </div>
                </div>

                {onSelectCoach && (
                  <button
                    onClick={() => setShowCoachMenu(!showCoachMenu)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Change GM</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Coach Selection Dropdown */}
              {showCoachMenu && onSelectCoach && (
                <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5 max-h-48 overflow-y-auto">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Select Grandmaster Mentor
                  </p>
                  {GM_COACHES.map((coach) => (
                    <button
                      key={coach.id}
                      onClick={() => {
                        onSelectCoach(coach);
                        setShowCoachMenu(false);
                      }}
                      className={`w-full p-2 rounded-xl text-left flex items-center justify-between transition-colors cursor-pointer ${
                        coach.id === currentCoach.id
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{coach.avatar}</span>
                        <div>
                          <div className="font-bold text-xs flex items-center gap-1">
                            <span className="text-[9px] px-1 rounded bg-red-600 text-white font-extrabold">GM</span>
                            <span>{coach.name}</span>
                            <span className="text-[10px]">{coach.flag}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-1">{coach.playStyle}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-amber-400/90">{coach.peakRating}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Coach's Signature Philosophy */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold mb-1 text-[11px]">
                <Quote className="w-3 h-3" />
                Grandmaster Motto
              </div>
              <p className="text-slate-300 italic leading-relaxed text-[11px]">
                "{currentCoach.signatureQuote}"
              </p>
            </div>

            {/* Position Analysis in GM Voice */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-950 to-cyan-950/30 border border-cyan-800/40">
              <div className="flex items-center gap-2 mb-2 text-cyan-300 font-semibold text-xs">
                <Award className="w-4 h-4 text-amber-400" />
                {currentCoach.name}'s Position Commentary
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {analysis?.grandmasterSummary || `${currentCoach.name} is examining the candidate moves and position balance.`}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
