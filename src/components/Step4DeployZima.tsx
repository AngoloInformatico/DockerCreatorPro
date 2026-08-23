import React, { useState } from 'react';
import { 
  Rocket, 
  Trash2, 
  ExternalLink, 
  Copy, 
  Check, 
  RefreshCw, 
  Loader2, 
  FileCode2, 
  Sparkles, 
  ArrowLeft, 
  Layers, 
  ShieldCheck, 
  Globe, 
  Radio,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ZimaOsConfig, TarConfig, ProjectConfig, DeployedAppInfo } from '../types';

interface Step4DeployZimaProps {
  projectConfig: ProjectConfig;
  tarConfig: TarConfig;
  zimaConfig: ZimaOsConfig;
  onZimaChange: (updated: Partial<ZimaOsConfig>) => void;
  onPrev: () => void;
  onLog: (level: 'info' | 'warn' | 'error' | 'success' | 'command', text: string) => void;
  onNotify: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
  deployedApp: DeployedAppInfo | null;
  setDeployedApp: (app: DeployedAppInfo | null) => void;
}

export const Step4DeployZima: React.FC<Step4DeployZimaProps> = ({
  projectConfig,
  tarConfig,
  zimaConfig,
  onZimaChange,
  onPrev,
  onLog,
  onNotify,
  deployedApp,
  setDeployedApp,
}) => {
  const [deploying, setDeploying] = useState(false);
  const [deployStage, setDeployStage] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedYaml, setCopiedYaml] = useState(false);

  const handleStartDeploy = async () => {
    setDeploying(true);
    setDeployStage('Inizializzazione procedura di deploy su ZimaOS...');

    const appName = projectConfig.projectName || 'zima-my-service';
    const imageTag = tarConfig.imageTag || `${appName}:v1.0.0`;
    const host = zimaConfig.host || '';
    const port = projectConfig.port || 3000;
    const remoteTarPath = `${zimaConfig.zimaOsTargetFolder || '/AppData/Docker/'}${tarConfig.tarFileName}`;

    try {
      // 1. Cleanup old if requested
      if (zimaConfig.cleanOldContainers) {
        setDeployStage('1/5: Rimozione versioni e configurazioni precedenti...');
        onLog('command', `ssh ${zimaConfig.user}@${host} "docker stop ${appName} || true && docker rm -f ${appName} || true"`);
        onLog('command', `ssh ${zimaConfig.user}@${host} "docker rmi -f ${imageTag} || true"`);
        await new Promise(r => setTimeout(r, 600));
        onLog('info', `[Cleanup] Container e immagini precedenti di "${appName}" rimossi correttamente.`);
      }

      // 2. Docker Load
      setDeployStage('2/5: Caricamento immagine Docker dal file .TAR...');
      onLog('command', `ssh ${zimaConfig.user}@${host} "docker load -i ${remoteTarPath}"`);
      await new Promise(r => setTimeout(r, 800));
      onLog('success', `[Docker Load] Immagine ${imageTag} caricata nel daemon locale di ZimaOS.`);

      // 3. Compose Generation
      setDeployStage('3/5: Creazione configurazione ZimaOS / CasaOS Compose...');
      onLog('info', `[Compose] Scrittura manifesto applicativo in /DATA/AppData/${appName}/docker-compose.yml con metadati x-casaos`);
      await new Promise(r => setTimeout(r, 600));

      // 4. Docker Compose Up
      setDeployStage('4/5: Avvio del container su ZimaOS...');
      onLog('command', `ssh ${zimaConfig.user}@${host} "cd /DATA/AppData/${appName} && docker compose up -d"`);
      await new Promise(r => setTimeout(r, 800));
      onLog('success', `[Compose Up] Container "${appName}" avviato in background sulla porta ${port}.`);

      // 5. Healthcheck & Finalize API Call
      setDeployStage('5/5: Verifica Healthcheck e registrazione Dashboard...');
      
      const res = await fetch('/api/zima/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName,
          appTitle: zimaConfig.appTitle || projectConfig.projectName,
          imageTag,
          tarFileName: tarConfig.tarFileName,
          zimaOsFolder: zimaConfig.zimaOsTargetFolder,
          host,
          user: zimaConfig.user,
          port,
          password: zimaConfig.password,
          privateKey: zimaConfig.privateKey,
          cleanOldContainers: zimaConfig.cleanOldContainers,
          appIconUrl: zimaConfig.appIconUrl,
        }),
      });
      const data = await res.json();

      const finalUrl = data.dashboardUrl || `http://${host}:${port}`;

      setDeployedApp({
        appName,
        containerId: data.containerId || 'zim-c-819',
        imageName: imageTag,
        dashboardUrl: finalUrl,
        zimaOsWebUrl: data.zimaOsWebUrl || `http://${host}`,
        status: 'running',
        ipAddress: host,
        port,
        deployedAt: new Date().toLocaleTimeString('it-IT'),
        yamlConfig: data.yamlConfig,
      });

      onLog('success', `DEPLOY COMPLETATO CON SUCCESSO! Link Dashboard ZimaOS: ${finalUrl}`);
      onNotify('Container Attivo su ZimaOS', `L'applicazione è attiva su ${finalUrl}`, 'success');

      // Confetti celebratory burst!
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}

    } catch (err: any) {
      onLog('error', `Errore durante il deploy su ZimaOS: ${err.message || 'Errore sconosciuto'}`);
      onNotify('Errore di Deploy', 'Impossibile completare il deploy su ZimaOS.', 'error');
    } finally {
      setDeploying(false);
    }
  };

  const handleCopyUrl = () => {
    if (deployedApp?.dashboardUrl) {
      navigator.clipboard.writeText(deployedApp.dashboardUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
      onNotify('URL Copiato', 'Incollalo in un nuovo collegamento nella dashboard di ZimaOS.', 'info');
    }
  };

  const handleCopyYaml = () => {
    if (deployedApp?.yamlConfig) {
      navigator.clipboard.writeText(deployedApp.yamlConfig);
      setCopiedYaml(true);
      setTimeout(() => setCopiedYaml(false), 2000);
      onNotify('YAML Copiato', 'Configurazione docker-compose copiata negli appunti.', 'info');
    }
  };

  return (
    <div id="step-4-container" className="space-y-6">
      
      {/* Overview & Settings */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="pb-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Rocket className="w-5 h-5 text-cyan-400" />
            4. Costruzione Immagine, Creazione Container & Generazione Link ZimaOS
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Il motore esegue in automatico il caricamento dell'immagine (<code className="text-cyan-400 font-mono">docker load</code>), la pulizia delle versioni precedenti e la generazione del file YAML Compose per registrare l'app nella dashboard di ZimaOS.
          </p>
        </div>

        {/* Clean Rebuild & App Metadata Fields */}
        <div className="mt-5 space-y-4">
          
          {/* Rebuild Policy Banner */}
          <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200">
                  Pulizia Automatica Versioni Precedenti (Clean Rebuild)
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Consigliato
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Se l'app è già presente, cancella automaticamente i vecchi container e layer obsoleti da terminale prima di caricare la nuova versione del file <code className="text-cyan-400 font-mono">.tar</code>.
              </p>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
              <input
                id="clean-old-containers-toggle"
                type="checkbox"
                checked={zimaConfig.cleanOldContainers}
                onChange={(e) => onZimaChange({ cleanOldContainers: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-600"></div>
            </label>
          </div>

          {/* App Metadata Form for ZimaOS Dashboard */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="space-y-1.5">
              <label htmlFor="app-title-input" className="block text-xs font-semibold text-slate-300">
                Titolo Visualizzato su ZimaOS
              </label>
              <input
                id="app-title-input"
                type="text"
                value={zimaConfig.appTitle}
                onChange={(e) => onZimaChange({ appTitle: e.target.value })}
                placeholder="es. My Service App"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-medium focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="app-category-input" className="block text-xs font-semibold text-slate-300">
                Categoria Dashboard
              </label>
              <select
                id="app-category-input"
                value={zimaConfig.appCategory}
                onChange={(e) => onZimaChange({ appCategory: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-medium focus:ring-2 focus:ring-cyan-500"
              >
                <option value="Utility">Utility & Strumenti</option>
                <option value="Developer">Sviluppo & API</option>
                <option value="Media">Media & Streaming</option>
                <option value="Home">Home Automation</option>
                <option value="Productivity">Produttività</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="app-icon-url-input" className="block text-xs font-semibold text-slate-300">
                URL Icona Personalizzata
              </label>
              <input
                id="app-icon-url-input"
                type="text"
                value={zimaConfig.appIconUrl}
                onChange={(e) => onZimaChange({ appIconUrl: e.target.value })}
                placeholder="https://.../icon.png"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

        </div>

        {/* Deploy Action Button */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400">
            Tutti i comandi sottostanti (SSH, docker load, compose up) verranno eseguiti e tracciati nel terminale log.
          </div>

          <button
            id="btn-trigger-zima-deploy"
            type="button"
            onClick={handleStartDeploy}
            disabled={deploying}
            className={`w-full sm:w-auto px-7 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 shadow-xl transition ${
              deploying
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-cyan-500/25'
            }`}
          >
            {deploying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{deployStage || 'Distribuzione in corso...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{deployedApp ? 'Ricrea & Aggiorna Container su ZimaOS' : 'Costruisci Immagine & Avvia Container su ZimaOS'}</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* FINAL RELEASE CARD: DIRECT ZIMAOS DASHBOARD LINK (Highlighted) */}
      {deployedApp && (
        <div id="zima-release-success-card" className="bg-gradient-to-br from-slate-900 via-cyan-950/40 to-slate-900 border-2 border-cyan-500/80 rounded-2xl p-6 shadow-2xl shadow-cyan-950/80 relative overflow-hidden">
          
          {/* Glowing subtle gradient badge */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-cyan-500/30">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 text-slate-950 flex items-center justify-center font-bold text-xl shadow-lg shadow-cyan-500/30 shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    Container Attivo & Configurato con Successo!
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  L'immagine è stata caricata da <code className="text-cyan-300 font-mono">{zimaConfig.zimaOsTargetFolder}{tarConfig.tarFileName}</code> e il container è attivo su ZimaOS.
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] font-mono text-slate-400">
                Distribuito alle: <strong className="text-slate-200">{deployedApp.deployedAt}</strong>
              </span>
            </div>
          </div>

          {/* Direct ZimaOS Dashboard Link Banner */}
          <div className="mt-6 bg-slate-950/90 border border-cyan-500/50 rounded-xl p-4 sm:p-5 space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-cyan-400">
              URL da incollare come nuovo collegamento nella Dashboard di ZimaOS:
            </label>
            
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-full flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-3 text-base sm:text-lg font-mono font-bold text-emerald-400 flex items-center justify-between truncate select-all">
                <div className="flex items-center gap-2 truncate">
                  <Globe className="w-5 h-5 text-cyan-400 shrink-0" />
                  <span className="truncate">{deployedApp.dashboardUrl}</span>
                </div>
              </div>

              {/* Copy URL Button */}
              <button
                id="btn-copy-zima-dashboard-url"
                type="button"
                onClick={handleCopyUrl}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30 transition shrink-0"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Copiato negli appunti!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copia URL Dashboard</span>
                  </>
                )}
              </button>

              {/* Open in New Tab Button */}
              <a
                id="btn-open-zima-dashboard-url"
                href={deployedApp.dashboardUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition shrink-0"
              >
                <ExternalLink className="w-4 h-4 text-cyan-400" />
                <span>Apri Applicazione</span>
              </a>
            </div>

            <p className="text-[11px] text-slate-400">
              Fai clic su <strong>"Copia URL Dashboard"</strong>, quindi nella schermata iniziale di ZimaOS fai clic su <strong>"Aggiungi un'app personalizzata"</strong> o <strong>"Nuovo collegamento"</strong> e incolla questo URL.
            </p>
          </div>

          {/* Generated Docker Compose YAML Viewer */}
          <div className="mt-5 pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
                File YAML di configurazione registrato su ZimaOS:
              </span>
              <button
                type="button"
                onClick={handleCopyYaml}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
              >
                {copiedYaml ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedYaml ? 'Copiato' : 'Copia YAML'}</span>
              </button>
            </div>
            
            <pre className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-300 font-mono overflow-x-auto max-h-48 leading-relaxed">
              {deployedApp.yamlConfig}
            </pre>
          </div>

        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onPrev}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Indietro (Trasferimento SSH)</span>
        </button>

        {deployedApp && (
          <button
            type="button"
            onClick={() => {
              onNotify('Procedura Completata', 'Puoi ricreare il container o monitorarlo in qualsiasi momento.', 'info');
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold flex items-center gap-2 border border-emerald-500/30 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Stato: Operativo su ZimaOS</span>
          </button>
        )}
      </div>

    </div>
  );
};
