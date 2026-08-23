import React from 'react';
import { 
  FolderGit2, 
  Package, 
  Send, 
  Rocket, 
  Check, 
  ChevronRight 
} from 'lucide-react';
import { PipelineStepId } from '../types';

interface StepNavigationProps {
  currentStep: PipelineStepId;
  completedSteps: PipelineStepId[];
  onSelectStep: (step: PipelineStepId) => void;
}

export const StepNavigation: React.FC<StepNavigationProps> = ({
  currentStep,
  completedSteps,
  onSelectStep,
}) => {
  const steps = [
    {
      id: 1 as PipelineStepId,
      number: '1',
      title: 'Sorgenti & Runtime',
      subtitle: 'Path cartella, rilevamento e Dockerfile',
      icon: FolderGit2,
    },
    {
      id: 2 as PipelineStepId,
      number: '2',
      title: 'Build Immagine & .TAR',
      subtitle: 'Compilazione ed esportazione archivio',
      icon: Package,
    },
    {
      id: 3 as PipelineStepId,
      number: '3',
      title: 'Connessione SSH & Copia',
      subtitle: 'Trasferimento in /AppData/Docker/',
      icon: Send,
    },
    {
      id: 4 as PipelineStepId,
      number: '4',
      title: 'Distribuzione ZimaOS',
      subtitle: 'Costruzione container e URL Dashboard',
      icon: Rocket,
    },
  ];

  return (
    <nav id="pipeline-stepper" aria-label="Passaggi della procedura" className="bg-slate-900/60 border-b border-slate-800 py-4 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {steps.map((step, index) => {
            const isCurrent = currentStep === step.id;
            const isCompleted = completedSteps.includes(step.id);
            const Icon = step.icon;

            return (
              <button
                key={step.id}
                id={`step-nav-btn-${step.id}`}
                onClick={() => onSelectStep(step.id)}
                className={`relative flex items-center gap-3.5 p-3 rounded-xl border text-left transition-all duration-200 ${
                  isCurrent
                    ? 'bg-cyan-950/40 border-cyan-500/60 ring-1 ring-cyan-500/40 text-white shadow-lg shadow-cyan-950/50'
                    : isCompleted
                    ? 'bg-slate-800/60 border-emerald-500/40 hover:border-emerald-500/60 text-slate-200'
                    : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-400 opacity-80'
                }`}
              >
                {/* Step Icon Badge */}
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${
                    isCurrent
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                      : isCompleted
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {isCompleted && !isCurrent ? (
                    <Check className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>

                {/* Step Text Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-cyan-400">
                      FASE {step.number}
                    </span>
                    {isCompleted && (
                      <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                        Completato
                      </span>
                    )}
                  </div>
                  <h3 className={`text-xs sm:text-sm font-semibold truncate ${isCurrent ? 'text-white' : 'text-slate-200'}`}>
                    {step.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate">
                    {step.subtitle}
                  </p>
                </div>

                {/* Forward Chevron for aesthetic sequence */}
                {index < steps.length - 1 && (
                  <ChevronRight className="hidden lg:block w-4 h-4 text-slate-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
