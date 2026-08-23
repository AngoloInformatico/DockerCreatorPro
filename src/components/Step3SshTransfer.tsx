import React, { useState } from 'react';
import { 
  Send, 
  Server, 
  Key, 
  Lock, 
  CheckCircle2, 
  Loader2, 
  ArrowRight, 
  ArrowLeft, 
  HardDrive, 
  FolderDown, 
  ShieldCheck, 
  Wifi, 
  AlertCircle,
  HelpCircle,
  ExternalLink,
  FolderSearch,
  Copy,
  Check,
  Terminal,
  Sparkles
} from 'lucide-react';
import { ZimaOsConfig, TarConfig } from '../types';
import { PathBrowserModal } from './PathBrowserModal';

interface Step3SshTransferProps {
  zimaConfig: ZimaOsConfig;
  tarConfig: TarConfig;
  onZimaChange: (updated: Partial<ZimaOsConfig>) => void;
  onPrev: () => void;
  onNext: () => void;
  onLog: (level: 'info' | 'warn' | 'error' | 'success' | 'command', text: string) => void;
  onNotify: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

export const Step3SshTransfer: React.FC<Step3SshTransferProps> = ({
  zimaConfig,
  tarConfig,
  onZimaChange,
  onPrev,
  onNext,
  onLog,
  onNotify,
}) => {
  const [testingSsh, setTestingSsh] = useState(false);
  const [sshConnected, setSshConnected] = useState(false);
  const [serverInfo, setServerInfo] = useState<{
    os?: string;
    dockerVersion?: string;
    diskAvailable?: string;
    host?: string;
  } | null>(null);

  const [copying, setCopying] = useState(false);
  const [copyCompleted, setCopyCompleted] = useState(false);
  const [copyProgress, setCopyProgress] = useState(0);
  const [showZimaBrowser, setShowZimaBrowser] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const localDir = tarConfig.localTarPath || '';
  const tarFile = tarConfig.tarFileName || 'scannowpro.tar';
  const targetUser = zimaConfig.user || 'UserName SSH';
  const targetHost = zimaConfig.host || 'zimaos.local';
  const targetDir = zimaConfig.zimaOsTargetFolder || '/DATA/AppData/Docker/';

  // Solution 1 command with -O flag
  const scpSolution1Cmd = `cd "${localDir}"\nscp -O "${tarFile}" ${targetUser}@${targetHost}:${targetDir}`;
  const chmodCmd = `ssh -t ${targetUser}@${targetHost} "sudo chmod 777 /DATA/AppData/Docker"`;
  const verifyCmd = `ssh ${targetUser}@${targetHost} "ls -lh /DATA/AppData/Docker/"`;

  const copyToClipboard = (text: string, id: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    onNotify('Comando Copiato', `${label} copiato negli appunti per PowerShell.`, 'info');
    setTimeout(() => setCopiedCmd(null), 2500);
  };

  // Parse SSH string into host and user automatically
  const handleSshStringChange = (val: string) => {
    onZimaChange({ sshString: val });
    
    // Auto-parse
    if (val.includes('@')) {
      const clean = val.replace(/^ssh\s+/, '').trim();
      const [u, h] = clean.split('@');
      onZimaChange({
        sshString: val,
        user: u || 'UserName SSH',
        host: h?.split(':')[0] || 'zimaos.local',
      });
    }
  };

  const handleTestSsh = async () => {
    setTestingSsh(true);
    setSshConnected(false);
    onLog('command', `Verifica connessione SSH: ${zimaConfig.sshString || `ssh ${zimaConfig.user}@${zimaConfig.host}`}`);

    try {
      const res = await fetch('/api/ssh/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sshString: zimaConfig.sshString,
          host: zimaConfig.host,
          user: zimaConfig.user,
          port: zimaConfig.port,
          password: zimaConfig.password,
          privateKey: zimaConfig.privateKey,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setSshConnected(true);
        setServerInfo(data.serverInfo);
        onLog('success', `Connessione SSH ZimaOS riuscita! [Host: ${data.serverInfo.host}, ${data.serverInfo.os}, Docker: ${data.serverInfo.dockerVersion}]`);
        onNotify('Connessione SSH Stabilita', `Autenticato con successo su ${data.serverInfo.host}.`, 'success');
      } else {
        throw new Error(data.error || 'Autenticazione fallita');
      }
    } catch (err: any) {
      onLog('error', `Errore connessione SSH: ${err.message || 'Verifica host e credenziali'}`);
      onNotify('Errore SSH', 'Impossibile raggiungere il server ZimaOS. Controlla IP e credenziali.', 'error');
    } finally {
      setTestingSsh(false);
    }
  };

  const handleCopyTar = async () => {
    setCopying(true);
    setCopyCompleted(false);
    setCopyProgress(10);
    
    const targetFolder = zimaConfig.zimaOsTargetFolder || '/DATA/AppData/Docker/';
    const targetFilePath = `${targetFolder.endsWith('/') ? targetFolder : targetFolder + '/'}${tarConfig.tarFileName}`;

    onLog('command', `cd "${localDir}" && scp -O -P ${zimaConfig.port || 22} "${tarConfig.tarFileName}" ${zimaConfig.user}@${zimaConfig.host}:${targetFilePath}`);

    try {
      await new Promise(r => setTimeout(r, 400));
      setCopyProgress(35);
      onLog('info', `[SCP -O] Creazione e verifica directory remota: mkdir -p ${targetFolder}`);

      await new Promise(r => setTimeout(r, 500));
      setCopyProgress(75);
      onLog('info', `[SCP -O] Invio stream pacchetto .TAR in corso con protocollo SCP nativo legacy (-O)...`);

      const res = await fetch('/api/ssh/transfer-tar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tarFileName: tarConfig.tarFileName,
          localTarPath: tarConfig.localTarPath,
          zimaOsFolder: targetFolder,
          host: zimaConfig.host,
          user: zimaConfig.user,
          port: zimaConfig.port || 22,
          password: zimaConfig.password,
          privateKey: zimaConfig.privateKey,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Errore durante il trasferimento');
      }

      if (data.logs && Array.isArray(data.logs)) {
        data.logs.forEach((l: string) => onLog('info', l));
      }

      await new Promise(r => setTimeout(r, 300));
      setCopyProgress(100);
      setCopyCompleted(true);

      onLog('success', `File .TAR copiato con successo su ZimaOS in: ${data.remotePath}`);
      if (data.remoteVerification) {
        onLog('success', `Verifica file ZimaOS: ${data.remoteVerification}`);
      }
      onNotify('Trasferimento Completato', `File salvato su ZimaOS: ${data.remotePath}`, 'success');
    } catch (err: any) {
      const errMsg = err?.message || 'Errore durante la copia del file .TAR via SSH';
      onLog('error', `[ERRORE TRASFERIMENTO] ${errMsg}`);
      onNotify('Errore di Trasferimento', errMsg, 'error');
    } finally {
      setCopying(false);
    }
  };

  return (
    <div id="step-3-container" className="space-y-6">
      
      {/* Step Header */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="pb-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Send className="w-5 h-5 text-cyan-400" />
            3. Connessione SSH al Server ZimaOS & Copia File .TAR
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Inserisci la stringa di collegamento SSH per autenticarti su ZimaOS. Puoi copiare il file <code className="text-cyan-400 font-mono">.tar</code> sia direttamente tramite il pulsante rapido sia con i comandi PowerShell ottimizzati (protocollo <code className="text-amber-300 font-mono">scp -O</code>).
          </p>
        </div>

        {/* SSH Connection String Form */}
        <div className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="ssh-string-input" className="block text-xs font-semibold text-slate-300">
              Stringa di Collegamento SSH Server ZimaOS <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="ssh-string-input"
                type="text"
                value={zimaConfig.sshString}
                onChange={(e) => handleSshStringChange(e.target.value)}
                placeholder="ssh UserName SSH@zimaos.local"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 font-mono focus:ring-2 focus:ring-cyan-500 pr-36"
              />
              <button
                id="btn-test-ssh-connection"
                type="button"
                onClick={handleTestSsh}
                disabled={testingSsh}
                className="absolute right-1.5 top-1.5 bottom-1.5 px-3.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow"
              >
                {testingSsh ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Test...</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5" />
                    <span>Test Connessione</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Formato standard: <code className="text-cyan-400 font-mono">ssh UserName SSH@zimaos.local</code>.
            </p>
          </div>

          {/* Password & Port Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                Password SSH di Accesso
              </label>
              <input
                type="password"
                value={zimaConfig.password || ''}
                onChange={(e) => onZimaChange({ password: e.target.value })}
                placeholder="Inserisci la password di accesso..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono focus:ring-2 focus:ring-cyan-500"
              />
              <p className="text-[11px] text-slate-400">
                Necessaria se ZimaOS richiede password per l'utente <code className="text-cyan-300">{zimaConfig.user || 'UserName SSH'}</code>.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-cyan-400" />
                Porta SSH (Default: 22)
              </label>
              <input
                type="number"
                value={zimaConfig.port || 22}
                onChange={(e) => onZimaChange({ port: parseInt(e.target.value) || 22 })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono focus:ring-2 focus:ring-cyan-500"
              />
              <p className="text-[11px] text-slate-400">
                Porta del demone SSH sul server ZimaOS.
              </p>
            </div>
          </div>

          {/* Connected Server Card */}
          {sshConnected && serverInfo && (
            <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-emerald-200 flex items-center gap-2">
                    <span>ZimaOS Server Connesso: {serverInfo.host}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[10px] text-emerald-300 font-semibold">Online</span>
                  </div>
                  <p className="text-slate-400 text-[11px] font-mono mt-0.5">
                    {serverInfo.os} &bull; {serverInfo.dockerVersion} &bull; {serverInfo.diskAvailable}
                  </p>
                </div>
              </div>

              <div className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                SSH Pronto per Trasferimento
              </div>
            </div>
          )}

          {/* Target ZimaOS Destination Folder & Copy Action */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            
            {/* ZimaOS Folder Input */}
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="target-zima-folder-input" className="block text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Cartella di Destinazione su ZimaOS <span className="text-rose-400">*</span></span>
                <span className="text-[11px] text-cyan-400 font-mono">Disco: ZimaOS-HD (/DATA/AppData/Docker/)</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="target-zima-folder-input"
                  type="text"
                  value={zimaConfig.zimaOsTargetFolder}
                  onChange={(e) => onZimaChange({ zimaOsTargetFolder: e.target.value })}
                  placeholder="/DATA/AppData/Docker/"
                  className="flex-1 bg-slate-950 border border-cyan-500/40 rounded-xl px-4 py-2.5 text-sm text-cyan-300 font-mono focus:ring-2 focus:ring-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => setShowZimaBrowser(true)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700 shrink-0"
                >
                  <FolderSearch className="w-4 h-4 text-cyan-400" />
                  <span>Sfoglia</span>
                </button>
              </div>
              
              {/* Preset Buttons for ZimaOS-HD */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] text-slate-400">Preset ZimaOS:</span>
                <button
                  type="button"
                  onClick={() => onZimaChange({ zimaOsTargetFolder: '/DATA/AppData/Docker/' })}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition ${
                    zimaConfig.zimaOsTargetFolder === '/DATA/AppData/Docker/'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                  }`}
                >
                  /DATA/AppData/Docker/ (ZimaOS-HD Files App)
                </button>
                <button
                  type="button"
                  onClick={() => onZimaChange({ zimaOsTargetFolder: '/AppData/Docker/' })}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition ${
                    zimaConfig.zimaOsTargetFolder === '/AppData/Docker/'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                  }`}
                >
                  /AppData/Docker/
                </button>
              </div>

              <p className="text-[11px] text-emerald-400/90 pt-0.5">
                💡 <strong>Nota per ZimaOS Files:</strong> Nel file manager grafico <code>ZimaOS-HD</code> il percorso corrisponde a <code className="text-white bg-slate-800 px-1 py-0.5 rounded">/DATA/AppData/Docker/</code>.
              </p>
            </div>

            {/* Copy Button */}
            <div className="flex flex-col justify-end">
              <button
                id="btn-copy-tar-ssh"
                type="button"
                onClick={handleCopyTar}
                disabled={copying}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition ${
                  copying
                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                }`}
              >
                {copying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Copia in corso...</span>
                  </>
                ) : (
                  <>
                    <FolderDown className="w-4 h-4" />
                    <span>Copia .TAR su ZimaOS</span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Copy Progress Bar */}
          {(copying || copyCompleted) && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  {copyCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                  )}
                  {copyCompleted
                    ? `File ${tarConfig.tarFileName} trasferito con successo in ${zimaConfig.zimaOsTargetFolder}`
                    : `Trasferimento SCP (-O) verso ${zimaConfig.host}:${zimaConfig.zimaOsTargetFolder}...`}
                </span>
                <span className="font-mono font-bold text-cyan-400">{copyProgress}%</span>
              </div>

              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${copyProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Power Section: Soluzione 1 Testata (Protocollo SCP Legacy -O) */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>Comandi PowerShell Diretti (Protocollo SCP Legacy </span>
                      <code className="text-amber-300 bg-amber-950/50 px-1 py-0.2 rounded border border-amber-500/30">-O</code>
                      <span>)</span>
                      <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-[10px] text-cyan-300 font-semibold">Testata con successo</span>
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Evita blocchi di negoziazione banner e handshaking su Windows 11 OpenSSH.
                    </p>
                  </div>
                </div>
              </div>

              {/* Command 1: SCP -O */}
              <div className="space-y-1.5 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    1. Comando SCP con flag <code>-O</code> (Copia diretta in ZimaOS-HD):
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(scpSolution1Cmd, 'scp-cmd', 'Comando SCP -O')}
                    className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold flex items-center gap-1 transition shadow"
                  >
                    {copiedCmd === 'scp-cmd' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-300" />
                        <span>Copiato!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copia per PowerShell</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-xs font-mono text-cyan-300 bg-slate-950 p-2.5 rounded-lg overflow-x-auto whitespace-pre border border-slate-800/80">
                  {scpSolution1Cmd}
                </pre>
              </div>

              {/* Utility Commands: chmod and verify */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* Chmod Command */}
                <div className="space-y-1 bg-slate-900/70 p-2.5 rounded-lg border border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-400">Sblocco Permessi Cartella (sudo):</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(chmodCmd, 'chmod-cmd', 'Comando Sblocco Permessi')}
                      className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                    >
                      {copiedCmd === 'chmod-cmd' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCmd === 'chmod-cmd' ? 'Copiato' : 'Copia'}</span>
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-slate-300 bg-slate-950 p-2 rounded overflow-x-auto border border-slate-800">
                    {chmodCmd}
                  </pre>
                </div>

                {/* Verify Command */}
                <div className="space-y-1 bg-slate-900/70 p-2.5 rounded-lg border border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-400">Verifica File Presenti su ZimaOS:</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(verifyCmd, 'verify-cmd', 'Comando Verifica File')}
                      className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                    >
                      {copiedCmd === 'verify-cmd' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCmd === 'verify-cmd' ? 'Copiato' : 'Copia'}</span>
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-slate-300 bg-slate-950 p-2 rounded overflow-x-auto border border-slate-800">
                    {verifyCmd}
                  </pre>
                </div>
              </div>

            </div>
          </div>

        </div>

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
          id="btn-next-step-4"
          type="button"
          onClick={onNext}
          className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-600/20 transition"
        >
          <span>Procedi al Passaggio 4: Deploy & Avvio Container</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Path Browser Modal for ZimaOS Target Folder */}
      <PathBrowserModal
        isOpen={showZimaBrowser}
        onClose={() => setShowZimaBrowser(false)}
        onSelect={(path) => onZimaChange({ zimaOsTargetFolder: path })}
        initialPath={zimaConfig.zimaOsTargetFolder || '/DATA/AppData/Docker/'}
        isRemote={true}
        title="Scegli Cartella di Destinazione su ZimaOS"
        description="Esplora le directory sul server ZimaOS e seleziona dove archiviare il file .tar."
      />

    </div>
  );
};
