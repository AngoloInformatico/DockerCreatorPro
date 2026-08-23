import React from 'react';
import { 
  Trash2, 
  ArrowRight, 
  Loader2, 
  Sparkles, 
  Sliders, 
  AlertTriangle, 
  RotateCw, 
  ShieldAlert, 
  Check, 
  Flame, 
  HardDriveDownload,
  Server,
  Layers,
  LayoutGrid,
  FileCode2,
  HardDrive,
  Activity,
  Radio
} from 'lucide-react';
import { GuidedStep, AppSettings } from '../types';

interface TeardownPipelineCardProps {
  steps: GuidedStep[];
  currentStepIndex: number;
  isRunning: boolean;
  isAllCompleted: boolean;
  settings: AppSettings;
  onExecuteStep: (stepIndex: number) => void;
  onExecuteAll: () => void;
  onReset: () => void;
  onOpenSettings: () => void;
  autoMode: boolean;
  onToggleAutoMode: () => void;
  onSwitchToDeploy: () => void;
}

export const TeardownPipelineCard: React.FC<TeardownPipelineCardProps> = ({
  steps,
  currentStepIndex,
  isRunning,
  isAllCompleted,
  settings,
  onExecuteStep,
  onExecuteAll,
  onReset,
  onOpenSettings,
  autoMode,
  onToggleAutoMode,
  onSwitchToDeploy,
}) => {
  const activeStep = steps[currentStepIndex] || steps[0];
  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  const handleMainButtonClick = () => {
    if (isAllCompleted) {
      onSwitchToDeploy();
      return;
    }
    if (autoMode) {
      onExecuteAll();
    } else {
      onExecuteStep(currentStepIndex);
    }
  };

  const getStepIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Server className="w-3.5 h-3.5" />;
      case 1:
        return <Layers className="w-3.5 h-3.5" />;
      case 2:
        return <LayoutGrid className="w-3.5 h-3.5" />;
      case 3:
        return <FileCode2 className="w-3.5 h-3.5" />;
      case 4:
        return <HardDrive className="w-3.5 h-3.5" />;
      default:
        return <Trash2 className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="w-full bg-[#120b13]/95 border border-rose-950/80 rounded-2xl p-3.5 sm:p-4 shadow-2xl relative overflow-hidden cinematic-glow-rose cinematic-rim-light-rose backdrop-blur-xl transition-all duration-300">
      
      {/* Sci-Fi HUD Corner Brackets */}
      <div className="hud-corner hud-corner-rose-tl" />
      <div className="hud-corner hud-corner-rose-tr" />
      <div className="hud-corner hud-corner-rose-bl" />
      <div className="hud-corner hud-corner-rose-br" />

      {/* Subtle background warning glow */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 cinematic-grid opacity-20 pointer-events-none" />

      {/* Top Header Compact with Telemetry info */}
      <div className="flex items-center justify-between mb-2.5 gap-2 flex-wrap relative z-10">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold tracking-widest text-rose-400 uppercase font-mono flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
              DISINSTALLAZIONE TOTALE REMOTA &bull; ZIMAOS (5 PASSAGGI)
            </span>
            <span className="text-[10px] px-2 py-0.2 rounded-full bg-rose-500/20 text-rose-300 font-mono border border-rose-500/30 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              {completedCount}/{steps.length} ({progressPercent}%)
            </span>
            <span className="hidden sm:inline-flex text-[9px] font-mono text-rose-400/80 bg-rose-950/40 border border-rose-500/20 px-1.5 py-0.2 rounded">
              TARGET // REMOTE ONLY
            </span>
          </div>

          <h1 className="text-base sm:text-lg font-extrabold text-white tracking-tight mt-0.5">
            {isAllCompleted ? (
              <span className="text-emerald-400 font-black">Pulizia & Disinstallazione Remota Completata! ✨</span>
            ) : isRunning ? (
              <span className="text-rose-300 animate-pulse font-extrabold">Eliminazione in corso su ZimaOS: Fase {currentStepIndex + 1}...</span>
            ) : (
              'Elimina Container, Immagine, File .TAR e Icona Dashboard da ZimaOS'
            )}
          </h1>
        </div>

        {/* Action Badges */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAutoMode}
            className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border shadow-sm ${
              autoMode
                ? 'bg-gradient-to-r from-rose-700 to-rose-800 text-white border-rose-400/50 shadow-rose-500/20 ring-1 ring-rose-400/30'
                : 'bg-[#221318] text-slate-300 border-slate-700/60 hover:bg-[#2e1921]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-rose-300" />
            {autoMode ? 'Auto Purge' : 'Manuale'}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="h-8 w-8 rounded-lg bg-[#221318] border border-slate-700/60 text-slate-300 hover:text-white hover:bg-[#2e1921] transition flex items-center justify-center shadow-sm hover:border-rose-500/40"
            title="Apri Impostazioni"
          >
            <Sliders className="w-3.5 h-3.5 text-rose-400" />
          </button>
        </div>
      </div>

      {/* Progress Bar Ribbon */}
      <div className="relative z-10 w-full bg-slate-900/90 rounded-full h-1.5 mb-2.5 overflow-hidden border border-slate-800 shadow-inner">
        <div 
          className="h-full bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400 transition-all duration-500 rounded-full shadow-lg relative"
          style={{ width: `${progressPercent}%` }}
        >
          {isRunning && (
            <div className="absolute right-0 top-0 bottom-0 w-3 bg-white blur-[1px] animate-pulse" />
          )}
        </div>
      </div>

      {/* Timeline Steps List (5 Remote Steps on ZimaOS) */}
      <div className="relative space-y-1 sm:space-y-1.5 my-2 z-10">
        
        {/* Continuous background line */}
        <div className="absolute left-[15px] top-3 bottom-3 w-0.5 bg-rose-950/80 -z-0" />

        {steps.map((step, idx) => {
          const isCurrent = idx === currentStepIndex && !isAllCompleted;
          const isDone = step.status === 'completed';
          const isStepRunning = step.status === 'running' || (isRunning && isCurrent);
          const isError = step.status === 'error';

          return (
            <div 
              key={step.id} 
              className={`relative z-10 flex items-center gap-3 px-2.5 py-1.5 rounded-xl transition-all ${
                isCurrent
                  ? 'bg-rose-950/50 border border-rose-600/50 shadow-md shadow-rose-950/60 ring-1 ring-rose-500/30'
                  : isDone
                  ? 'bg-[#180f14]/40 border border-emerald-500/20'
                  : 'hover:bg-slate-900/20 border border-transparent'
              }`}
            >
              
              {/* Step Circle Indicator */}
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 transition-all duration-200 ${
                  isDone
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/40 font-black'
                    : isCurrent
                    ? 'bg-gradient-to-tr from-rose-600 to-orange-500 text-white ring-2 ring-rose-500/40 shadow-lg shadow-rose-600/50 scale-105'
                    : isError
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-[#1b1016] border border-rose-900/60 text-rose-700'
                }`}
              >
                {isStepRunning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                ) : isDone ? (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                ) : isCurrent ? (
                  <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : isError ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>

              {/* Step Content */}
              <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`p-1 rounded shrink-0 ${
                    isDone ? 'text-emerald-400 bg-emerald-500/10' : isCurrent ? 'text-rose-300 bg-rose-500/15 ring-1 ring-rose-500/30' : 'text-slate-500 bg-slate-800/40'
                  }`}>
                    {getStepIcon(idx)}
                  </span>

                  <div className="min-w-0 truncate">
                    <span
                      className={`text-xs font-bold transition-colors ${
                        isDone ? 'text-white' : isCurrent ? 'text-rose-200 font-extrabold' : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className={`hidden md:inline ml-2 text-[11px] truncate ${
                      isDone ? 'text-slate-400' : isCurrent ? 'text-rose-200/90 font-medium' : 'text-slate-500'
                    }`}>
                      — {step.detail || step.description}
                    </span>
                  </div>
                </div>

                {step.executionTime && (
                  <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-500/15 px-1.5 py-0.2 rounded border border-rose-500/30 shrink-0">
                    {step.executionTime}
                  </span>
                )}
              </div>

            </div>
          );
        })}

      </div>

      {/* Visual Live Status Compact Bar */}
      <div className="my-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#170c12] to-[#12080d] border border-rose-900/50 flex items-center justify-between gap-2.5 shadow-inner relative overflow-hidden">
        
        <div className="flex items-center gap-2.5 min-w-0 relative z-10">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
            isAllCompleted 
              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-sm shadow-emerald-500/20' 
              : isRunning 
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 animate-pulse ring-1 ring-rose-400/30'
              : 'bg-slate-800/60 border-slate-700 text-slate-400'
          }`}>
            <Activity className="w-3.5 h-3.5" />
          </div>

          <div className="min-w-0 truncate text-xs">
            <span className="font-semibold text-white truncate">
              {isAllCompleted 
                ? `Container, immagine, archivio .tar e icona Desktop di "${settings.appName}" eliminati con successo da ZimaOS`
                : isRunning
                ? `Fase ${currentStepIndex + 1} attiva: ${steps[currentStepIndex]?.title || 'Pulizia...'}`
                : `Target ZimaOS: ${settings.zimaUser}@${settings.zimaHost} (Nessun file locale toccato)`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] relative z-10">
          <span className={`w-2 h-2 rounded-full ${isAllCompleted ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : isRunning ? 'bg-rose-400 animate-ping' : 'bg-slate-600'}`} />
          <span className="text-slate-300 font-semibold hidden sm:inline">
            {isAllCompleted ? 'Pulito' : isRunning ? 'In esecuzione' : 'Pronto'}
          </span>
        </div>
      </div>

      {/* Main Action Button */}
      <div className="mt-2 relative z-10">
        {isAllCompleted ? (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={onSwitchToDeploy}
              className="sm:col-span-3 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black text-xs sm:text-sm tracking-wide uppercase shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <HardDriveDownload className="w-4 h-4" />
              RICREA DA ZERO CON 1-CLICK
            </button>

            <button
              type="button"
              onClick={onReset}
              className="sm:col-span-1 py-2.5 px-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-medium text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Ripeti
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={isRunning}
            onClick={handleMainButtonClick}
            className={`w-full py-2.5 sm:py-3 px-4 rounded-xl font-extrabold text-xs sm:text-sm tracking-wide uppercase transition-all flex items-center justify-center gap-2 shadow-2xl cursor-pointer disabled:opacity-60 ${
              isRunning
                ? 'bg-rose-700 text-white animate-pulse'
                : 'bg-gradient-to-r from-rose-600 via-rose-500 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white shadow-rose-600/40 hover:shadow-orange-500/30'
            }`}
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>ELIMINAZIONE IN CORSO: {activeStep?.title || 'PROCESSO'}...</span>
              </>
            ) : autoMode ? (
              <>
                <Trash2 className="w-4 h-4" />
                <span>AVVIA ELIMINAZIONE TOTALE IN 1-CLICK SU ZIMAOS (5 PASSI)</span>
              </>
            ) : (
              <>
                <ArrowRight className="w-4 h-4" />
                <span>CONTINUA: {activeStep?.title.replace(/^\d+\.\s*/, '').toUpperCase() || 'ELIMINA'}</span>
              </>
            )}
          </button>
        )}
      </div>

    </div>
  );
};
