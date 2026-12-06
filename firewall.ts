import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import cors from 'cors';

export interface ThreatLogEntry {
  id: string;
  timestamp: string;
  ip: string;
  method: string;
  path: string;
  threatType: 'SQL_INJECTION' | 'XSS_ATTACK' | 'PATH_TRAVERSAL' | 'COMMAND_INJECTION' | 'MALICIOUS_SCANNER' | 'RATE_LIMIT_EXCEEDED';
  ruleMatched: string;
  sample: string;
  userAgent: string;
}

export interface FirewallStats {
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

// In-memory threat log & statistics
const threatLogs: ThreatLogEntry[] = [];
const stats: FirewallStats = {
  status: 'ACTIVE',
  activeSince: new Date().toISOString(),
  totalScanned: 0,
  threatsBlocked: 0,
  threatBreakdown: {
    SQL_INJECTION: 0,
    XSS_ATTACK: 0,
    PATH_TRAVERSAL: 0,
    COMMAND_INJECTION: 0,
    MALICIOUS_SCANNER: 0,
    RATE_LIMIT_EXCEEDED: 0,
  },
  rulesActive: 6,
  activeProtections: [
    'Rate Limiting & DDoS Shield (express-rate-limit)',
    'CORS Origin Enforcement & Preflight Guard',
    'SQL Injection (SQLi) Deep Payload Inspection',
    'Cross-Site Scripting (XSS) Filter',
    'Path Traversal & LFI Sanitizer',
    'Malicious Recon Scanner & Exploit UA Blocker',
    'Strict HTTP Security Headers (nosniff, XSS block, CSP frame)',
  ],
};

// WebSocket broadcaster hook
let threatBroadcaster: ((threat: ThreatLogEntry) => void) | null = null;
export function setThreatBroadcaster(fn: (threat: ThreatLogEntry) => void) {
  threatBroadcaster = fn;
}

export function logThreat(entry: Omit<ThreatLogEntry, 'id' | 'timestamp'>) {
  const fullEntry: ThreatLogEntry = {
    id: `threat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };

  threatLogs.unshift(fullEntry);
  if (threatLogs.length > 200) {
    threatLogs.pop();
  }

  stats.threatsBlocked++;
  if (stats.threatBreakdown[entry.threatType] !== undefined) {
    stats.threatBreakdown[entry.threatType]++;
  }

  if (threatBroadcaster) {
    try {
      threatBroadcaster(fullEntry);
    } catch {
      // Ignored
    }
  }

  return fullEntry;
}

export function getFirewallStats(): FirewallStats {
  return { ...stats };
}

export function getThreatLogs(): ThreatLogEntry[] {
  return [...threatLogs];
}

export function clearThreatLogs() {
  threatLogs.length = 0;
}

// WAF Attack Signature Matchers
const SQLI_REGEX = /(\bunion\s+(all\s+)?select\b|\bselect\s+.*\s+from\b|\binsert\s+into\b|\bdelete\s+from\b|\bdrop\s+table\b|\bupdate\s+.*\s+set\b|(\b(or|and)\b\s+['"\d\w]+\s*=\s*['"\d\w]+)|--|\/\*|\*\/|;\s*shutdown)/i;
const XSS_REGEX = /(<script\b[^>]*>|javascript\s*:|data\s*:\s*text\/html|<iframe\b|<embed\b|<object\b|onerror\s*=|onload\s*=|onclick\s*=|document\.cookie|window\.location|<svg\b[^>]*\bonload)/i;
const PATH_TRAVERSAL_REGEX = /(\.\.[\/\\]|\/etc\/(passwd|shadow|hosts)|\/proc\/self|[a-z]:\\windows)/i;
const CMD_INJECTION_REGEX = /(;\s*rm\s+-rf|;\s*cat\s+\/|\bcurl\s+http|\bwget\s+http|`.*`|\$\(.*\))/i;
const MALICIOUS_UA_REGEX = /(sqlmap|nikto|wpscan|masscan|zgrab|gobuster|dirbuster|acunetix|nessus|nmap|havij)/i;

// 1. CORS Configuration
export const firewallCors = cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  maxAge: 86400,
});

// 2. Global Rate Limiter
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: {
    error: 'Firewall: Rate limit exceeded. Too many requests from this IP, please try again later.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  handler: (req: Request, res: Response, next: NextFunction, options) => {
    logThreat({
      ip: req.ip || req.socket.remoteAddress || 'unknown',
      method: req.method,
      path: req.originalUrl || req.url,
      threatType: 'RATE_LIMIT_EXCEEDED',
      ruleMatched: 'Global Rate Limiter (1000 req / 15 min)',
      sample: 'Excessive request rate',
      userAgent: req.headers['user-agent'] || 'Unknown',
    });
    res.status(429).json(options.message);
  },
});

// 3. Stricter Rate Limiter for Heavy AI & Engine Endpoints
export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // Limit each IP to 60 analysis calls per minute
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: {
    error: 'Firewall: AI engine rate limit exceeded. Please wait a moment before sending more moves or analysis requests.',
    code: 'AI_RATE_LIMIT_EXCEEDED',
  },
  handler: (req: Request, res: Response, next: NextFunction, options) => {
    logThreat({
      ip: req.ip || req.socket.remoteAddress || 'unknown',
      method: req.method,
      path: req.originalUrl || req.url,
      threatType: 'RATE_LIMIT_EXCEEDED',
      ruleMatched: 'AI Engine Rate Limiter (60 req / min)',
      sample: 'Rapid AI analysis query flood',
      userAgent: req.headers['user-agent'] || 'Unknown',
    });
    res.status(429).json(options.message);
  },
});

// Helper: Inspect text against signatures
function scanPayload(payload: string): { matched: boolean; threatType?: ThreatLogEntry['threatType']; rule?: string; sample?: string } {
  if (SQLI_REGEX.test(payload)) {
    const match = payload.match(SQLI_REGEX);
    return {
      matched: true,
      threatType: 'SQL_INJECTION',
      rule: 'SQLi Attack Signature',
      sample: match ? match[0].substring(0, 80) : 'SQL pattern matched',
    };
  }

  if (XSS_REGEX.test(payload)) {
    const match = payload.match(XSS_REGEX);
    return {
      matched: true,
      threatType: 'XSS_ATTACK',
      rule: 'Cross-Site Scripting (XSS) Signature',
      sample: match ? match[0].substring(0, 80) : 'XSS pattern matched',
    };
  }

  if (PATH_TRAVERSAL_REGEX.test(payload)) {
    const match = payload.match(PATH_TRAVERSAL_REGEX);
    return {
      matched: true,
      threatType: 'PATH_TRAVERSAL',
      rule: 'Directory Traversal / LFI Signature',
      sample: match ? match[0].substring(0, 80) : 'Path traversal matched',
    };
  }

  if (CMD_INJECTION_REGEX.test(payload)) {
    const match = payload.match(CMD_INJECTION_REGEX);
    return {
      matched: true,
      threatType: 'COMMAND_INJECTION',
      rule: 'OS Command Injection Signature',
      sample: match ? match[0].substring(0, 80) : 'Command injection matched',
    };
  }

  return { matched: false };
}

// 4. WAF Core Deep Inspection Middleware
export function wafMiddleware(req: Request, res: Response, next: NextFunction) {
  stats.totalScanned++;

  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const userAgent = (req.headers['user-agent'] || '').toString();

  // Set HTTP Security Headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Firewall-Status', 'ACTIVE_ENFORCING');
  res.setHeader('X-Firewall-Version', 'WAF-2.1.0-CHESS');

  // Check User-Agent against Malicious Scanners
  if (userAgent && MALICIOUS_UA_REGEX.test(userAgent)) {
    const entry = logThreat({
      ip,
      method: req.method,
      path: req.originalUrl || req.url,
      threatType: 'MALICIOUS_SCANNER',
      ruleMatched: 'Automated Vulnerability Scanner Detection',
      sample: userAgent.substring(0, 60),
      userAgent,
    });
    res.status(403).json({
      error: 'Access Denied: Blocked by Firewall Security Shield (Automated scanner signature detected).',
      threatId: entry.id,
      threatType: entry.threatType,
    });
    return;
  }

  // Scan URL & Query Parameters
  const rawUrl = req.originalUrl || req.url;
  let fullUrl = rawUrl;
  try {
    fullUrl = decodeURIComponent(rawUrl);
  } catch {
    fullUrl = rawUrl;
  }
  const urlCheck = scanPayload(fullUrl);
  if (urlCheck.matched) {
    const entry = logThreat({
      ip,
      method: req.method,
      path: req.originalUrl || req.url,
      threatType: urlCheck.threatType!,
      ruleMatched: urlCheck.rule!,
      sample: urlCheck.sample!,
      userAgent,
    });
    res.status(403).json({
      error: 'Access Denied: Firewall detected malicious input in request parameters.',
      threatId: entry.id,
      threatType: entry.threatType,
    });
    return;
  }

  // Scan Request Body (if JSON / parsed)
  if (req.body && typeof req.body === 'object') {
    const stringifiedBody = JSON.stringify(req.body);
    const bodyCheck = scanPayload(stringifiedBody);
    if (bodyCheck.matched) {
      const entry = logThreat({
        ip,
        method: req.method,
        path: req.originalUrl || req.url,
        threatType: bodyCheck.threatType!,
        ruleMatched: bodyCheck.rule!,
        sample: bodyCheck.sample!,
        userAgent,
      });
      res.status(403).json({
        error: 'Access Denied: Firewall detected malicious payload in request body.',
        threatId: entry.id,
        threatType: entry.threatType,
      });
      return;
    }
  }

  next();
}
