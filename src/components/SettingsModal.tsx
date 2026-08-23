import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  Folder, 
  FileCode, 
  Server, 
  Key, 
  Layers, 
  Check, 
  AlertCircle, 
  RotateCcw, 
  Radio, 
  Wifi, 
  ShieldCheck, 
  HardDrive,
  Eye,
  EyeOff,
  Terminal,
  LayoutGrid,
  Image as ImageIcon,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
  onTestSsh: () => Promise<boolean>;
  isTestingSsh: boolean;
  sshTestResult: { success: boolean; message: string } | null;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
  onTestSsh,
  isTestingSsh,
  sshTestResult,
}) => {
  const [formData, setFormData] = useState<AppSettings>({ ...settings });
  const [activeTab, setActiveTab] = useState<'sources' | 'ssh' | 'container' | 'dashboard'>('sources');
  const [showPassword, setShowPassword] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleChange = (field: keyof AppSettings, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onSave(formData);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  const handleResetDefaults = () => {
    setFormData({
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
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                Impostazioni Docker & ZimaOS
              </h2>
              <p className="text-xs text-slate-400">
                Configura i percorsi sorgenti, credenziali SSH e opzioni del container
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/30 px-6 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('sources')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
              activeTab === 'sources'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Folder className="w-4 h-4" />
            Sorgenti & Dockerfile
          </button>
          <button
            onClick={() => setActiveTab('ssh')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
              activeTab === 'ssh'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Server className="w-4 h-4" />
            Server SSH & ZimaOS
          </button>
          <button
            onClick={() => setActiveTab('container')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
              activeTab === 'container'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            Rete & Runtime
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
              activeTab === 'dashboard'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Icona & Dashboard ZimaOS
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          
          {/* TAB 1: SORGENTI & DOCKERFILE */}
          {activeTab === 'sources' && (
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 font-medium mb-1 flex items-center gap-1.5">
                  <Folder className="w-3.5 h-3.5 text-indigo-400" />
                  Percorso Cartella Progetto (Windows)
                </label>
                <input
                  type="text"
                  value={formData.sourcePath}
                  onChange={(e) => handleChange('sourcePath', e.target.value)}
                  placeholder="C:\\Projects\\MyDockerApp"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1 flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                    Posizione Dockerfile
                  </label>
                  <input
                    type="text"
                    value={formData.dockerfilePath}
                    onChange={(e) => handleChange('dockerfilePath', e.target.value)}
                    placeholder="Docker\Dockerfile"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    Es: Docker\Dockerfile oppure Dockerfile
                  </span>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1 flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
                    File .TAR Locale
                  </label>
                  <input
                    type="text"
                    value={formData.localTarPath}
                    onChange={(e) => {
                      const val = e.target.value;
                      handleChange('localTarPath', val);
                      const base = val.split(/[/\\]/).pop() || 'scannowpro.tar';
                      handleChange('tarFileName', base);
                    }}
                    placeholder="Docker\scannowpro.tar"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Nome Container / Servizio
                  </label>
                  <input
                    type="text"
                    value={formData.appName}
                    onChange={(e) => handleChange('appName', e.target.value)}
                    placeholder="scannowpro"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Tag Immagine Docker
                  </label>
                  <input
                    type="text"
                    value={formData.imageTag}
                    onChange={(e) => handleChange('imageTag', e.target.value)}
                    placeholder="scannowpro:v1.0.0"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SSH & ZIMAOS */}
          {activeTab === 'ssh' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-medium mb-1 flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-indigo-400" />
                    Host / IP Server ZimaOS
                  </label>
                  <input
                    type="text"
                    value={formData.zimaHost}
                    onChange={(e) => handleChange('zimaHost', e.target.value)}
                  placeholder="zimaos.local o IP del server"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Porta SSH
                  </label>
                  <input
                    type="number"
                    value={formData.zimaPort}
                    onChange={(e) => handleChange('zimaPort', Number(e.target.value))}
                    placeholder="22"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Utente SSH
                  </label>
                  <input
                    type="text"
                    value={formData.zimaUser}
                    onChange={(e) => handleChange('zimaUser', e.target.value)}
                  placeholder="UserName SSH"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-indigo-400" />
                    Password SSH (Opzionale se c'è chiave)
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.zimaPassword || ''}
                      onChange={(e) => handleChange('zimaPassword', e.target.value)}
                      placeholder="Password SSH"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none pr-8"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Cartella Remota per file .TAR
                  </label>
                  <input
                    type="text"
                    value={formData.zimaRemoteTarDir}
                    onChange={(e) => handleChange('zimaRemoteTarDir', e.target.value)}
                    placeholder="/DATA/AppData/Docker/"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Cartella Dati Persistenti su ZimaOS
                  </label>
                  <input
                    type="text"
                    value={formData.zimaDataDir}
                    onChange={(e) => handleChange('zimaDataDir', e.target.value)}
                    placeholder="/DATA/AppData/scannowpro/data"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* SSH Test Button & Status */}
              <div className="pt-2 flex items-center justify-between bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onTestSsh}
                    disabled={isTestingSsh}
                    className="px-3 py-1.5 bg-indigo-600/80 hover:bg-indigo-600 text-white rounded-lg font-medium text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    {isTestingSsh ? 'Test in corso...' : 'Testa Connessione SSH'}
                  </button>
                </div>
                {sshTestResult && (
                  <div className={`text-[11px] flex items-center gap-1.5 ${sshTestResult.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {sshTestResult.success ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    <span>{sshTestResult.message}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: CONTAINER & RUNTIME */}
          {activeTab === 'container' && (
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-indigo-400" />
                  Modalità di Rete Container
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleChange('networkMode', 'host')}
                    className={`p-3 rounded-xl border text-left transition flex flex-col gap-1 ${
                      formData.networkMode === 'host'
                        ? 'border-indigo-500 bg-indigo-500/10 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-xs">
                      <span>Rete Host (--network host)</span>
                      {formData.networkMode === 'host' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      Consigliata per Network Scanner (ARP, ICMP, discovery LAN diretta)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleChange('networkMode', 'bridge')}
                    className={`p-3 rounded-xl border text-left transition flex flex-col gap-1 ${
                      formData.networkMode === 'bridge'
                        ? 'border-indigo-500 bg-indigo-500/10 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-xs">
                      <span>Bridge Mappato (-p 5000:5000)</span>
                      {formData.networkMode === 'bridge' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      Isolamento standard su singola porta esposta
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Porta Applicazione / Web UI
                  </label>
                  <input
                    type="number"
                    value={formData.containerPort}
                    onChange={(e) => handleChange('containerPort', Number(e.target.value))}
                    placeholder="5000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Restart Policy
                  </label>
                  <input
                    type="text"
                    value={formData.restartPolicy}
                    onChange={(e) => handleChange('restartPolicy', e.target.value)}
                    placeholder="unless-stopped"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Montaggio Volumi Persistenti (-v)
                </label>
                <input
                  type="text"
                  value={formData.volumeMount}
                  onChange={(e) => handleChange('volumeMount', e.target.value)}
                  placeholder="/DATA/AppData/scannowpro/data:/app/data"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                <input
                  type="checkbox"
                  id="enableNetCaps"
                  checked={formData.enableNetCaps}
                  onChange={(e) => handleChange('enableNetCaps', e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="enableNetCaps" className="text-xs text-slate-300 cursor-pointer">
                  <span className="font-semibold text-white block">Privilegi di rete avanzati</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    --cap-add=NET_RAW --cap-add=NET_ADMIN (consente ping e scansione ARP nativa)
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 4: ICONA & DASHBOARD ZIMAOS */}
          {activeTab === 'dashboard' && (
            <div className="space-y-5">
              
              {/* Enable toggle */}
              <div className="flex items-center justify-between bg-indigo-950/20 p-3.5 rounded-xl border border-indigo-500/30">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                    <LayoutGrid className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block text-xs">Crea icona nella Dashboard di ZimaOS</span>
                    <span className="text-[11px] text-slate-400">
                      Registra automaticamente l'icona con collegamento cliccabile sulla schermata di ZimaOS / CasaOS
                    </span>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.createZimaDashboardIcon}
                    onChange={(e) => handleChange('createZimaDashboardIcon', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              {/* Live Preview Box */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider">Anteprima Icona su ZimaOS</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Così apparirà il widget cliccabile sulla scrivania di ZimaOS
                  </p>
                  <div className="mt-2 flex items-center gap-2 font-mono text-[11px] text-indigo-400">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>http://{formData.zimaHost}:{formData.containerPort}/</span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-[#131b2e] border border-indigo-500/30 shadow-lg shadow-indigo-500/10 min-w-[100px]">
                  <div className="w-14 h-14 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center p-2 overflow-hidden shadow-inner">
                    {formData.appIconUrl ? (
                      <img 
                        src={formData.appIconUrl} 
                        alt="Icon Preview" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-500" />
                    )}
                  </div>
                  <span className="font-bold text-[11px] text-white text-center max-w-[90px] truncate">
                    {formData.appTitle || formData.appName || 'App'}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">
                    Online
                  </span>
                </div>
              </div>

              {/* Icon URL input */}
              <div>
                <label className="block text-slate-300 font-medium mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                    URL Icona Applicazione (PNG, SVG o JPG)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Link HTTPS pubblico</span>
                </label>
                <input
                  type="text"
                  value={formData.appIconUrl}
                  onChange={(e) => handleChange('appIconUrl', e.target.value)}
                  placeholder="https://cdn-icons-png.flaticon.com/512/919/919853.png"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Questo URL verrà memorizzato nei metadati <span className="font-mono text-indigo-300">x-casaos.icon</span> e visualizzato come icona dell'app.
                </p>
              </div>

              {/* Quick Presets for Icons */}
              <div>
                <span className="block text-[11px] text-slate-400 font-medium mb-2">Preset Icone Rapide:</span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
                    { name: 'Radar/Rete', url: 'https://cdn-icons-png.flaticon.com/512/919/919853.png' },
                    { name: 'Docker', url: 'https://cdn-icons-png.flaticon.com/512/919/919853.png' },
                    { name: 'Sicurezza', url: 'https://cdn-icons-png.flaticon.com/512/2092/2092663.png' },
                    { name: 'Python', url: 'https://cdn-icons-png.flaticon.com/512/5968/5968350.png' },
                    { name: 'Server', url: 'https://cdn-icons-png.flaticon.com/512/1006/1006771.png' },
                    { name: 'Web Tool', url: 'https://cdn-icons-png.flaticon.com/512/1055/1055687.png' },
                  ].map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => handleChange('appIconUrl', preset.url)}
                      className={`p-2 rounded-lg border flex flex-col items-center gap-1 text-[10px] transition ${
                        formData.appIconUrl === preset.url
                          ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200'
                          : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <img 
                        src={preset.url} 
                        alt={preset.name} 
                        referrerPolicy="no-referrer"
                        className="w-5 h-5 object-contain" 
                      />
                      <span className="truncate max-w-[50px]">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title on Dashboard & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Titolo Visualizzato su Dashboard
                  </label>
                  <input
                    type="text"
                    value={formData.appTitle}
                    onChange={(e) => handleChange('appTitle', e.target.value)}
                  placeholder="My Docker App"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Categoria Dashboard ZimaOS
                  </label>
                  <input
                    type="text"
                    value={formData.dashboardCategory}
                    onChange={(e) => handleChange('dashboardCategory', e.target.value)}
                    placeholder="Network & Utilities"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-xl text-[11px] text-slate-400 space-y-1">
                <div className="flex items-center gap-1.5 text-indigo-300 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Come funziona con "Avvia tutto in 1-Click":</span>
                </div>
                <p>
                  Quando esegui il deploy, l'applicazione configura il manifesto ZimaOS/CasaOS con l'etichetta dell'icona e l'URL diretto <span className="font-mono text-slate-200">http://{formData.zimaHost}:{formData.containerPort}/</span>, registrando l'icona sul desktop di ZimaOS in un solo click!
                </p>
              </div>

            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-xs text-slate-400 hover:text-indigo-400 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ripristina impostazioni predefinite
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
            >
              Annulla
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
            >
              {savedSuccess ? <Check className="w-4 h-4" /> : null}
              {savedSuccess ? 'Salvato!' : 'Salva Impostazioni'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
