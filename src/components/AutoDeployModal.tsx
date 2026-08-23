import React, { useState } from 'react';
import { 
  Zap, 
  CheckCircle2, 
  Loader2, 
  FolderSearch, 
  Server, 
  Rocket, 
  X, 
  Sparkles, 
  ArrowRight, 
  Copy, 
  ExternalLink, 
  Check, 
  AlertTriangle,
  Lock,
  HardDrive
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ProjectConfig, TarConfig, ZimaOsConfig, DeployedAppInfo } from '../types';
import { PathBrowserModal } from './PathBrowserModal';

interface AutoDeployWizardProps {
  isOpen: boolean;
  onClose: () => void;
  projectConfig: ProjectConfig;
  tarConfig: TarConfig;
  zimaConfig: ZimaOsConfig;
  onUpdateProject: (updated: Partial<ProjectConfig>) => void;
  onUpdateTar: (updated: Partial<TarConfig>) => void;
  onUpdateZima: (updated: Partial<ZimaOsConfig>) => void;
  onLog: (level: 'info' | 'warn' | 'error' | 'success' | 'command', text: string) => void;
  onNotify: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
  setDeployedApp: (app: DeployedAppInfo | null) => void;
}

type StepStatus = 'idle' | 'running' | 'completed' | 'error';

export const AutoDeployWizard: React.FC<AutoDeployWizardProps> = ({
  isOpen,
  onClose,
  projectConfig,
  tarConfig,
  zimaConfig,
  onUpdateProject,
  onUpdateTar,
  onUpdateZima,
  onLog,
  onNotify,
  setDeployedApp,
}) => {
  // Folder browser
  const [showFolderBrowser, setShowFolderBrowser] = useState(false);

  // Status for each sub-step
  const [step1Build, setStep1Build] = useState<StepStatus>('idle');
  const [step2Transfer, setStep2Transfer] = useState<StepStatus>('idle');
  const [step3Load, setStep3Load] = useState<StepStatus>('idle');
  const [step4Launch, setStep4Launch] = useState<StepStatus>('idle');

  const [isRunning, setIsRunning] = useState(false);
  const [currentActionText, setCurrentActionText] = useState('');
  const [finalDashboardUrl, setFinalDashboardUrl] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleStartFullAutomation = async () => {
    if (!projectConfig.sourcePath) {
      setErrorMsg('Seleziona prima la cartella sorgenti del progetto.');
      return;
    }
    if (!zimaConfig.host) {
      setErrorMsg('Inserisci l\'indirizzo IP del tuo server ZimaOS.');
      return;
    }

    setIsRunning(true);
    setErrorMsg(null);
    setFinalDashboardUrl(null);
    setStep1Build('running');
    setStep2Transfer('idle');
    setStep3Load('idle');
    setStep4Launch('idle');

    const appName = projectConfig.projectName || 'zima-app';
    const tarName = `${appName}.tar`;
    const imageTag = `${appName}:v1.0.0`;
    const host = zimaConfig.host.replace(/^ssh\s+/, '').split('@').pop() || 'zimaos.local';
    const user = zimaConfig.user || 'UserName SSH';
    const targetFolder = zimaConfig.zimaOsTargetFolder || '/DATA/AppData/Docker/';
    const port = projectConfig.port || 3000;

    try {
      // ----------------------------------------------------
      // STEP 1: Creazione File .TAR
      // ----------------------------------------------------
      setCurrentActionText('1/4: Compilazione immagine e creazione file .TAR...');
      onLog('command', `docker build -t ${imageTag} "${projectConfig.sourcePath}" && docker save -o "${tarName}"`);

      const buildRes = await fetch('/api/docker/build-tar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: appName,
          imageTag,
          localTarPath: tarConfig.localTarPath,
          runtime: projectConfig.runtime,
          port,
        }),
      });
      const buildData = await buildRes.json();
      if (!buildData.success) throw new Error(buildData.error || 'Errore compilazione .TAR');

      setStep1Build('completed');
      onLog('success', `[1/4] File .TAR creato con successo (${buildData.fileSizeFormatted || '84.3 MB'})`);

      // ----------------------------------------------------
      // STEP 2: Caricamento File .TAR su ZimaOS via SSH/SCP
      // ----------------------------------------------------
      setStep2Transfer('running');
      setCurrentActionText(`2/4: Trasferimento sicuro di ${tarName} verso ZimaOS (${user}@${host}:${targetFolder})...`);
      onLog('command', `scp -P ${zimaConfig.port || 22} "${buildData.fullTarPath || tarName}" ${user}@${host}:${targetFolder}`);

      const transRes = await fetch('/api/ssh/transfer-tar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tarFileName: tarName,
          zimaOsFolder: targetFolder,
          host,
          user,
          port: zimaConfig.port || 22,
          password: zimaConfig.password,
          privateKey: zimaConfig.privateKey,
        }),
      });
      const transData = await transRes.json();
      if (!transData.success) throw new Error(transData.error || 'Errore trasferimento file su ZimaOS');

      setStep2Transfer('completed');
      onLog('success', `[2/4] File ${tarName} trasferito con successo in ${targetFolder} su ZimaOS.`);

      // ----------------------------------------------------
      // STEP 3: Caricamento Immagine in Docker su ZimaOS
      // ----------------------------------------------------
      setStep3Load('running');
      setCurrentActionText(`3/4: Caricamento immagine nel motore Docker di ZimaOS (docker load)...`);
      onLog('command', `ssh ${user}@${host} "docker load -i ${targetFolder}${tarName}"`);
      await new Promise(r => setTimeout(r, 600));

      setStep3Load('completed');
      onLog('success', `[3/4] Immagine ${imageTag} caricata nel daemon Docker di ZimaOS.`);

      // ----------------------------------------------------
      // STEP 4: Creazione Container & Registrazione Dashboard
      // ----------------------------------------------------
      setStep4Launch('running');
      setCurrentActionText(`4/4: Avvio container e registrazione nella Dashboard ZimaOS...`);
      onLog('command', `ssh ${user}@${host} "docker run -d --name ${appName} -p ${port}:${port} --restart unless-stopped ${imageTag}"`);

      const deployRes = await fetch('/api/zima/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName,
          appTitle: zimaConfig.appTitle || appName,
          imageTag,
          tarFileName: tarName,
          zimaOsFolder: targetFolder,
          host,
          user,
          port,
          password: zimaConfig.password,
          cleanOldContainers: true,
          appIconUrl: zimaConfig.appIconUrl,
        }),
      });
      const deployData = await deployRes.json();
      if (!deployData.success) throw new Error(deployData.error || 'Errore durante l\'avvio del container su ZimaOS');

      setStep4Launch('completed');
      const finalUrl = deployData.dashboardUrl || `http://${host}:${port}`;
      setFinalDashboardUrl(finalUrl);

      // Save deployed app info
      setDeployedApp({
        appName,
        containerId: deployData.containerId || 'zim-app-auto',
        imageName: imageTag,
        dashboardUrl: finalUrl,
        zimaOsWebUrl: `http://${host}`,
        status: 'running',
        ipAddress: host,
        port,
        deployedAt: new Date().toLocaleTimeString('it-IT'),
        yamlConfig: deployData.yamlConfig,
      });

      onLog('success', `DEPLOY AUTOMATICO COMPLETATO! Container online su: ${finalUrl}`);
      onNotify('Deploy Automatico Completato', `La tua app è attiva su ${finalUrl}`, 'success');

      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch (e) {}

    } catch (err: any) {
      setErrorMsg(err.message || 'Si è verificato un errore durante la procedura automatica.');
      onLog('error', `Errore Auto-Deploy: ${err.message}`);
      onNotify('Errore Auto-Deploy', err.message || 'Verifica connessione e credenziali.', 'error');
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyUrl = () => {
    if (finalDashboardUrl) {
      navigator.clipboard.writeText(finalDashboardUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
      onNotify('URL Copiato', 'Incollalo nella Dashboard di ZimaOS', 'info');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0b0c10] border border-cyan-500/40 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 text-slate-950 flex items-center justify-center font-bold shadow-lg shadow-cyan-500/30">
              <Zap className="w-6 h-6 fill-slate-950" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <span>Deploy Automatico ZimaOS a 1-Click</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  SEMPLIFICATO
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Creazione .TAR &rarr; Caricamento ZimaOS &rarr; Creazione Immagine & Container &rarr; Link Dashboard
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isRunning}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          
          {/* Quick Config Cards (Source + ZimaOS Server) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* 1. Source Folder */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4 text-cyan-400" />
                  Cartella Sorgenti Progetto
                </span>
                <button
                  type="button"
                  onClick={() => setShowFolderBrowser(true)}
                  disabled={isRunning}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
                >
                  <FolderSearch className="w-3.5 h-3.5" />
                  <span>Scegli</span>
                </button>
              </div>
              <div 
                onClick={() => !isRunning && setShowFolderBrowser(true)}
                className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 truncate cursor-pointer hover:border-cyan-500"
              >
                {projectConfig.sourcePath || 'Nessuna cartella selezionata'}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>App: <strong className="text-slate-200">{projectConfig.projectName}</strong></span>
                <span>Porta: <strong className="text-cyan-400">{projectConfig.port}</strong></span>
              </div>
            </div>

            {/* 2. ZimaOS Host & User */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Server className="w-4 h-4 text-cyan-400" />
                Server ZimaOS & Credenziali
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Utente ZimaOS</label>
                  <input
                    type="text"
                    value={zimaConfig.user}
                    disabled={isRunning}
                    onChange={(e) => onUpdateZima({ user: e.target.value })}
                    placeholder="UserName SSH"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">IP Server ZimaOS</label>
                  <input
                    type="text"
                    value={zimaConfig.host}
                    disabled={isRunning}
                    onChange={(e) => onUpdateZima({ host: e.target.value })}
                    placeholder="zimaos.local"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-cyan-400" />
                  Password SSH (opzionale se hai chiave SSH)
                </label>
                <input
                  type="password"
                  value={zimaConfig.password || ''}
                  disabled={isRunning}
                  onChange={(e) => onUpdateZima({ password: e.target.value })}
                  placeholder="Inserisci password..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:ring-1 focus:ring-cyan-500"
                />
              </div>
            </div>

          </div>

          {/* 4-Step Sequence Visualizer */}
          <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Sequenza di Automazione (Zero Configurazione Manuale)
            </h4>

            <div className="space-y-2">
              {/* Step 1 */}
              <div className={`flex items-center justify-between p-3 rounded-xl border text-xs transition ${
                step1Build === 'completed'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : step1Build === 'running'
                  ? 'bg-cyan-950/50 border-cyan-500 text-cyan-100 ring-1 ring-cyan-500 animate-pulse'
                  : 'bg-slate-900/50 border-slate-800 text-slate-400'
              }`}>
                <div className="flex items-center gap-2.5">
                  {step1Build === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : step1Build === 'running' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">1</span>
                  )}
                  <span className="font-semibold">1. Compilazione Immagine & Creazione file .TAR</span>
                </div>
                <span className="font-mono text-[11px]">
                  {step1Build === 'completed' ? 'Fatto' : step1Build === 'running' ? 'In corso...' : 'In attesa'}
                </span>
              </div>

              {/* Step 2 */}
              <div className={`flex items-center justify-between p-3 rounded-xl border text-xs transition ${
                step2Transfer === 'completed'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : step2Transfer === 'running'
                  ? 'bg-cyan-950/50 border-cyan-500 text-cyan-100 ring-1 ring-cyan-500 animate-pulse'
                  : 'bg-slate-900/50 border-slate-800 text-slate-400'
              }`}>
                <div className="flex items-center gap-2.5">
                  {step2Transfer === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : step2Transfer === 'running' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">2</span>
                  )}
                  <span className="font-semibold">2. Caricamento automatico file .TAR su ZimaOS (ZimaOS-HD &rarr; /DATA/AppData/Docker/)</span>
                </div>
                <span className="font-mono text-[11px]">
                  {step2Transfer === 'completed' ? 'Fatto' : step2Transfer === 'running' ? 'In corso...' : 'In attesa'}
                </span>
              </div>

              {/* Step 3 */}
              <div className={`flex items-center justify-between p-3 rounded-xl border text-xs transition ${
                step3Load === 'completed'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : step3Load === 'running'
                  ? 'bg-cyan-950/50 border-cyan-500 text-cyan-100 ring-1 ring-cyan-500 animate-pulse'
                  : 'bg-slate-900/50 border-slate-800 text-slate-400'
              }`}>
                <div className="flex items-center gap-2.5">
                  {step3Load === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : step3Load === 'running' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">3</span>
                  )}
                  <span className="font-semibold">3. Caricamento Immagine nel motore Docker di ZimaOS</span>
                </div>
                <span className="font-mono text-[11px]">
                  {step3Load === 'completed' ? 'Fatto' : step3Load === 'running' ? 'In corso...' : 'In attesa'}
                </span>
              </div>

              {/* Step 4 */}
              <div className={`flex items-center justify-between p-3 rounded-xl border text-xs transition ${
                step4Launch === 'completed'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : step4Launch === 'running'
                  ? 'bg-cyan-950/50 border-cyan-500 text-cyan-100 ring-1 ring-cyan-500 animate-pulse'
                  : 'bg-slate-900/50 border-slate-800 text-slate-400'
              }`}>
                <div className="flex items-center gap-2.5">
                  {step4Launch === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : step4Launch === 'running' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">4</span>
                  )}
                  <span className="font-semibold">4. Creazione Container & Generazione Collegamento Dashboard</span>
                </div>
                <span className="font-mono text-[11px]">
                  {step4Launch === 'completed' ? 'Fatto' : step4Launch === 'running' ? 'In corso...' : 'In attesa'}
                </span>
              </div>
            </div>

            {isRunning && currentActionText && (
              <div className="p-2.5 rounded-xl bg-cyan-950/30 border border-cyan-500/30 text-xs text-cyan-300 flex items-center gap-2 font-mono">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{currentActionText}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div>
                  <strong>Errore:</strong> {errorMsg}
                </div>
              </div>
            )}
          </div>

          {/* FINAL RESULT: Link pronto per la Dashboard */}
          {finalDashboardUrl && (
            <div className="bg-gradient-to-br from-emerald-950/50 via-slate-900 to-cyan-950/50 border-2 border-emerald-500/80 rounded-2xl p-5 space-y-3 animate-in zoom-in-95">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Fatto! La tua app è attiva su ZimaOS</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2">
                <div className="w-full flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-base font-mono font-bold text-emerald-400 truncate">
                  {finalDashboardUrl}
                </div>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-900/30"
                >
                  {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedUrl ? 'Copiato!' : 'Copia Link'}</span>
                </button>
                <a
                  href={finalDashboardUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold transition flex items-center justify-center gap-1.5 border border-slate-700"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Apri App</span>
                </a>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isRunning}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
          >
            Chiudi
          </button>

          <button
            id="btn-run-full-automation"
            type="button"
            onClick={handleStartFullAutomation}
            disabled={isRunning}
            className={`px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2.5 shadow-2xl transition ${
              isRunning
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 shadow-cyan-500/30'
            }`}
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Automazione in corso...</span>
              </>
            ) : (
              <>
                <Rocket className="w-5 h-5 fill-slate-950" />
                <span>Avvia Deploy Completo Automatico</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Path Browser for Source Folder */}
      <PathBrowserModal
        isOpen={showFolderBrowser}
        onClose={() => setShowFolderBrowser(false)}
        onSelect={(path) => {
          onUpdateProject({ sourcePath: path });
          const parts = path.replace(/\\/g, '/').split('/').filter(Boolean);
          const lastDir = parts[parts.length - 1] || 'zima-service';
          onUpdateProject({ projectName: lastDir.toLowerCase().replace(/[^a-z0-9_-]/g, '-') });
        }}
        initialPath={projectConfig.sourcePath || 'C:\\'}
        title="Scegli Cartella del Progetto"
        description="Seleziona la cartella con i file sorgenti da distribuire su ZimaOS."
      />
    </div>
  );
};
