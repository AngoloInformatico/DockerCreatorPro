import React from 'react';
import appIcon from '../assets/icon.png';
import { 
  Settings, 
  Terminal, 
  RefreshCw,
  FileCode2,
  Trash2,
  Rocket,
  ShieldCheck,
  Radio
} from 'lucide-react';
import { DockerDesktopStatus, AppSettings } from '../types';

interface SlimHeaderProps {
  dockerStatus: DockerDesktopStatus | null;
  checkingDocker: boolean;
  onRefreshDocker: () => void;
  onOpenSettings: () => void;
  showTerminal: boolean;
  onToggleTerminal: () => void;
  settings: AppSettings;
  onOpenGeneraExe: () => void;
  pageMode: 'deploy' | 'teardown';
  onSelectPageMode: (mode: 'deploy' | 'teardown') => void;
}

export const SlimHeader: React.FC<SlimHeaderProps> = ({
  dockerStatus,
  checkingDocker,
  onRefreshDocker,
  onOpenSettings,
  showTerminal,
  onToggleTerminal,
  settings,
  onOpenGeneraExe,
  pageMode,
  onSelectPageMode,
}) => {
  const isDeploy = pageMode === 'deploy';

  return (
    <header className="border-b border-indigo-950/80 bg-[#050812]/95 backdrop-blur-xl sticky top-0 z-40 shadow-2xl shadow-black/80">
      
      {/* Top Cinematic Anamorphic Light Beam */}
      <div className={`h-[2px] w-full transition-all duration-500 ${
        isDeploy
          ? 'bg-gradient-to-r from-transparent via-cyan-400 via-indigo-500 to-transparent opacity-90'
          : 'bg-gradient-to-r from-transparent via-rose-500 via-orange-400 to-transparent opacity-90'
      }`} />

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        
        {/* Left Side: Brand Logo & Segmented Mode Switcher */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl p-0.5 shadow-lg transition-all overflow-hidden animate-float ${
              isDeploy
                ? 'bg-gradient-to-tr from-indigo-500 via-cyan-400 to-indigo-600 shadow-indigo-500/30'
                : 'bg-gradient-to-tr from-rose-500 via-amber-400 to-rose-600 shadow-rose-500/30'
            }`}>
              <div className="w-full h-full bg-[#080d1a] rounded-[9px] flex items-center justify-center overflow-hidden">
                <img 
                  src={appIcon} 
                  alt="DockerCreatorPro Icon" 
                  className="w-full h-full object-cover rounded-[8px]"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white flex items-center drop-shadow-sm">
                  DockerCreatorPro
                </span>
                <span className={`hidden md:inline-flex text-[9px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                  isDeploy
                    ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30 shadow-sm shadow-indigo-500/10'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/30 shadow-sm shadow-rose-500/10'
                }`}>
                  {isDeploy ? 'CASAOS / ZIMAOS' : 'PURGE MODE'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono hidden xl:block -mt-0.5">
                Target: <span className="text-cyan-300 font-semibold">{settings.zimaUser}@{settings.zimaHost}</span> &bull; {settings.appName}
              </p>
            </div>
          </div>

          {/* Mode Switcher Segmented Control with Cinematic Glow */}
          <div className="flex items-center bg-[#090e1c] p-0.5 rounded-xl border border-slate-800/90 shadow-inner h-9">
            <button
              type="button"
              onClick={() => onSelectPageMode('deploy')}
              className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isDeploy
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/40 border border-indigo-400/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Rocket className="w-3.5 h-3.5 text-cyan-300" />
              <span>Deploy</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectPageMode('teardown')}
              className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                !isDeploy
                  ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-md shadow-rose-600/40 border border-rose-400/40'
                  : 'text-slate-400 hover:text-rose-300 hover:bg-slate-800/40'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-300" />
              <span className="hidden sm:inline">Elimina Totale</span>
              <span className="sm:hidden">Elimina</span>
            </button>
          </div>
        </div>

        {/* Center / Right Control Cluster: All Perfectly Sized h-9 Buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          
          {/* Status Indicator: Docker Engine with glowing pulse */}
          <button 
            type="button"
            onClick={onRefreshDocker}
            className="h-9 px-3 rounded-xl bg-[#090e1c] border border-slate-800/90 text-xs font-medium text-slate-300 hover:text-white hover:border-indigo-500/40 hover:bg-[#0e162b] transition flex items-center gap-2 shadow-sm cursor-pointer"
            title="Clicca per verificare lo stato di Docker Desktop"
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${dockerStatus?.isRunning ? 'bg-emerald-400 shadow-sm shadow-emerald-400/60 animate-pulse' : 'bg-rose-400'}`} />
            <span className="hidden lg:inline font-mono">Docker: {dockerStatus?.isRunning ? 'Attivo' : 'Offline'}</span>
            <span className="lg:hidden font-mono">Docker</span>
            <RefreshCw className={`w-3 h-3 text-slate-500 transition-transform ${checkingDocker ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          {/* Target Host Badge Button */}
          <button 
            type="button"
            onClick={onOpenSettings}
            className="hidden md:flex h-9 px-3 rounded-xl bg-[#090e1c] border border-slate-800/90 text-xs font-mono text-slate-300 hover:text-white hover:border-indigo-500/40 hover:bg-[#0e162b] transition items-center gap-2 shadow-sm cursor-pointer"
            title="Target ZimaOS configurato (clicca per modificare)"
          >
            <Radio className="w-3.5 h-3.5 text-cyan-400 shrink-0 animate-pulse" />
            <span className="truncate max-w-[130px] font-semibold">{settings.zimaHost}</span>
          </button>

          {/* Genera .EXE Standalone Button */}
          <button
            type="button"
            onClick={onOpenGeneraExe}
            className="h-9 px-3 sm:px-3.5 rounded-xl bg-[#090e1c] hover:bg-[#0e162b] border border-slate-800/90 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 text-xs font-semibold transition flex items-center gap-2 shadow-sm cursor-pointer"
            title="Crea eseguibile standalone .EXE per Windows"
          >
            <FileCode2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="hidden sm:inline">Genera .EXE</span>
          </button>

          {/* Terminal Logs Toggle Button */}
          <button
            type="button"
            onClick={onToggleTerminal}
            className={`h-9 px-3 sm:px-3.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 shadow-sm cursor-pointer ${
              showTerminal
                ? 'bg-indigo-600/20 text-indigo-200 border border-indigo-500/50 shadow-indigo-500/15 ring-1 ring-cyan-500/20'
                : 'bg-[#090e1c] hover:bg-[#0e162b] text-slate-300 hover:text-white border border-slate-800/90 hover:border-indigo-500/40'
            }`}
            title="Mostra / Nascondi console terminale log"
          >
            <Terminal className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="hidden sm:inline">Terminale Log</span>
          </button>

          {/* Impostazioni Button (Matching Height & Harmonized Styling) */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="h-9 px-3.5 sm:px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-bold border border-indigo-400/40 shadow-md shadow-indigo-600/30 transition-all flex items-center gap-2 cursor-pointer hover:shadow-indigo-500/50 hover:-translate-y-0.5 active:translate-y-0"
            title="Apri pannello Impostazioni e Configurazione"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
            <span>Impostazioni</span>
          </button>

        </div>

      </div>
    </header>
  );
};
