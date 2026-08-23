import React, { useState } from 'react';
import { 
  FolderOpen, 
  FileCode, 
  Settings2, 
  Plus, 
  Trash2, 
  ArrowRight, 
  Info, 
  Check, 
  Layers, 
  HelpCircle,
  Cpu,
  RefreshCw,
  FolderSearch,
  Search,
  Zap,
  Rocket
} from 'lucide-react';
import { ProjectConfig, RuntimeEnv } from '../types';
import { RUNTIME_TEMPLATES } from '../data/templates';
import { PathBrowserModal } from './PathBrowserModal';

interface Step1SourcesProps {
  config: ProjectConfig;
  onChange: (updated: Partial<ProjectConfig>) => void;
  onNext: () => void;
  onLog: (level: 'info' | 'warn' | 'error' | 'success' | 'command', text: string) => void;
  onOpenAutoDeploy?: () => void;
}

export const Step1Sources: React.FC<Step1SourcesProps> = ({
  config,
  onChange,
  onNext,
  onLog,
  onOpenAutoDeploy,
}) => {
  const [showPathBrowser, setShowPathBrowser] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [newEnvKey, setNewEnvKey] = useState('');
  const [newEnvVal, setNewEnvVal] = useState('');
  const [newVolHost, setNewVolHost] = useState('');
  const [newVolCont, setNewVolCont] = useState('');
  const [newVolHostBrowser, setNewVolHostBrowser] = useState(false);

  // Sample quick project presets to easily test without manual typing
  const samplePresets = [
    {
      name: 'FastAPI Backend',
      path: 'C:\\Progetti\\fastapi-service',
      runtime: 'fastapi' as RuntimeEnv,
      port: 8000,
      files: ['requirements.txt', 'main.py'],
    },
    {
      name: 'Node.js Express App',
      path: 'C:\\Progetti\\my-express-api',
      runtime: 'nodejs' as RuntimeEnv,
      port: 3000,
      files: ['package.json', 'server.js'],
    },
    {
      name: 'Static React / Vue Web',
      path: 'C:\\Progetti\\react-portfolio-dist',
      runtime: 'static-nginx' as RuntimeEnv,
      port: 8080,
      files: ['index.html', 'assets/'],
    },
    {
      name: 'Go Microservice',
      path: 'C:\\Progetti\\go-auth-service',
      runtime: 'go' as RuntimeEnv,
      port: 8080,
      files: ['go.mod', 'main.go'],
    },
  ];

  const handleApplyPreset = (preset: typeof samplePresets[0]) => {
    const template = RUNTIME_TEMPLATES[preset.runtime];
    onChange({
      sourcePath: preset.path,
      projectName: preset.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      runtime: preset.runtime,
      port: preset.port,
      containerPort: template.defaultPort,
      customDockerfile: template.dockerfile,
    });
    onLog('info', `Selezionata cartella sorgenti: ${preset.path} [${preset.name}]`);
  };

  const handleRuntimeChange = (runtime: RuntimeEnv) => {
    const template = RUNTIME_TEMPLATES[runtime];
    onChange({
      runtime,
      containerPort: template.defaultPort,
      port: template.defaultPort === 80 ? 8080 : template.defaultPort,
      customDockerfile: template.dockerfile,
    });
    onLog('info', `Ambiente di runtime selezionato: ${template.name}`);
  };

  const handleFolderSelected = async (selectedPath: string, detectedFiles: string[] = []) => {
    // Extract project name suggestion from last folder segment
    const parts = selectedPath.replace(/\\/g, '/').split('/').filter(Boolean);
    const lastDir = parts[parts.length - 1] || 'zima-service';
    const suggestedName = lastDir.toLowerCase().replace(/[^a-z0-9_-]/g, '-');

    onLog('command', `Cartella selezionata: ${selectedPath}`);
    
    // Auto-detect runtime from files
    try {
      const res = await fetch('/api/docker/detect-runtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourcePath: selectedPath,
          fileNames: detectedFiles.length > 0 ? detectedFiles : ['package.json', 'requirements.txt', 'main.py'],
        }),
      });
      const data = await res.json();
      
      const detectedRuntime = (data.runtime as RuntimeEnv) || config.runtime;
      const template = RUNTIME_TEMPLATES[detectedRuntime] || RUNTIME_TEMPLATES.nodejs;

      onChange({
        sourcePath: selectedPath,
        projectName: config.projectName && config.projectName !== 'zima-my-service' ? config.projectName : suggestedName,
        runtime: detectedRuntime,
        containerPort: template.defaultPort,
        port: template.defaultPort === 80 ? 8080 : template.defaultPort,
        customDockerfile: template.dockerfile,
      });

      onLog('success', `Cartella impostata: ${selectedPath} -> Rilevato ${data.framework} su porta ${data.suggestedPort}`);
    } catch (err) {
      onChange({
        sourcePath: selectedPath,
        projectName: config.projectName || suggestedName,
      });
      onLog('info', `Cartella sorgenti aggiornata: ${selectedPath}`);
    }
  };

  const handleAddEnv = () => {
    if (!newEnvKey) return;
    const updated = [...config.envVariables, { key: newEnvKey.trim(), value: newEnvVal.trim() }];
    onChange({ envVariables: updated });
    setNewEnvKey('');
    setNewEnvVal('');
    onLog('info', `Aggiunta variabile d'ambiente: ${newEnvKey}`);
  };

  const handleRemoveEnv = (index: number) => {
    const updated = config.envVariables.filter((_, i) => i !== index);
    onChange({ envVariables: updated });
  };

  const handleAddVolume = () => {
    if (!newVolHost || !newVolCont) return;
    const updated = [...config.volumeMounts, { hostPath: newVolHost.trim(), containerPath: newVolCont.trim() }];
    onChange({ volumeMounts: updated });
    setNewVolHost('');
    setNewVolCont('');
    onLog('info', `Aggiunto volume: ${newVolHost} -> ${newVolCont}`);
  };

  const handleRemoveVolume = (index: number) => {
    const updated = config.volumeMounts.filter((_, i) => i !== index);
    onChange({ volumeMounts: updated });
  };

  return (
    <div id="step-1-container" className="space-y-6">
      
      {/* Quick 1-Click Auto Deploy Banner */}
      {onOpenAutoDeploy && (
        <div className="bg-gradient-to-r from-cyan-950/70 via-slate-900 to-emerald-950/70 border-2 border-cyan-500/50 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl shadow-cyan-950/40">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-cyan-500/30 shrink-0">
              <Zap className="w-6 h-6 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-white">
                  Vuoi automatizzare tutto in 1 solo click?
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  SEMPLIFICATO
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Creazione file .tar &rarr; Caricamento ZimaOS &rarr; Creazione container &rarr; Collegamento Dashboard in un unico passaggio.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAutoDeploy}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition shrink-0 transform active:scale-95"
          >
            <Rocket className="w-4 h-4 fill-slate-950" />
            <span>Avvia Deploy 1-Click</span>
          </button>
        </div>
      )}

      {/* Introduction Card */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-cyan-400" />
              1. Selezione File Sorgenti & Ambiente di Runtime
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Seleziona la cartella dei file sorgenti dal tuo computer tramite l'esplora risorse. Il sistema configurerà in automatico il runtime e genererà il Dockerfile per ZimaOS.
            </p>
          </div>

          {/* Quick Presets Dropdown / Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-medium">Cartelle campione:</span>
            {samplePresets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700/60 transition"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Source Folder Path Input with Browse Folder Button */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-5">
          <div className="lg:col-span-2 space-y-1.5">
            <label htmlFor="source-path-input" className="block text-xs font-semibold text-slate-300">
              Cartella File Sorgenti <span className="text-rose-400">*</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="source-path-input"
                  type="text"
                  readOnly
                  value={config.sourcePath}
                  onClick={() => setShowPathBrowser(true)}
                  placeholder="Clicca su 'Scegli Cartella' per sfogliare i tuoi file..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 cursor-pointer hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                />
              </div>

              <button
                id="btn-browse-source-folder"
                type="button"
                onClick={() => setShowPathBrowser(true)}
                className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-cyan-900/30 shrink-0"
              >
                <FolderSearch className="w-4 h-4" />
                <span>Scegli Cartella</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Usa il pulsante per aprire l'albero delle directory e selezionare comodamente la cartella del progetto.
            </p>
          </div>

          {/* Project Name */}
          <div className="space-y-1.5">
            <label htmlFor="project-name-input" className="block text-xs font-semibold text-slate-300">
              Nome Identificativo Progetto / Immagine <span className="text-rose-400">*</span>
            </label>
            <input
              id="project-name-input"
              type="text"
              value={config.projectName}
              onChange={(e) => onChange({ projectName: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-') })}
              placeholder="es. zima-my-service"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
            />
            <p className="text-[11px] text-slate-400">
              Minuscolo, numeri e trattini (usato per tag Docker e nome container su ZimaOS).
            </p>
          </div>
        </div>

        {/* Runtime Environment Selector Grid */}
        <div className="mt-6">
          <label className="block text-xs font-semibold text-slate-300 mb-2.5">
            Seleziona Ambiente di Runtime & Framework
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {(Object.keys(RUNTIME_TEMPLATES) as RuntimeEnv[]).map((key) => {
              const tmpl = RUNTIME_TEMPLATES[key];
              const isSelected = config.runtime === key;

              return (
                <button
                  key={key}
                  id={`runtime-select-${key}`}
                  type="button"
                  onClick={() => handleRuntimeChange(key)}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500 ring-1 ring-cyan-500 text-white'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 truncate">
                        {tmpl.category}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                    </div>
                    <div className="text-xs font-bold truncate text-slate-100">
                      {tmpl.name}
                    </div>
                  </div>
                  <div className="mt-2 text-[10px] text-slate-400 font-mono">
                    Porta: {tmpl.defaultPort}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Dockerfile Interactive Template & Editor */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCode className="w-4 h-4 text-cyan-400" />
              Template Dockerfile per ZimaOS (Personalizzabile)
            </h3>
            <p className="text-xs text-slate-400">
              Dockerfile ottimizzato con caching dei layer, multi-stage build e healthcheck automatico.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const tmpl = RUNTIME_TEMPLATES[config.runtime];
              onChange({ customDockerfile: tmpl.dockerfile });
              onLog('info', `Ripristinato Dockerfile predefinito per ${tmpl.name}`);
            }}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Ripristina Template Originale
          </button>
        </div>

        {/* Code Editor Area */}
        <div className="mt-4">
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-3 font-mono text-xs text-slate-200">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-900 text-[11px] text-slate-500">
              <span>Dockerfile ({RUNTIME_TEMPLATES[config.runtime]?.name})</span>
              <span>Porta container esposta: {config.containerPort}</span>
            </div>
            <textarea
              value={config.customDockerfile}
              onChange={(e) => onChange({ customDockerfile: e.target.value })}
              rows={12}
              className="w-full bg-transparent border-0 text-slate-200 focus:outline-none font-mono text-xs leading-relaxed resize-y"
              spellCheck={false}
            />
          </div>
        </div>
      </div>

      {/* Advanced Settings Accordion (Ports, Volumes, Environment Variables) */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between text-left text-sm font-bold text-white"
        >
          <div className="flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-cyan-400" />
            <span>Configurazioni Avanzate: Porte, Volumi di Persistenza & Variabili d'Ambiente</span>
          </div>
          <span className="text-xs text-cyan-400 font-normal">
            {showAdvanced ? 'Nascondi ▲' : 'Mostra ▼'}
          </span>
        </button>

        {showAdvanced && (
          <div className="mt-5 space-y-6 pt-4 border-t border-slate-800">
            
            {/* Ports mapping */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Porta Host su ZimaOS (Raggiungibile dall'utente)
                </label>
                <input
                  type="number"
                  value={config.port}
                  onChange={(e) => onChange({ port: parseInt(e.target.value) || 8080 })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-100 font-mono focus:ring-2 focus:ring-cyan-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Es. http://ipZimaOS:<strong className="text-cyan-400">{config.port}</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Porta Interna del Container (EXPOSE)
                </label>
                <input
                  type="number"
                  value={config.containerPort}
                  onChange={(e) => onChange({ containerPort: parseInt(e.target.value) || 3000 })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-100 font-mono focus:ring-2 focus:ring-cyan-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Porta su cui ascolta il processo dell'app all'interno del container.
                </p>
              </div>
            </div>

            {/* Volumes mapping */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Montaggio Volumi e Cartelle Persistenti
              </label>
              <div className="space-y-2">
                {config.volumeMounts.map((vol, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 font-mono text-xs">
                    <span className="text-cyan-300">{vol.hostPath}</span>
                    <span className="text-slate-500">:</span>
                    <span className="text-slate-300">{vol.containerPath}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveVolume(idx)}
                      className="ml-auto text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
                  <div className="sm:col-span-2 flex items-center gap-1">
                    <input
                      type="text"
                      placeholder="Percorso Host (es. /DATA/AppData/my-app/data)"
                      value={newVolHost}
                      onChange={(e) => setNewVolHost(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setNewVolHostBrowser(true)}
                      title="Sfoglia cartelle"
                      className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 hover:text-white"
                    >
                      <FolderSearch className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Percorso Container (es. /app/data)"
                    value={newVolCont}
                    onChange={(e) => setNewVolCont(e.target.value)}
                    className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleAddVolume}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Aggiungi
                  </button>
                </div>
              </div>
            </div>

            {/* Environment variables */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Variabili d'Ambiente (ENV)
              </label>
              <div className="space-y-2">
                {config.envVariables.map((env, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 font-mono text-xs">
                    <span className="text-cyan-300">{env.key}</span>
                    <span className="text-slate-500">=</span>
                    <span className="text-slate-400 truncate">{env.value}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveEnv(idx)}
                      className="ml-auto text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="CHIAVE (es. DB_HOST)"
                    value={newEnvKey}
                    onChange={(e) => setNewEnvKey(e.target.value)}
                    className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-100"
                  />
                  <input
                    type="text"
                    placeholder="VALORE (es. postgres_db)"
                    value={newEnvVal}
                    onChange={(e) => setNewEnvVal(e.target.value)}
                    className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleAddEnv}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Aggiungi
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Action Next Step Button */}
      <div className="flex items-center justify-end pt-2">
        <button
          id="btn-next-step-2"
          type="button"
          onClick={onNext}
          className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-600/20 transition"
        >
          <span>Procedi al Passaggio 2: Compilazione & .TAR</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Path Browser Modal for Sources */}
      <PathBrowserModal
        isOpen={showPathBrowser}
        onClose={() => setShowPathBrowser(false)}
        onSelect={(path, files) => handleFolderSelected(path, files)}
        initialPath={config.sourcePath || 'C:\\Progetti'}
        title="Scegli Cartella File Sorgenti"
        description="Naviga tra le directory del computer e seleziona la cartella contenente i sorgenti da containerizzare."
      />

      {/* Path Browser Modal for Host Volumes */}
      <PathBrowserModal
        isOpen={newVolHostBrowser}
        onClose={() => setNewVolHostBrowser(false)}
        onSelect={(path) => setNewVolHost(path)}
        initialPath="/DATA/AppData/"
        isRemote={true}
        title="Scegli Cartella Volume Host"
        description="Seleziona la cartella di archiviazione persistente sul server ZimaOS."
      />

    </div>
  );
};
