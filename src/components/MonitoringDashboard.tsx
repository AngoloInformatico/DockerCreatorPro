import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Activity, 
  Cpu, 
  HardDrive, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Play, 
  Square, 
  RotateCw, 
  ExternalLink, 
  Trash2, 
  Terminal, 
  Layers, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { ContainerMetrics } from '../types';

interface MonitoringDashboardProps {
  onRebuild: (containerName: string) => void;
  onLog: (level: 'info' | 'warn' | 'error' | 'success' | 'command', text: string) => void;
}

export const MonitoringDashboard: React.FC<MonitoringDashboardProps> = ({ onRebuild, onLog }) => {
  const [containers, setContainers] = useState<ContainerMetrics[]>([]);
  const [selectedContainer, setSelectedContainer] = useState<string>('');
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  // Poll metrics every 3 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/containers/metrics');
        const data = await res.json();
        if (data.containers) {
          setContainers(data.containers);
        }
      } catch (e) {}
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = async (id: string, action: 'restart' | 'stop' | 'delete') => {
    setLoadingAction(`${id}-${action}`);
    onLog('command', `ssh zimaos "docker ${action === 'restart' ? 'restart' : action === 'stop' ? 'stop' : 'rm -f'} ${id}"`);

    try {
      const res = await fetch('/api/containers/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (data.success) {
        onLog('success', `Azione "${action}" eseguita sul container ${id}`);
        // refresh list
        const metricsRes = await fetch('/api/containers/metrics');
        const metricsData = await metricsRes.json();
        if (metricsData.containers) setContainers(metricsData.containers);
      }
    } catch (e) {
      onLog('error', `Errore durante azione ${action}`);
    } finally {
      setLoadingAction(null);
    }
  };

  const active = containers.find(c => c.id === selectedContainer) || containers[0];

  return (
    <div id="monitoring-dashboard-view" className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-cyan-400" />
            Dashboard di Monitoraggio Real-Time Container ZimaOS
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Supervisiona lo stato, il consumo di risorse CPU/RAM, il traffico di rete e i log in diretta dei container attivi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{containers.filter(c => c.status === 'running').length} Container Attivi</span>
          </div>
        </div>
      </div>

      {/* Grid of Containers & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left List of Containers */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Container Rilevati su ZimaOS
          </h3>

          {containers.map((c) => {
            const isSelected = selectedContainer === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedContainer(c.id)}
                className={`w-full p-4 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-slate-900 border-cyan-500/80 ring-1 ring-cyan-500/40 shadow-lg'
                    : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-slate-100 truncate">{c.name}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    c.status === 'running'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {c.status.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 font-mono">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    <span>CPU: {c.cpuPercent}%</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
                    <span>RAM: {c.memoryUsageMb} MB</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Active Container Live Metrics */}
        {active && (
          <div className="lg:col-span-2 space-y-4">
            
            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Utilizzo CPU</span>
                  <Cpu className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-xl font-bold font-mono text-cyan-300">
                  {active.cpuPercent}%
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Carico istantaneo</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Memoria RAM</span>
                  <HardDrive className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-xl font-bold font-mono text-indigo-300">
                  {active.memoryUsageMb} <span className="text-xs">MB</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Limite: {active.memoryLimitMb} MB</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Rete RX / TX</span>
                  <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-sm font-bold font-mono text-emerald-300">
                  {active.networkRxKb} KB / {active.networkTxKb} KB
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Traffico scambiato</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Tempo Uptime</span>
                  <Activity className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-lg font-bold font-mono text-amber-300">
                  {active.uptime}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Attivo senza interruzioni</div>
              </div>

            </div>

            {/* Quick Actions Panel */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-300">Azioni Container:</span>
                
                <button
                  type="button"
                  onClick={() => handleAction(active.id, 'restart')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  Riavvia
                </button>

                <button
                  type="button"
                  onClick={() => handleAction(active.id, 'stop')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition"
                >
                  <Square className="w-3.5 h-3.5" />
                  Arresta
                </button>

                <button
                  type="button"
                  onClick={() => handleAction(active.id, 'delete')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/50 text-rose-400 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Rimuovi
                </button>
              </div>

              <button
                type="button"
                onClick={() => onRebuild(active.name)}
                className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow transition"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Ricostruisci con Nuova Versione</span>
              </button>
            </div>

            {/* Container Live Logs Viewer */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
                <span className="font-mono text-slate-300 flex items-center gap-1.5 font-bold">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Log Applicazione & Output stdout:
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Stream continuo</span>
              </div>

              <div className="font-mono text-[11px] text-emerald-400 space-y-1 max-h-48 overflow-y-auto leading-relaxed py-1">
                {active.logs && active.logs.length > 0 ? (
                  active.logs.map((log, i) => (
                    <div key={i} className="hover:bg-slate-900/60 px-1 py-0.5 rounded">
                      {log}
                    </div>
                  ))
                ) : (
                  <div className="text-slate-500 italic">Nessun log recente registrato.</div>
                )}
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
