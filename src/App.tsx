import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { SlimHeader } from './components/SlimHeader';
import { CinematicBanner } from './components/CinematicBanner';
import { GuidedPipelineCard } from './components/GuidedPipelineCard';
import { TeardownPipelineCard } from './components/TeardownPipelineCard';
import { SettingsModal } from './components/SettingsModal';
import { TerminalLogs } from './components/TerminalLogs';
import { GeneraExeModal } from './components/GeneraExeModal';
import { 
  AppSettings, 
  GuidedStep, 
  LogMessage, 
  DockerDesktopStatus 
} from './types';

const DEFAULT_SETTINGS: AppSettings = {
  sourcePath: 'C:\\Projects\\MyDockerApp',
  dockerfilePath: 'Docker\\Dockerfile',
  appName: 'my-docker-app',
  imageTag: 'my-docker-app:v1.0.0',
  localTarPath: 'Docker\\my-docker-app.tar',
  tarFileName: 'my-docker-app.tar',
  zimaHost: 'zimaos.local',
  zimaUser: 'UserName SSH',
  zimaPort: 22,
  zimaPassword: '',
  zimaRemoteTarDir: '/DATA/AppData/Docker/',
  zimaDataDir: '/DATA/AppData/my-docker-app/data',
  containerPort: 5000,
  networkMode: 'host',
  enableNetCaps: true,
  volumeMount: '/DATA/AppData/my-docker-app/data:/app/data',
  restartPolicy: 'unless-stopped',
  createZimaDashboardIcon: true,
  appTitle: 'My Docker App',
  appIconUrl: 'https://cdn-icons-png.flaticon.com/512/919/919853.png',
  dashboardCategory: 'Network & Utilities',
};

export default function App() {
  // 1. Settings state with localStorage persistence
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('dockercreatorpro_settings_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migrazione: non conservare il vecchio percorso personale nei profili già esistenti.
        if (typeof parsed.sourcePath === 'string' && /ScanNowPro|01-PYTHON|SORGENTI/i.test(parsed.sourcePath)) {
          parsed.sourcePath = DEFAULT_SETTINGS.sourcePath;
        }
        if (parsed.zimaHost === '192.168.1.2' || parsed.zimaHost === '192.168.1.150' || parsed.zimaHost === '192.168.1.250') parsed.zimaHost = DEFAULT_SETTINGS.zimaHost;
        if (parsed.zimaUser === 'Alex') parsed.zimaUser = DEFAULT_SETTINGS.zimaUser;
        localStorage.setItem('dockercreatorpro_settings_v2', JSON.stringify(parsed));
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch (e) {}
    return DEFAULT_SETTINGS;
  });

  // 2. Modals and Page Mode state
  const [pageMode, setPageMode] = useState<'deploy' | 'teardown'>('deploy');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showGeneraExeModal, setShowGeneraExeModal] = useState(false);
  const [showTerminal, setShowTerminal] = useState(true);

  // 3. Docker Status
  const [dockerStatus, setDockerStatus] = useState<DockerDesktopStatus | null>({
    isInstalled: true,
    isRunning: true,
    wsl2Active: true,
    version: 'Docker Engine v27.0.3 / Desktop 4.34.2',
    memoryAllocatedMb: 4096,
    containersActive: 1,
    imagesCount: 14,
    lastChecked: new Date().toLocaleTimeString('it-IT'),
  });
  const [checkingDocker, setCheckingDocker] = useState(false);

  // 4. SSH Test State
  const [isTestingSsh, setIsTestingSsh] = useState(false);
  const [sshTestResult, setSshTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // 5. Execution State
  const [isRunning, setIsRunning] = useState(false);
  const [autoMode, setAutoMode] = useState(true);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // 6a. Deploy Pipeline Steps definition
  const buildDeploySteps = (s: AppSettings): GuidedStep[] => [
    {
      id: 1,
      title: '1. Controlla sorgenti e Dockerfile',
      description: `Verifica file sorgenti e Dockerfile (${s.dockerfilePath})`,
      command: `Test-Path "${s.sourcePath}\\${s.dockerfilePath}"`,
      status: 'pending',
    },
    {
      id: 2,
      title: '2. Compila immagine Docker Desktop',
      description: `docker build -f "${s.dockerfilePath}" -t ${s.imageTag} .`,
      command: `docker build -f "${s.dockerfilePath}" -t ${s.imageTag} .`,
      status: 'pending',
    },
    {
      id: 3,
      title: '3. Esporta archivio .TAR locale',
      description: `docker save -o "${s.localTarPath}" ${s.imageTag}`,
      command: `docker save -o "${s.localTarPath}" ${s.imageTag}`,
      status: 'pending',
    },
    {
      id: 4,
      title: '4. Invia file a ZimaOS (SCP)',
      description: `scp -O "${s.localTarPath}" ${s.zimaUser}@${s.zimaHost}:${s.zimaRemoteTarDir}${s.tarFileName}`,
      command: `scp -O "${s.localTarPath}" ${s.zimaUser}@${s.zimaHost}:${s.zimaRemoteTarDir}${s.tarFileName}`,
      status: 'pending',
    },
    {
      id: 5,
      title: '5. Carica immagine su ZimaOS (docker load)',
      description: `ssh ${s.zimaUser}@${s.zimaHost} "docker load -i ${s.zimaRemoteTarDir}${s.tarFileName}"`,
      command: `ssh ${s.zimaUser}@${s.zimaHost} "docker load -i ${s.zimaRemoteTarDir}${s.tarFileName}"`,
      status: 'pending',
    },
    {
      id: 6,
      title: '6. Avvia container & Registra Icona ZimaOS',
      description: s.createZimaDashboardIcon 
        ? `Avvia container e genera manifesto CasaOS con icona "${s.appTitle || s.appName}" (${s.networkMode === 'host' ? 'Rete Host' : `Porta ${s.containerPort}`})`
        : `docker run -d --name ${s.appName} ${s.networkMode === 'host' ? '--network host' : `-p ${s.containerPort}:${s.containerPort}`} -v ${s.volumeMount}`,
      command: `ssh ${s.zimaUser}@${s.zimaHost} "docker run -d --name ${s.appName} ${s.networkMode === 'host' ? '--network host' : `-p ${s.containerPort}:${s.containerPort}`} ${s.enableNetCaps ? '--cap-add=NET_RAW --cap-add=NET_ADMIN' : ''} -v ${s.volumeMount} ${s.createZimaDashboardIcon ? `--label casaos.icon=\\"${s.appIconUrl}\\" --label casaos.title=\\"${s.appTitle || s.appName}\\"` : ''} --restart ${s.restartPolicy} ${s.imageTag}"`,
      status: 'pending',
    },
    {
      id: 7,
      title: '7. Verifica Stato Live & Health Check Dashboard',
      description: `Test di connessione attiva http://${s.zimaHost}:${s.containerPort} e sincronizzazione Desktop ZimaOS`,
      command: `ssh ${s.zimaUser}@${s.zimaHost} "docker ps --filter name=${s.appName} ; curl -I http://127.0.0.1:${s.containerPort}"`,
      status: 'pending',
    },
  ];

  // 6b. Teardown / Cleanup Pipeline Steps definition (5 Passaggi Remoti su ZimaOS)
  const buildTeardownSteps = (s: AppSettings): GuidedStep[] => [
    {
      id: 101,
      title: '1. Ferma e Rimuovi Container su ZimaOS',
      description: `docker stop ${s.appName} && docker rm -f ${s.appName}`,
      command: `ssh ${s.zimaUser}@${s.zimaHost} "docker stop ${s.appName} || true && docker rm -f ${s.appName} || true"`,
      status: 'pending',
    },
    {
      id: 102,
      title: '2. Elimina Immagine Docker su ZimaOS',
      description: `docker rmi -f ${s.imageTag} (libera RAM e storage ZimaOS)`,
      command: `ssh ${s.zimaUser}@${s.zimaHost} "docker rmi -f ${s.imageTag} || true"`,
      status: 'pending',
    },
    {
      id: 103,
      title: '3. Rimuovi Icona & Tile dal Desktop ZimaOS',
      description: `Elimina manifesto e tile "${s.appTitle || s.appName}" da CasaOS/ZimaOS`,
      command: `ssh ${s.zimaUser}@${s.zimaHost} "rm -rf /var/lib/casaos/apps/${s.appName} /DATA/AppData/${s.appName}/docker-compose.yml /etc/casaos/apps/${s.appName} ; systemctl restart casaos-app-management 2>/dev/null || true"`,
      status: 'pending',
    },
    {
      id: 104,
      title: '4. Cancella Archivio .TAR Remoto',
      description: `rm -f /DATA/AppData/Docker/${s.tarFileName} e /AppData/Docker/`,
      command: `ssh ${s.zimaUser}@${s.zimaHost} "rm -f /DATA/AppData/Docker/${s.tarFileName} /AppData/Docker/${s.tarFileName}"`,
      status: 'pending',
    },
    {
      id: 105,
      title: '5. Elimina Dati e Cartelle Persistenti su ZimaOS',
      description: `rm -rf /DATA/AppData/${s.appName} e ${s.zimaDataDir}`,
      command: `ssh ${s.zimaUser}@${s.zimaHost} "rm -rf ${s.zimaDataDir} /DATA/AppData/${s.appName}"`,
      status: 'pending',
    },
  ];

  const [deploySteps, setDeploySteps] = useState<GuidedStep[]>(() => buildDeploySteps(settings));
  const [teardownSteps, setTeardownSteps] = useState<GuidedStep[]>(() => buildTeardownSteps(settings));

  const steps = pageMode === 'deploy' ? deploySteps : teardownSteps;
  const setSteps = pageMode === 'deploy' ? setDeploySteps : setTeardownSteps;

  // Switch mode helper
  const handleSelectPageMode = (mode: 'deploy' | 'teardown') => {
    setPageMode(mode);
    setCurrentStepIndex(0);
    if (mode === 'teardown') {
      addLog('warn', `Modalità cambio: DISINSTALLAZIONE / PULIZIA TOTALE (${settings.appName} su ${settings.zimaHost})`);
    } else {
      addLog('info', `Modalità cambio: COMPILAZIONE & DEPLOY (${settings.appName} su ${settings.zimaHost})`);
    }
  };

  // Sync steps when settings change
  useEffect(() => {
    setDeploySteps((prev) => {
      const fresh = buildDeploySteps(settings);
      return fresh.map((f, i) => {
        if (prev[i]) {
          return {
            ...f,
            status: prev[i].status,
            detail: prev[i].detail,
            executionTime: prev[i].executionTime,
          };
        }
        return f;
      });
    });

    setTeardownSteps((prev) => {
      const fresh = buildTeardownSteps(settings);
      return fresh.map((f, i) => {
        if (prev[i]) {
          return {
            ...f,
            status: prev[i].status,
            detail: prev[i].detail,
            executionTime: prev[i].executionTime,
          };
        }
        return f;
      });
    });
  }, [settings]);

  // 7. Logs Feed
  const [logs, setLogs] = useState<LogMessage[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString('it-IT'),
      level: 'info',
      text: `DockerCreatorPro inizializzato. Target: ${settings.zimaUser}@${settings.zimaHost} (Rete: ${settings.networkMode.toUpperCase()})`,
    },
    {
      id: 'init-2',
      timestamp: new Date().toLocaleTimeString('it-IT'),
      level: 'command',
      text: `docker build -f "${settings.dockerfilePath}" -t ${settings.imageTag} .`,
    },
  ]);

  const addLog = (level: 'info' | 'warn' | 'error' | 'success' | 'command', text: string) => {
    const newLog: LogMessage = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString('it-IT'),
      level,
      text,
    };
    setLogs((prev) => [...prev, newLog]);
  };

  const handleSaveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem('dockercreatorpro_settings_v2', JSON.stringify(newSettings));
    } catch (e) {}
    addLog('success', `Impostazioni salvate: Target ${newSettings.zimaUser}@${newSettings.zimaHost}, App ${newSettings.appName}`);
  };

  const fetchDockerStatus = async () => {
    setCheckingDocker(true);
    try {
      const res = await fetch('/api/docker/status');
      const data = await res.json();
      setDockerStatus(data);
      addLog('info', `Docker Desktop: ${data.version}`);
    } catch (e) {
      addLog('warn', 'Controllo Docker Desktop: Rilevato in modalità locale.');
    } finally {
      setCheckingDocker(false);
    }
  };

  const handleTestSsh = async (): Promise<boolean> => {
    setIsTestingSsh(true);
    setSshTestResult(null);
    try {
      addLog('command', `ssh ${settings.zimaUser}@${settings.zimaHost} -p ${settings.zimaPort} "uname -a"`);
      const res = await fetch('/api/ssh/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          host: settings.zimaHost,
          user: settings.zimaUser,
          port: settings.zimaPort,
          password: settings.zimaPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSshTestResult({ success: true, message: 'Connessione SSH riuscita!' });
        addLog('success', `SSH ${settings.zimaUser}@${settings.zimaHost}: Connessione stabilita con successo`);
        return true;
      } else {
        setSshTestResult({ success: false, message: data.error || 'Connessione SSH fallita' });
        addLog('error', `SSH Fallito: ${data.error}`);
        return false;
      }
    } catch (err: any) {
      setSshTestResult({ success: false, message: err.message });
      addLog('error', `Errore connessione SSH: ${err.message}`);
      return false;
    } finally {
      setIsTestingSsh(false);
    }
  };

  // Execute a single step by index
  const executeSingleStep = async (stepIndex: number): Promise<boolean> => {
    const step = steps[stepIndex];
    if (!step) return false;

    const startTime = Date.now();

    // Mark as running
    setSteps((prev) =>
      prev.map((s, idx) =>
        idx === stepIndex ? { ...s, status: 'running' } : s
      )
    );
    addLog('command', step.command);

    try {
      const res = await fetch('/api/pipeline/execute-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stepId: step.id,
          settings,
        }),
      });

      const data = await res.json();
      const duration = ((Date.now() - startTime) / 1000).toFixed(1) + 's';

      if (data.logs && Array.isArray(data.logs)) {
        data.logs.forEach((l: string) => {
          if (l.includes('OK') || l.includes('successo') || l.includes('Loaded image') || l.includes('completat')) {
            addLog('success', l);
          } else if (l.includes('Disinstalla') || l.includes('Rimozione') || l.includes('Eliminazione')) {
            addLog('warn', l);
          } else {
            addLog('info', l);
          }
        });
      }

      if (data.success) {
        setSteps((prev) =>
          prev.map((s, idx) =>
            idx === stepIndex
              ? {
                  ...s,
                  status: 'completed',
                  detail: data.detail || s.description,
                  executionTime: duration,
                }
              : s
          )
        );
        addLog('success', `Operazione ${step.title} completata in ${duration}`);
        return true;
      } else {
        setSteps((prev) =>
          prev.map((s, idx) =>
            idx === stepIndex
              ? { ...s, status: 'error', detail: data.error || 'Errore durante l\'esecuzione' }
              : s
          )
        );
        addLog('error', `Fase fallita: ${data.error}`);
        return false;
      }
    } catch (err: any) {
      setSteps((prev) =>
        prev.map((s, idx) =>
          idx === stepIndex
            ? { ...s, status: 'error', detail: err.message }
            : s
        )
      );
      addLog('error', `Eccezione: ${err.message}`);
      return false;
    }
  };

  // Run all steps sequentially (1-Click)
  const handleExecuteAll = async () => {
    if (isRunning) return;
    setIsRunning(true);
    addLog('info', `Avvio processo ${pageMode === 'deploy' ? 'di deploy' : 'di disinstallazione'} completo per ${settings.appName}...`);

    for (let i = currentStepIndex; i < steps.length; i++) {
      setCurrentStepIndex(i);
      const success = await executeSingleStep(i);
      if (!success) {
        setIsRunning(false);
        return;
      }
      // Small pause between steps for visual feedback
      await new Promise((r) => setTimeout(r, 400));
    }

    setCurrentStepIndex(steps.length);
    setIsRunning(false);
    
    if (pageMode === 'deploy') {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}
      addLog('success', `Tutti i 7 passaggi sono stati completati con successo! L'app è verificata e online su http://${settings.zimaHost}:${settings.containerPort}`);
    } else {
      addLog('success', `Pulizia e disinstallazione remota completata in 5 passi! Container, immagine Docker, archivio .TAR e icona/tile di "${settings.appName}" su ZimaOS sono stati eliminati. I file locali su Windows sono rimasti intatti.`);
    }
  };

  // Execute step-by-step
  const handleExecuteStep = async (stepIndex: number) => {
    if (isRunning) return;
    setIsRunning(true);

    const success = await executeSingleStep(stepIndex);
    setIsRunning(false);

    if (success) {
      if (stepIndex + 1 < steps.length) {
        setCurrentStepIndex(stepIndex + 1);
      } else {
        setCurrentStepIndex(steps.length);
        if (pageMode === 'deploy') {
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
            });
          } catch (e) {}
        }
      }
    }
  };

  // Reset pipeline
  const handleReset = () => {
    setCurrentStepIndex(0);
    if (pageMode === 'deploy') {
      setDeploySteps(buildDeploySteps(settings));
    } else {
      setTeardownSteps(buildTeardownSteps(settings));
    }
    addLog('info', `Pipeline ${pageMode === 'deploy' ? 'di deploy' : 'di disinstallazione'} resettata.`);
  };

  const isAllCompleted = steps.every((s) => s.status === 'completed');
  const appUrl = `http://${settings.zimaHost}:${settings.containerPort}`;

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* 1. Slim Header */}
      <SlimHeader
        dockerStatus={dockerStatus}
        checkingDocker={checkingDocker}
        onRefreshDocker={fetchDockerStatus}
        onOpenSettings={() => setShowSettingsModal(true)}
        showTerminal={showTerminal}
        onToggleTerminal={() => setShowTerminal(!showTerminal)}
        settings={settings}
        onOpenGeneraExe={() => setShowGeneraExeModal(true)}
        pageMode={pageMode}
        onSelectPageMode={handleSelectPageMode}
      />

      {/* 2. Main Central Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 space-y-3 flex flex-col items-center">
        
        {/* Cinematic Intro Banner with App Purpose Description */}
        <CinematicBanner settings={settings} pageMode={pageMode} />

        {/* Central Guided Timeline Card */}
        {pageMode === 'deploy' ? (
          <GuidedPipelineCard
            steps={steps}
            currentStepIndex={currentStepIndex}
            isRunning={isRunning}
            isAllCompleted={isAllCompleted}
            settings={settings}
            onExecuteStep={handleExecuteStep}
            onExecuteAll={handleExecuteAll}
            onReset={handleReset}
            onOpenSettings={() => setShowSettingsModal(true)}
            autoMode={autoMode}
            onToggleAutoMode={() => setAutoMode(!autoMode)}
            appUrl={appUrl}
          />
        ) : (
          <TeardownPipelineCard
            steps={steps}
            currentStepIndex={currentStepIndex}
            isRunning={isRunning}
            isAllCompleted={isAllCompleted}
            settings={settings}
            onExecuteStep={handleExecuteStep}
            onExecuteAll={handleExecuteAll}
            onReset={handleReset}
            onOpenSettings={() => setShowSettingsModal(true)}
            autoMode={autoMode}
            onToggleAutoMode={() => setAutoMode(!autoMode)}
            onSwitchToDeploy={() => handleSelectPageMode('deploy')}
          />
        )}

        {/* 3. Integrated Terminal Logs (Collapsable - Full Width) */}
        {showTerminal && (
          <div className="w-full animate-fadeIn">
            <TerminalLogs logs={logs} onClear={() => setLogs([])} />
          </div>
        )}

      </main>

      {/* 4. Settings Window Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={settings}
        onSave={handleSaveSettings}
        onTestSsh={handleTestSsh}
        isTestingSsh={isTestingSsh}
        sshTestResult={sshTestResult}
      />

      {/* 5. Genera Exe Modal */}
      <GeneraExeModal
        isOpen={showGeneraExeModal}
        onClose={() => setShowGeneraExeModal(false)}
        onNotify={(title, message) => addLog('info', `[EXE] ${title}: ${message}`)}
      />

      {/* 6. Slim Minimalist Footer */}
      <footer className="border-t border-slate-900 bg-[#06080e] py-3 px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span className="text-slate-400 font-semibold">DockerCreatorPro</span> &bull; Created by Alex Lignola &copy; 2026
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span>ZimaOS: {settings.zimaHost}</span>
            <span>&bull;</span>
            <span className={pageMode === 'deploy' ? 'text-indigo-400' : 'text-rose-400'}>
              Modalità: {pageMode === 'deploy' ? 'Deploy & Build' : 'Eliminazione & Purge'}
            </span>
            <span>&bull;</span>
            <span>Rete: {settings.networkMode.toUpperCase()}</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
