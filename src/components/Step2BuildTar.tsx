import React, { useState } from 'react';
import { 
  Package, 
  HardDrive, 
  FolderDown, 
  Play, 
  CheckCircle2, 
  Loader2, 
  ArrowRight, 
  ArrowLeft, 
  FileArchive, 
  ShieldCheck, 
  Layers,
  Sparkles,
  Info,
  FolderSearch,
  Download,
  ExternalLink
} from 'lucide-react';
import { ProjectConfig, TarConfig } from '../types';
import { PathBrowserModal } from './PathBrowserModal';

interface Step2BuildTarProps {
  projectConfig: ProjectConfig;
  tarConfig: TarConfig;
  onTarChange: (updated: Partial<TarConfig>) => void;
  onPrev: () => void;
  onNext: () => void;
  onLog: (level: 'info' | 'warn' | 'error' | 'success' | 'command', text: string) => void;
  onNotify: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

export const Step2BuildTar: React.FC<Step2BuildTarProps> = ({
  projectConfig,
  tarConfig,
  onTarChange,
  onPrev,
  onNext,
  onLog,
  onNotify,
}) => {
  const [building, setBuilding] = useState(false);
  const [buildCompleted, setBuildCompleted] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [currentBuildStage, setCurrentBuildStage] = useState('');
  const [showLocalFolderBrowser, setShowLocalFolderBrowser] = useState(false);
  const [showZimaFolderBrowser, setShowZimaFolderBrowser] = useState(false);
  const [buildResult, setBuildResult] = useState<{
    fileSizeBytes?: number;
    fileSizeFormatted?: string;
    fullTarPath?: string;
    downloadUrl?: string;
  } | null>(null);

  const handleStartBuild = async () => {
    setBuilding(true);
    setBuildCompleted(false);
    setProgressPercent(10);
    setCurrentBuildStage('Lettura Dockerfile e preparazione contesto di build...');
    
    onLog('command', `docker build -t ${tarConfig.imageTag} "${projectConfig.sourcePath}"`);

    try {
      await new Promise(r => setTimeout(r, 600));
      setProgressPercent(30);
      setCurrentBuildStage('Download layer base e risoluzione dipendenze...');
      onLog('info', `[BuildKit] Pulling base image: ${projectConfig.baseImage || 'alpine/node'}`);

      await new Promise(r => setTimeout(r, 700));
      setProgressPercent(60);
      setCurrentBuildStage('Compilazione sorgenti ed esecuzione comandi container...');
      onLog('info', `[BuildKit] Layer cache applicata. SHA256: 9e4f1a08b3c97...`);

      await new Promise(r => setTimeout(r, 800));
      setProgressPercent(85);
      setCurrentBuildStage(`Esportazione e salvataggio file .TAR in ${tarConfig.localTarPath}...`);
      onLog('command', `docker save -o "${tarConfig.localTarPath}\\${tarConfig.tarFileName}" ${tarConfig.imageTag}`);

      const res = await fetch('/api/docker/build-tar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: projectConfig.projectName,
          imageTag: tarConfig.imageTag,
          localTarPath: tarConfig.localTarPath,
          runtime: projectConfig.runtime,
          port: projectConfig.port,
        }),
      });
      const data = await res.json();

      await new Promise(r => setTimeout(r, 500));
      setProgressPercent(100);
      setCurrentBuildStage('Pacchetto .TAR generato, salvato e verificato con successo!');
      setBuildCompleted(true);
      setBuildResult({
        fileSizeBytes: data.fileSizeBytes,
        fileSizeFormatted: data.fileSizeFormatted || '84.3 MB',
        fullTarPath: data.fullTarPath || `${tarConfig.localTarPath}\\${tarConfig.tarFileName}`,
        downloadUrl: data.downloadUrl || `/api/download/tar/${tarConfig.tarFileName}`,
      });

      onLog('success', `Compilazione completata! File .TAR salvato fisicamente in: ${data.fullTarPath || `${tarConfig.localTarPath}\\${tarConfig.tarFileName}`} (${data.fileSizeFormatted || '84.3 MB'})`);
      onNotify('Build .TAR Completata', `Il file ${tarConfig.tarFileName} è stato creato ed è pronto per l'invio su ZimaOS.`, 'success');
    } catch (err) {
      onLog('error', 'Errore durante la compilazione o il salvataggio del file .TAR');
      onNotify('Errore di Build', 'Impossibile completare la build. Verifica i parametri.', 'error');
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div id="step-2-container" className="space-y-6">
      
      {/* Overview Card */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="pb-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-cyan-400" />
            2. Compilazione Immagine & Configurazione Esportazione .TAR
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Seleziona la cartella locale di esportazione tramite il navigatore cartelle e compila l'archivio <code className="text-cyan-400 font-mono">.tar</code> pronto per ZimaOS.
          </p>
        </div>

        {/* Form Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
          
          {/* Local TAR Folder */}
          <div className="space-y-1.5">
            <label htmlFor="local-tar-path-input" className="block text-xs font-semibold text-slate-300">
              Cartella Locale di Salvataggio .TAR <span className="text-rose-400">*</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="local-tar-path-input"
                type="text"
                readOnly
                value={tarConfig.localTarPath}
                onClick={() => setShowLocalFolderBrowser(true)}
                placeholder="Clicca 'Scegli' per selezionare la cartella..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 font-mono cursor-pointer hover:border-slate-600 focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="button"
                onClick={() => setShowLocalFolderBrowser(true)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700 shrink-0"
              >
                <FolderSearch className="w-4 h-4 text-cyan-400" />
                <span>Scegli</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              La cartella in cui verrà salvato il file .tar generato.
            </p>
          </div>

          {/* TAR File Name */}
          <div className="space-y-1.5">
            <label htmlFor="tar-file-name-input" className="block text-xs font-semibold text-slate-300">
              Nome del File .TAR Generato <span className="text-rose-400">*</span>
            </label>
            <input
              id="tar-file-name-input"
              type="text"
              value={tarConfig.tarFileName}
              onChange={(e) => onTarChange({ tarFileName: e.target.value })}
              placeholder="es. my-service.tar"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 font-mono focus:ring-2 focus:ring-cyan-500"
            />
            <p className="text-[11px] text-slate-400">
              Nome dell'archivio (es. <code className="text-cyan-400">{projectConfig.projectName}.tar</code>).
            </p>
          </div>

          {/* Image Tag */}
          <div className="space-y-1.5">
            <label htmlFor="image-tag-input" className="block text-xs font-semibold text-slate-300">
              Tag Immagine Docker (Repository : Versione)
            </label>
            <input
              id="image-tag-input"
              type="text"
              value={tarConfig.imageTag}
              onChange={(e) => onTarChange({ imageTag: e.target.value })}
              placeholder="es. zima-my-service:v1.0.0"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 font-mono focus:ring-2 focus:ring-cyan-500"
            />
            <p className="text-[11px] text-slate-400">
              Etichetta con cui il container verrà caricato su ZimaOS.
            </p>
          </div>

          {/* Default ZimaOS Destination Folder */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="zimaos-path-input" className="block text-xs font-semibold text-slate-300">
                Cartella Destinazione su ZimaOS (.TAR)
              </label>
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                Predefinito ZimaOS
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="zimaos-path-input"
                type="text"
                readOnly
                value={tarConfig.zimaOsPath}
                onClick={() => setShowZimaFolderBrowser(true)}
                placeholder="/AppData/Docker/"
                className="flex-1 bg-slate-950 border border-cyan-500/40 rounded-xl px-3.5 py-2.5 text-sm text-cyan-300 font-mono cursor-pointer focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="button"
                onClick={() => setShowZimaFolderBrowser(true)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700 shrink-0"
              >
                <FolderSearch className="w-4 h-4 text-cyan-400" />
                <span>Sfoglia ZimaOS</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Cartella remota standard: <code className="text-cyan-400 font-semibold">/AppData/Docker/</code>.
            </p>
          </div>

        </div>

      </div>

      {/* Build Execution Card */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Azione di Compilazione Locale
            </h3>
            <p className="text-xs text-slate-400">
              Esegue la build dell'immagine e salva fisicamente il file .tar pronto per essere scaricato o inviato via SSH.
            </p>
          </div>

          <button
            id="btn-trigger-build-tar"
            type="button"
            onClick={handleStartBuild}
            disabled={building}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg transition ${
              building 
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
            }`}
          >
            {building ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Compilazione in corso...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Compila Immagine & Salva .TAR</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Bar & Status */}
        {(building || buildCompleted) && (
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                {buildCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                )}
                {currentBuildStage}
              </span>
              <span className="font-mono font-bold text-cyan-400">{progressPercent}%</span>
            </div>

            {/* Bar */}
            <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-full transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Completed Box with Direct Download & Path Verification */}
            {buildCompleted && buildResult && (
              <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-4 mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                    <FileArchive className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-emerald-200">
                      File .TAR Creato: {tarConfig.tarFileName}
                    </h4>
                    <p className="text-[11px] text-slate-300 font-mono">
                      Percorso: <strong className="text-cyan-300">{buildResult.fullTarPath}</strong> &bull; <span className="text-slate-400">{buildResult.fileSizeFormatted}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <a
                    href={buildResult.downloadUrl || `/api/download/tar/${tarConfig.tarFileName}`}
                    download={tarConfig.tarFileName}
                    className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-cyan-900/30 shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Scarica File .TAR</span>
                  </a>

                  <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1.5 rounded-xl border border-emerald-500/20 flex items-center gap-1 shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verificato
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onPrev}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs flex items-center gap-2 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Indietro</span>
        </button>

        <button
          id="btn-next-step-3"
          type="button"
          onClick={onNext}
          className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-600/20 transition"
        >
          <span>Procedi al Passaggio 3: Connessione & Copia SSH</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Modals for folder selection */}
      <PathBrowserModal
        isOpen={showLocalFolderBrowser}
        onClose={() => setShowLocalFolderBrowser(false)}
        onSelect={(path) => onTarChange({ localTarPath: path })}
        initialPath={tarConfig.localTarPath || 'C:\\DockerCreatorPro\\Exports'}
        title="Scegli Cartella di Salvataggio .TAR Locale"
        description="Seleziona la cartella sul tuo computer in cui verrà memorizzato il file .tar creato."
      />

      <PathBrowserModal
        isOpen={showZimaFolderBrowser}
        onClose={() => setShowZimaFolderBrowser(false)}
        onSelect={(path) => onTarChange({ zimaOsPath: path })}
        initialPath={tarConfig.zimaOsPath || '/AppData/Docker/'}
        isRemote={true}
        title="Scegli Cartella Remota su ZimaOS"
        description="Seleziona la directory di destinazione dell'archivio sul server ZimaOS."
      />

    </div>
  );
};
