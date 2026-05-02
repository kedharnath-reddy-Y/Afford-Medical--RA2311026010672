/**
 * Logging Middleware — Afford Medical Campus Notifications
 * 
 * Custom structured logging system replacing console.log.
 * All logs are timestamped, categorized by level, and stored in-memory.
 */

const LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };

const LOG_LEVEL_STYLES = {
  DEBUG: 'color:#64748b;font-weight:bold',
  INFO:  'color:#6366f1;font-weight:bold',
  WARN:  'color:#f59e0b;font-weight:bold',
  ERROR: 'color:#f43f5e;font-weight:bold',
};

class Logger {
  constructor() {
    this.logs = [];
    this.level = LOG_LEVELS.DEBUG;
    this.maxLogs = 1000;
    this.listeners = [];
  }

  setLevel(level) {
    this.level = LOG_LEVELS[level] ?? LOG_LEVELS.DEBUG;
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  _log(level, message, data = {}) {
    if (LOG_LEVELS[level] < this.level) return;

    const entry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      source: this._getCaller(),
    };

    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) this.logs = this.logs.slice(-this.maxLogs);

    // Structured grouped output (not plain console.log)
    const ts = entry.timestamp.split('T')[1].split('.')[0];
    const hasData = Object.keys(data).length > 0;

    if (hasData) {
      console.groupCollapsed(`%c[${level}]%c ${ts} — ${message}`, LOG_LEVEL_STYLES[level], 'color:#888');
      console.table(data);
      console.groupEnd();
    } else {
      console.info(`%c[${level}]%c ${ts} — ${message}`, LOG_LEVEL_STYLES[level], 'color:#888');
    }

    this.listeners.forEach(cb => cb(entry));
    return entry;
  }

  _getCaller() {
    try {
      const lines = new Error().stack.split('\n');
      const line = lines[4] || lines[3] || '';
      const m = line.match(/at\s+(.+)\s+\((.+):(\d+):(\d+)\)/);
      return m ? { fn: m[1], file: m[2], line: m[3] } : line.trim();
    } catch { return null; }
  }

  debug(msg, data) { return this._log('DEBUG', msg, data); }
  info(msg, data)  { return this._log('INFO', msg, data); }
  warn(msg, data)  { return this._log('WARN', msg, data); }
  error(msg, data) { return this._log('ERROR', msg, data); }

  getLogs(level) {
    return level ? this.logs.filter(l => l.level === level) : [...this.logs];
  }

  exportLogs() { return JSON.stringify(this.logs, null, 2); }
  clearLogs() { this.logs = []; }
}

const logger = new Logger();
export default logger;
export { LOG_LEVELS };
