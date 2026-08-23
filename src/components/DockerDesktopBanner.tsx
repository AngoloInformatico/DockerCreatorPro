import React from 'react';
import { 
  CheckCircle2, 
  AlertOctagon, 
  RefreshCw, 
  Cpu, 
  HardDrive, 
  Layers, 
  Play, 
  Terminal,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { DockerDesktopStatus } from '../types';

interface DockerDesktopBannerProps {
  status: DockerDesktopStatus | null;
  loading: boolean;
  onRefresh: () => void;
  onSimulateToggle: () => void;
}

export const DockerDesktopBanner: React.FC<DockerDesktopBannerProps> = ({
  status,
  loading,
  onRefresh,
  onSimulateToggle,
}) => {
  const isRunning = status?.isRunning ?? true;

  return (
    <div id="docker-desktop-banner" className="bg-slate-900/80 border-b border-slate-800 px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
        
        {/* Left Status */}
        <div className="flex items-center gap-3">
          <div className={`p-1.5 rounded-md flex items-center justify-center ${
            isRunning ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            {isRunning ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertOctagon className="w-4 h-4" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-200">
                Controllo Ambiente Windows 10/11:
              </span>
              <span className={`px-2 py-0.5 rounded font-medium ${
                isRunning 
                  ? 'bg-emerald-500/20 text-emerald-300' 
                  : 'bg-rose-500/20 text-rose-300'
              }`}>
                {isRunning ? 'Docker Desktop in esecuzione' : 'ATTENZIONE: Docker Desktop non avviato'}
              </span>
            </div>
            <p className="text-slate-400 text-[11px]">
              {isRunning 
                ? 'Motore Docker pronto per compilare immagini locali ed esportare il pacchetto .tar per ZimaOS.'
                : 'Avvia Docker Desktop per completare la compilazione locale. Se usi un host remoto, puoi comunque configurare il flusso.'}
            </p>
          </div>
        </div>

        {/* Right Info Chips & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto justify-between md:justify-end">
          {isRunning && (
            <>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700/60 font-mono text-[11px]">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>WSL2: {status?.wsl2Active ? 'Attivo' : 'Hyper-V'}</span>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700/60 font-mono text-[11px]">
                <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
                <span>RAM: {status?.memoryAllocatedMb || 4096} MB</span>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700/60 font-mono text-[11px]">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>Immagini: {status?.imagesCount || 14}</span>
              </div>
            </>
          )}

          <div className="flex items-center gap-1.5">
            <button
              id="btn-recheck-docker-engine"
              onClick={onRefresh}
              disabled={loading}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
              title="Riesegui diagnosi Docker Desktop"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span>Verifica</span>
            </button>

            <button
              id="btn-toggle-docker-mock"
              onClick={onSimulateToggle}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800/80 hover:bg-slate-700/80 text-slate-400 hover:text-slate-200 border border-slate-700/40 transition text-[10px]"
              title="Simula avvio/arresto per test"
            >
              <Play className="w-2.5 h-2.5" />
              <span>Test Stato</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
