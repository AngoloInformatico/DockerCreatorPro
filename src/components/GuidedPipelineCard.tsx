import React from 'react';
import { 
  Check, 
  ArrowRight, 
  Loader2, 
  Play, 
  RotateCw, 
  ExternalLink, 
  Sparkles, 
  Sliders, 
  AlertTriangle,
  Zap,
  Activity,
  Layers,
  FileCode2,
  HardDrive,
  Share2,
  Server,
  LayoutGrid,
  Radio
} from 'lucide-react';
import { GuidedStep, AppSettings } from '../types';

interface GuidedPipelineCardProps {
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
  appUrl: string;
}

export const GuidedPipelineCard: React.FC<GuidedPipelineCardProps> = ({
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
  appUrl,
}) => {
  const activeStep = steps[currentStepIndex] || steps[0];
  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  const handleMainButtonClick = () => {
    if (isAllCompleted) {
      window.open(appUrl, '_blank');
      return;
    }
    if (autoMode) {
      onExecuteAll();
    } else {
      onExecuteStep(currentStepIndex);
    }
  };

  const getStepIcon = (stepId: number) => {
    switch (stepId) {
      case 1:
        return <FileCode2 className="w-3.5 h-3.5" />;
      case 2:
        return <Layers className="w-3.5 h-3.5" />;
      case 3:
        return <HardDrive className="w-3.5 h-3.5" />;
      case 4:
        return <Share2 className="w-3.5 h-3.5" />;
      case 5:
        return <Server className="w-3.5 h-3.5" />;
      case 6:
        return <LayoutGrid className="w-3.5 h-3.5" />;
      case 7:
        return <Activity className="w-3.5 h-3.5" />;
      default:
        return <Zap className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="w-full bg-[#0b101d]/95 border border-indigo-500/30 rounded-2xl p-3.5 sm:p-4 shadow-2xl relative overflow-hidden cinematic-glow cinematic-rim-light backdrop-blur-xl transition-all duration-300">
      
      {/* Sci-Fi HUD Corner Brackets */}
      <div className="hud-corner hud-corner-tl" />
      <div className="hud-corner hud-corner-tr" />
      <div className="hud-corner hud-corner-bl" />
      <div className="hud-corner hud-corner-br" />

      {/* Background cinematic atmosphere */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 cinematic-grid opacity-30 pointer-events-none" />

      {/* Top Header Compact with Telemetry Tag */}
      <div className="relative z-10 flex items-center justify-between mb-2.5 gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase font-mono flex items-center gap-1">
              <Zap className="w-3 h-3 text-cyan-400 fill-cyan-400" />
              PERCORSO GUIDATO &bull; 7 PASSAGGI
            </span>
            
            <span className="text-[10px] px-2 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 font-mono border border-indigo-500/30 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              {completedCount}/{steps.length} ({progressPercent}%)
            </span>

            <span className="hidden sm:inline-flex text-[9px] font-mono text-cyan-400/80 bg-cyan-950/40 border border-cyan-500/20 px-1.5 py-0.2 rounded">
              PIPELINE // ACTIVE
            </span>
          </div>

          <h1 className="text-base sm:text-lg font-black text-white tracking-tight mt-0.5 flex items-center gap-2">
            {isAllCompleted ? (
              <>
                <span className="text-emerald-300">Deploy & Verifica Completati con Successo!</span>
                <span>✨</span>
              </>
            ) : isRunning ? (
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-cyan-300 font-extrabold animate-pulse">
                Esecuzione in corso: Fase {currentStepIndex + 1}...
              </span>
            ) : (
              'Pipeline di Installazione Automatica'
            )}
          </h1>
        </div>

        {/* Action Badges on the right */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAutoMode}
            className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border shadow-sm ${
              autoMode
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white border-indigo-400/50 shadow-indigo-500/30 ring-1 ring-cyan-400/30'
                : 'bg-[#151c2d] text-slate-300 border-slate-700/60 hover:bg-[#1b2438]'
            }`}
          >
            <Sparkles className="w-3 h-3 text-cyan-300" />
            {autoMode ? '1-Click (Attivo)' : 'Manuale'}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="h-8 w-8 rounded-lg bg-[#151c2d] border border-slate-700/70 text-slate-300 hover:text-white hover:bg-[#1b2438] transition shadow-sm hover:border-indigo-500/50 flex items-center justify-center"
            title="Configura Impostazioni"
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
          </button>
        </div>
      </div>

      {/* Progress Bar Ribbon with Glowing Head */}
      <div className="relative z-10 w-full bg-slate-900/90 rounded-full h-1.5 mb-2.5 overflow-hidden border border-slate-800 shadow-inner">
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500 rounded-full shadow-lg relative"
          style={{ width: `${progressPercent}%` }}
        >
          {/* Glowing laser head on progress bar */}
          {isRunning && (
            <div className="absolute right-0 top-0 bottom-0 w-3 bg-white blur-[1px] animate-pulse" />
          )}
        </div>
      </div>

      {/* Timeline Steps List (7 Steps - Preserved & Perfectly Compact) */}
      <div className="relative space-y-1 sm:space-y-1.5 my-2 z-10">
        
        {/* Continuous background line */}
        <div className="absolute left-[15px] top-3 bottom-3 w-0.5 bg-slate-800/80 -z-0" />

        {steps.map((step, idx) => {
          const isCurrent = idx === currentStepIndex && !isAllCompleted;
          const isDone = step.status === 'completed';
          const isStepRunning = step.status === 'running' || (isRunning && isCurrent);
          const isError = step.status === 'error';

          return (
            <div 
              key={step.id} 
              className={`relative z-10 flex items-center gap-3 px-2.5 py-1.5 rounded-xl transition-all duration-200 ${
                isCurrent
                  ? 'bg-indigo-950/60 border border-indigo-500/60 shadow-lg shadow-indigo-950/70 ring-1 ring-cyan-500/30'
                  : isDone
                  ? 'bg-[#0e1628]/40 border border-emerald-500/20'
                  : 'hover:bg-slate-900/30 border border-transparent'
              }`}
            >
              
              {/* Step Circle Indicator with compact dimensions */}
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 transition-all duration-200 shadow-sm ${
                  isDone
                    ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/40 font-black'
                    : isCurrent
                    ? 'bg-gradient-to-tr from-indigo-600 to-cyan-400 text-white ring-2 ring-indigo-400/50 shadow-indigo-500/50 scale-105'
                    : isError
                    ? 'bg-rose-500 text-white'
                    : 'bg-[#141b2c] border border-slate-700/80 text-slate-400'
                }`}
              >
                {isStepRunning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                ) : isDone ? (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                ) : isCurrent ? (
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : isError ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <span>{step.id}</span>
                )}
              </div>

              {/* Step Content on single compact line */}
              <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`p-1 rounded shrink-0 ${
                    isDone ? 'text-emerald-400 bg-emerald-500/10' : isCurrent ? 'text-cyan-300 bg-cyan-500/15 ring-1 ring-cyan-500/30' : 'text-slate-500 bg-slate-800/40'
                  }`}>
                    {getStepIcon(step.id)}
                  </span>
                  
                  <div className="min-w-0 truncate">
                    <span
                      className={`text-xs font-bold transition-colors ${
                        isDone
                          ? 'text-white font-semibold'
                          : isCurrent
                          ? 'text-cyan-200 font-black'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span
                      className={`hidden md:inline ml-2 text-[11px] truncate transition-colors ${
                        isDone ? 'text-slate-400' : isCurrent ? 'text-indigo-200/90 font-medium' : 'text-slate-500'
                      }`}
                    >
                      — {step.detail || step.description}
                    </span>
                  </div>
                </div>

                {step.executionTime && (
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/15 px-1.5 py-0.2 rounded border border-emerald-500/30 shrink-0">
                    {step.executionTime}
                  </span>
                )}
              </div>

            </div>
          );
        })}

      </div>

      {/* Visual Live Status Compact Bar with Telemetry glow */}
      <div className="my-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0d1424] to-[#0a0f1d] border border-indigo-500/40 flex items-center justify-between gap-2.5 shadow-inner relative overflow-hidden">
        
        {/* Ambient subtle light inside status bar */}
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />

        <div className="flex items-center gap-2.5 min-w-0 relative z-10">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
            isAllCompleted 
              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-sm shadow-emerald-500/20' 
              : isRunning 
              ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 animate-pulse ring-1 ring-cyan-400/30'
              : 'bg-slate-800/60 border-slate-700 text-slate-400'
          }`}>
            <Activity className="w-3.5 h-3.5" />
          </div>

          <div className="min-w-0 truncate text-xs">
            <span className="font-semibold text-white truncate">
              {isAllCompleted 
                ? `Container "${settings.appName}" operativo su ZimaOS • Icona registrata con successo`
                : isRunning
                ? `Fase ${currentStepIndex + 1} attiva: ${steps[currentStepIndex]?.title || 'Elaborazione...'}`
                : `Target ZimaOS: http://${settings.zimaHost}:${settings.containerPort}/`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] relative z-10">
          <span className={`w-2 h-2 rounded-full ${isAllCompleted ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : isRunning ? 'bg-cyan-400 animate-ping' : 'bg-slate-600'}`} />
          <span className="text-slate-300 font-semibold hidden sm:inline">
            {isAllCompleted ? 'Online' : isRunning ? 'In esecuzione' : 'Pronto'}
          </span>
        </div>
      </div>

      {/* Main Action Button (Bottom of Card) with High-Impact Cinematic Gradient */}
      <div className="mt-2 relative z-10">
        {isAllCompleted ? (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={handleMainButtonClick}
              className="sm:col-span-3 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs sm:text-sm tracking-wide uppercase shadow-lg shadow-emerald-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.005]"
            >
              <ExternalLink className="w-4 h-4 stroke-[2.5]" />
              APRI APP: HTTP://{settings.zimaHost}:{settings.containerPort}
            </button>

            <button
              type="button"
              onClick={onReset}
              className="sm:col-span-1 py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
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
                ? 'bg-gradient-to-r from-indigo-700 to-indigo-600 text-white animate-pulse shadow-indigo-600/50'
                : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white shadow-indigo-500/40 hover:shadow-cyan-500/30'
            }`}
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>ESECUZIONE IN CORSO: {activeStep?.title || 'PROCESSO'}...</span>
              </>
            ) : autoMode ? (
              <>
                <Play className="w-4 h-4 fill-current text-cyan-300" />
                <span>AVVIA TUTTO IN 1-CLICK: DEPLOY SU ZIMAOS (7 PASSI)</span>
              </>
            ) : (
              <>
                <ArrowRight className="w-4 h-4" />
                <span>CONTINUA: {activeStep?.title.replace(/^\d+\.\s*/, '').toUpperCase() || 'AVVIA'}</span>
              </>
            )}
          </button>
        )}
      </div>

    </div>
  );
};
