import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  Trash2, 
  Copy, 
  Check, 
  Download, 
  Maximize2, 
  Minimize2, 
  Filter, 
  ArrowDown,
  Lock,
  Unlock,
  Radio
} from 'lucide-react';
import { LogMessage } from '../types';

interface TerminalLogsProps {
  logs: LogMessage[];
  onClear: () => void;
}

export const TerminalLogs: React.FC<TerminalLogsProps> = ({ logs, onClear }) => {
  const [copied, setCopied] = useState(false);
  const [filterLevel, setFilterLevel] = useState<'all' | 'command' | 'error' | 'success'>('all');
  const [autoScroll, setAutoScroll] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when new logs arrive if enabled
  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const handleCopy = () => {
    const text = logs.map(l => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.text}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = logs.map(l => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.text}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dockercreatorpro-logs-${Date.now()}.log`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredLogs = logs.filter(l => {
    if (filterLevel === 'all') return true;
    return l.level === filterLevel;
  });

  return (
    <div 
      id="terminal-logs-container" 
      className={`bg-[#050811]/95 border border-indigo-500/25 rounded-2xl overflow-hidden shadow-2xl cinematic-glow cinematic-rim-light transition-all duration-300 flex flex-col relative ${
        isExpanded ? 'h-[500px]' : 'h-72'
      }`}
    >
      {/* Sci-Fi HUD Corner Brackets */}
      <div className="hud-corner hud-corner-tl" />
      <div className="hud-corner hud-corner-tr" />
      <div className="hud-corner hud-corner-bl" />
      <div className="hud-corner hud-corner-br" />

      {/* Terminal Title Bar */}
      <div className="bg-[#090e1c] px-4 py-2.5 border-b border-indigo-500/20 flex items-center justify-between select-none relative z-10">
        
        {/* Left Status & OS Dots */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block shadow-sm shadow-rose-500/40" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block shadow-sm shadow-amber-500/40" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block shadow-sm shadow-emerald-500/40" />
          </div>

          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-xs font-mono font-bold text-slate-200">
              Terminale Integrato Comandi & Log Real-Time
            </span>
            <span className="text-[10px] px-2 py-0.2 rounded-full bg-indigo-500/15 text-indigo-300 font-mono border border-indigo-500/30">
              {logs.length} eventi
            </span>
          </div>
        </div>

        {/* Right Toolbar Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs">
          
          {/* Filter Dropdown */}
          <div className="flex items-center gap-1 bg-[#0d1424] px-2 py-1 rounded-lg border border-slate-800 text-[11px] text-slate-400">
            <Filter className="w-3 h-3 text-cyan-400" />
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as any)}
              className="bg-transparent text-slate-300 focus:outline-none cursor-pointer text-[11px]"
            >
              <option value="all">Tutti i log</option>
              <option value="command">Solo comandi ($)</option>
              <option value="error">Solo errori</option>
              <option value="success">Solo successi</option>
            </select>
          </div>

          {/* Auto Scroll Toggle */}
          <button
            type="button"
            onClick={() => setAutoScroll(!autoScroll)}
            className={`p-1.5 rounded-lg hover:bg-slate-800/80 transition ${
              autoScroll ? 'text-cyan-400 bg-cyan-500/10' : 'text-slate-500'
            }`}
            title={autoScroll ? 'Auto-scroll attivo' : 'Auto-scroll in pausa'}
          >
            {autoScroll ? <ArrowDown className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          </button>

          {/* Copy Logs */}
          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-lg hover:bg-slate-800/80 text-slate-400 hover:text-white transition"
            title="Copia tutti i log"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Download Logs */}
          <button
            type="button"
            onClick={handleDownload}
            className="p-1.5 rounded-lg hover:bg-slate-800/80 text-slate-400 hover:text-white transition"
            title="Scarica log (.log)"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Clear Logs */}
          <button
            type="button"
            onClick={onClear}
            className="p-1.5 rounded-lg hover:bg-slate-800/80 text-slate-400 hover:text-rose-400 transition"
            title="Svuota terminale"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Expand Toggle */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg hover:bg-slate-800/80 text-slate-400 hover:text-white transition"
            title={isExpanded ? 'Riduci altezza' : 'Espandi terminale'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

        </div>

      </div>

      {/* Terminal Screen & Logs Feed */}
      <div 
        id="terminal-output-feed"
        className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-1.5 bg-[#03060d] text-slate-300 select-text leading-relaxed relative"
      >
        {filteredLogs.length === 0 ? (
          <div className="text-slate-600 italic py-4 flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-cyan-500/50 animate-pulse" />
            In attesa di esecuzione comandi... I log di compilazione, esportazione .tar e deploy SSH appariranno qui.
          </div>
        ) : (
          filteredLogs.map((log) => {
            let badgeClass = 'text-slate-400';
            let textClass = 'text-slate-300';
            let prefix = '•';

            if (log.level === 'command') {
              badgeClass = 'text-cyan-400 font-bold';
              textClass = 'text-cyan-200 font-semibold';
              prefix = '$';
            } else if (log.level === 'success') {
              badgeClass = 'text-emerald-400 font-bold';
              textClass = 'text-emerald-300';
              prefix = '✓';
            } else if (log.level === 'error') {
              badgeClass = 'text-rose-400 font-bold';
              textClass = 'text-rose-300';
              prefix = '✗';
            } else if (log.level === 'warn') {
              badgeClass = 'text-amber-400 font-bold';
              textClass = 'text-amber-300';
              prefix = '!';
            }

            return (
              <div key={log.id} className="flex items-start gap-2.5 hover:bg-slate-900/60 py-0.5 px-1.5 rounded transition-colors">
                <span className="text-[10px] text-slate-500 select-none shrink-0 font-mono">
                  [{log.timestamp}]
                </span>
                <span className={`shrink-0 font-bold select-none ${badgeClass}`}>
                  {prefix}
                </span>
                <span className={`break-all ${textClass}`}>
                  {log.text}
                </span>
              </div>
            );
          })
        )}
        <div ref={logsEndRef} />
      </div>

      {/* Terminal Footer Prompt hint */}
      <div className="bg-[#070b16] px-4 py-1.5 border-t border-slate-900 text-[10px] text-slate-500 font-mono flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          Docker Engine CLI / OpenSSH / CasaOS Daemon API
        </span>
        <span className="text-cyan-400/80 font-bold">TERMINALE ATTIVO // LIVE</span>
      </div>

    </div>
  );
};
