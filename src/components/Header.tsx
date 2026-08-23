import React from 'react';
import { 
  Box, 
  Terminal, 
  Layers, 
  FolderDown, 
  Radio, 
  Server, 
  CheckCircle2, 
  AlertTriangle, 
  Play, 
  ExternalLink, 
  FileCode2, 
  Bell, 
  Cpu, 
  Database, 
  GitBranch, 
  Settings,
  Flame,
  ShieldCheck,
  RefreshCw,
  Zap
} from 'lucide-react';
import { DockerDesktopStatus, NotificationItem } from '../types';

interface HeaderProps {
  dockerStatus: DockerDesktopStatus | null;
  checkingDocker: boolean;
  onRefreshDocker: () => void;
  onOpenAutoDeploy: () => void;
  onOpenGeneraExe: () => void;
  onOpenGitHubActions: () => void;
  onOpenIntegrations: () => void;
  onOpenMonitoring: () => void;
  activeTab: 'wizard' | 'monitoring';
  setActiveTab: (tab: 'wizard' | 'monitoring') => void;
  notifications: NotificationItem[];
  onOpenNotifications: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  dockerStatus,
  checkingDocker,
  onRefreshDocker,
  onOpenAutoDeploy,
  onOpenGeneraExe,
  onOpenGitHubActions,
  onOpenIntegrations,
  onOpenMonitoring,
  activeTab,
  setActiveTab,
  notifications,
  onOpenNotifications,
}) => {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header id="main-header" className="bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white font-bold">
              <Box className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
                  DockerCreatorPro
                </span>
                <span className="px-2 py-0.5 text-[10px] uppercase font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full">
                  ZimaOS Edition
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Automazione Immagini, Esportazione .TAR & Deploy ZimaOS
              </p>
            </div>
          </div>

          {/* Navigation Mode */}
          <div className="hidden md:flex items-center bg-slate-800/80 p-1 rounded-lg border border-slate-700/60">
            <button
              id="nav-tab-wizard"
              onClick={() => setActiveTab('wizard')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'wizard'
                  ? 'bg-cyan-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Procedura Guidata
            </button>
            <button
              id="nav-tab-monitoring"
              onClick={() => {
                setActiveTab('monitoring');
                onOpenMonitoring();
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'monitoring'
                  ? 'bg-cyan-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              Monitoraggio Container
            </button>
          </div>

          {/* Right Action Tools & Docker Desktop Health */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Docker Desktop Status Pill */}
            <div 
              id="docker-desktop-status-pill"
              className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                dockerStatus?.isRunning
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-950/40 border-amber-500/30 text-amber-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${dockerStatus?.isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>
                {dockerStatus?.isRunning ? 'Docker Desktop: Attivo' : 'Docker Desktop: Non Rilevato'}
              </span>
              <button
                id="btn-refresh-docker-status"
                onClick={onRefreshDocker}
                title="Ricarica stato Docker Desktop"
                className="hover:text-white p-0.5"
                disabled={checkingDocker}
              >
                <RefreshCw className={`w-3 h-3 ${checkingDocker ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Quick Action: Deploy Automatico 1-Click */}
            <button
              id="btn-open-auto-deploy"
              onClick={onOpenAutoDeploy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 text-xs font-black shadow-md shadow-cyan-500/20 transition transform active:scale-95"
              title="Avvia la procedura completa automatica: Compilazione .tar -> Caricamento ZimaOS -> Container -> Dashboard"
            >
              <Zap className="w-3.5 h-3.5 fill-slate-950" />
              <span>Deploy Automatico (1-Click)</span>
            </button>

            {/* Quick Action: GeneraExe.py */}
            <button
              id="btn-open-genera-exe"
              onClick={onOpenGeneraExe}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition"
              title="Visualizza o scarica GeneraExe.py per creare il file .exe su Windows"
            >
              <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">GeneraExe.py</span>
            </button>

            {/* Quick Action: GitHub Actions */}
            <button
              id="btn-open-github-actions"
              onClick={onOpenGitHubActions}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition"
              title="Integrazione GitHub Actions CI/CD"
            >
              <GitBranch className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden xl:inline">GitHub CI/CD</span>
            </button>

            {/* Quick Action: Integrations (OAuth, DB, Redis) */}
            <button
              id="btn-open-integrations"
              onClick={onOpenIntegrations}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition"
              title="Configura OAuth 2.0, PostgreSQL e Cache Redis"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden xl:inline">OAuth / Redis / DB</span>
            </button>

            {/* Notifications Center Bell */}
            <button
              id="btn-toggle-notifications"
              onClick={onOpenNotifications}
              className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
              title="Notifiche push ed errori critici"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
