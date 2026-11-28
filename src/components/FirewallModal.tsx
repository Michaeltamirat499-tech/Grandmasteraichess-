import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  X,
  RefreshCw,
  Trash2,
  AlertTriangle,
  Lock,
  Zap,
  Activity,
  CheckCircle2,
  Terminal,
  Bug,
  Database,
  Code2,
  FolderLock
} from 'lucide-react';

interface ThreatLog {
  id: string;
  timestamp: string;
  ip: string;
  method: string;
  path: string;
  threatType: string;
  ruleMatched: string;
  sample: string;
  userAgent: string;
}

interface FirewallStats {
  status: 'ACTIVE' | 'WARNING';
  activeSince: string;
  totalScanned: number;
  threatsBlocked: number;
  threatBreakdown: {
    SQL_INJECTION: number;
    XSS_ATTACK: number;
    PATH_TRAVERSAL: number;
    COMMAND_INJECTION: number;
    MALICIOUS_SCANNER: number;
    RATE_LIMIT_EXCEEDED: number;
  };
  rulesActive: number;
  activeProtections: string[];
}

interface FirewallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirewallModal: React.FC<FirewallModalProps> = ({ isOpen, onClose }) => {
  const [stats, setStats] = useState<FirewallStats | null>(null);
  const [threats, setThreats] = useState<ThreatLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [simulatedPayload, setSimulatedPayload] = useState("SELECT * FROM users WHERE '1'='1' --");
  const [testResult, setTestResult] = useState<{ status: 'passed' | 'blocked' | 'error'; message: string; data?: any } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const fetchStatus = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/firewall/status');
      if (res.ok) {
        const data = await res.json();
        setStats(data.firewall);
        setThreats(data.recentThreats || []);
      }
    } catch (err) {
      console.warn('Failed to load firewall status:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      const interval = setInterval(fetchStatus, 4000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const handleClearLogs = async () => {
    try {
      await fetch('/api/firewall/clear', { method: 'POST' });
      fetchStatus();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunSimulation = async (payloadOverride?: string) => {
    const payload = payloadOverride !== undefined ? payloadOverride : simulatedPayload;
    setIsTesting(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/firewall/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testInput: payload, query: payload }),
      });

      const data = await res.json();

      if (res.status === 403 || res.status === 429) {
        setTestResult({
          status: 'blocked',
          message: `Blocked with HTTP ${res.status}: ${data.error || 'Malicious attack signature matched'}`,
          data,
        });
      } else if (res.ok) {
        setTestResult({
          status: 'passed',
          message: `Passed HTTP 200: ${data.message || 'Payload verified as safe'}`,
          data,
        });
      } else {
        setTestResult({
          status: 'error',
          message: `Unexpected response status ${res.status}`,
          data,
        });
      }
      fetchStatus();
    } catch (err: any) {
      setTestResult({
        status: 'error',
        message: err.message || 'Network request failed',
      });
    } finally {
      setIsTesting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-slate-900 border border-emerald-500/40 rounded-3xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                  Web Application Firewall (WAF)
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Active & Enforcing
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Real-time intrusion detection, rate limiting, SQLi/XSS filters & CORS policy guard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchStatus}
              disabled={isLoading}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              title="Refresh status"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Top Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-xs font-semibold">Firewall Status</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-xl font-mono font-bold text-emerald-400">
                {stats?.status || 'ACTIVE'}
              </div>
              <span className="text-[10px] text-slate-500 mt-1">6 rules active</span>
            </div>

            <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-xs font-semibold">Scanned Requests</span>
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-xl font-mono font-bold text-slate-100">
                {stats?.totalScanned || 0}
              </div>
              <span className="text-[10px] text-cyan-400/80 mt-1">Inspected in real-time</span>
            </div>

            <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-xs font-semibold">Threats Blocked</span>
                <ShieldAlert className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-xl font-mono font-bold text-rose-400">
                {stats?.threatsBlocked || 0}
              </div>
              <span className="text-[10px] text-rose-400/80 mt-1">Attacks intercepted</span>
            </div>

            <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-xs font-semibold">Rate Limit Shield</span>
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-xl font-mono font-bold text-amber-400">
                60/min & 1k/15m
              </div>
              <span className="text-[10px] text-slate-500 mt-1">DDoS & brute prevention</span>
            </div>
          </div>

          {/* Active Protection Capabilities */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              Active Shield Policies & Defense Layers
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 border border-slate-800 px-3 py-2 rounded-xl">
                <Database className="w-3.5 h-3.5 text-rose-400" />
                <span>SQL Injection (SQLi) Guard</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 border border-slate-800 px-3 py-2 rounded-xl">
                <Code2 className="w-3.5 h-3.5 text-amber-400" />
                <span>XSS & Script Injection Filter</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 border border-slate-800 px-3 py-2 rounded-xl">
                <FolderLock className="w-3.5 h-3.5 text-purple-400" />
                <span>Path Traversal & LFI Blocker</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 border border-slate-800 px-3 py-2 rounded-xl">
                <Bug className="w-3.5 h-3.5 text-cyan-400" />
                <span>Malicious Scanner / UA Shield</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 border border-slate-800 px-3 py-2 rounded-xl">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>express-rate-limit Flood Control</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 border border-slate-800 px-3 py-2 rounded-xl">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>CORS & nosniff HTTP Headers</span>
              </div>
            </div>
          </div>

          {/* Attack Simulator & Verification Console */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                Live Attack Simulation & Firewall Verifier
              </h3>
              <span className="text-[11px] text-slate-500">Send simulated vectors to verify interception</span>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              <button
                type="button"
                onClick={() => {
                  setSimulatedPayload('{"move": "e2e4", "san": "e4"}');
                  handleRunSimulation('{"move": "e2e4", "san": "e4"}');
                }}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-300 cursor-pointer"
              >
                Safe Move (e4)
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = "admin' OR 1=1; DROP TABLE users; --";
                  setSimulatedPayload(p);
                  handleRunSimulation(p);
                }}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-700 hover:border-rose-500/50 text-slate-300 hover:text-rose-300 cursor-pointer"
              >
                Simulate SQLi (OR 1=1)
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = '<script>alert("pawn hijacked")</script>';
                  setSimulatedPayload(p);
                  handleRunSimulation(p);
                }}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500/50 text-slate-300 hover:text-amber-300 cursor-pointer"
              >
                Simulate XSS Attack
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = '../../../../etc/passwd';
                  setSimulatedPayload(p);
                  handleRunSimulation(p);
                }}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-700 hover:border-purple-500/50 text-slate-300 hover:text-purple-300 cursor-pointer"
              >
                Simulate Path Traversal
              </button>
            </div>

            {/* Input & Send Button */}
            <div className="flex gap-2">
              <input
                type="text"
                value={simulatedPayload ?? ''}
                onChange={(e) => setSimulatedPayload(e.target.value)}
                placeholder="Enter custom payload string to test..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={() => handleRunSimulation()}
                disabled={isTesting || !simulatedPayload}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                <span>Test WAF</span>
              </button>
            </div>

            {/* Test Feedback Message */}
            {testResult && (
              <div
                className={`mt-3 p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                  testResult.status === 'blocked'
                    ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                    : testResult.status === 'passed'
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                }`}
              >
                {testResult.status === 'blocked' ? (
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                ) : testResult.status === 'passed' ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">
                    {testResult.status === 'blocked'
                      ? '🛡️ Threat Intercepted by Firewall'
                      : testResult.status === 'passed'
                      ? '✅ Clean Payload (Passed All Inspections)'
                      : '⚠️ Test Result'}
                  </div>
                  <div className="font-mono text-[11px] opacity-90 mt-0.5">{testResult.message}</div>
                </div>
              </div>
            )}
          </div>

          {/* Real-time Threat Log */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Recent Intercepted Threat Log
                </h3>
                <span className="text-[10px] px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded-md font-mono">
                  {threats.length} entries
                </span>
              </div>
              {threats.length > 0 && (
                <button
                  onClick={handleClearLogs}
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear Logs</span>
                </button>
              )}
            </div>

            {threats.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs flex flex-col items-center gap-2">
                <ShieldCheck className="w-8 h-8 text-slate-600" />
                <span>No malicious threats intercepted yet. The firewall is standing guard.</span>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {threats.map((t) => (
                  <div
                    key={t.id}
                    className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                          t.threatType === 'SQL_INJECTION'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : t.threatType === 'XSS_ATTACK'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : t.threatType === 'PATH_TRAVERSAL'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : t.threatType === 'RATE_LIMIT_EXCEEDED'
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {t.threatType}
                      </span>
                      <span className="font-mono text-slate-300 text-[11px]">
                        {t.method} {t.path}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="font-mono bg-slate-950 px-1.5 py-0.5 rounded text-slate-500">
                        {t.ip}
                      </span>
                      <span className="text-slate-400 truncate max-w-[150px]" title={t.ruleMatched}>
                        {t.ruleMatched}
                      </span>
                      <span className="text-slate-500 text-[10px] shrink-0">
                        {new Date(t.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Security Engine: express-rate-limit + CORS + WAF Signature Analyzer</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
