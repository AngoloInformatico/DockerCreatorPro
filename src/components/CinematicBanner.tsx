import React from 'react';
import { 
  Server, 
  Zap, 
  CheckCircle2, 
  Radio,
  Cpu,
  ShieldCheck
} from 'lucide-react';
import { AppSettings } from '../types';

interface CinematicBannerProps {
  settings: AppSettings;
  pageMode: 'deploy' | 'teardown';
}

export const CinematicBanner: React.FC<CinematicBannerProps> = ({ settings, pageMode }) => {
  const isDeploy = pageMode === 'deploy';

  return (
    <div className={`w-full relative overflow-hidden rounded-2xl border transition-all duration-500 ${
      isDeploy 
        ? 'border-indigo-500/30 bg-gradient-to-br from-[#0c1224]/90 via-[#070b16]/95 to-[#04060c] cinematic-glow cinematic-rim-light' 
        : 'border-rose-900/40 bg-gradient-to-br from-[#160a12]/90 via-[#0f070c]/95 to-[#050305] cinematic-glow-rose cinematic-rim-light-rose'
    } px-4 py-3.5 sm:px-6 sm:py-4 backdrop-blur-xl`}>
      
      {/* Sci-Fi HUD Corner Brackets */}
      <div className={`hud-corner ${isDeploy ? 'hud-corner-tl' : 'hud-corner-rose-tl'}`} />
      <div className={`hud-corner ${isDeploy ? 'hud-corner-tr' : 'hud-corner-rose-tr'}`} />
      <div className={`hud-corner ${isDeploy ? 'hud-corner-bl' : 'hud-corner-rose-bl'}`} />
      <div className={`hud-corner ${isDeploy ? 'hud-corner-br' : 'hud-corner-rose-br'}`} />

      {/* Cinematic Laser Sweep Accent (Top-Right ambient pulse) */}
      <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-30 animate-pulse-slow" 
        style={{ background: isDeploy ? 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, rgba(6,182,212,0.1) 70%, transparent 100%)' : 'radial-gradient(circle, rgba(244,63,94,0.4) 0%, rgba(249,115,22,0.1) 70%, transparent 100%)' }} 
      />
      <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-25"
        style={{ background: isDeploy ? 'radial-gradient(circle, rgba(6,182,212,0.3) 0%, transparent 70%)' : 'radial-gradient(circle, rgba(234,88,12,0.3) 0%, transparent 70%)' }}
      />
      
      {/* Background cinematic grid texture */}
      <div className="absolute inset-0 cinematic-grid opacity-25 pointer-events-none" />

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        
        {/* Left Descriptive Pitch */}
        <div className="space-y-1.5 max-w-4xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border shadow-sm ${
              isDeploy 
                ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' 
                : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
            }`}>
              <Zap className={`w-2.5 h-2.5 ${isDeploy ? 'text-cyan-400 fill-cyan-400' : 'text-rose-400 fill-rose-400'}`} />
              Automazione Docker &bull; CasaOS / ZimaOS
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
              <CheckCircle2 className="w-2.5 h-2.5" />
              {isDeploy ? '1-Click Deploy Pipeline (7 Passi)' : 'Disinstallazione Remota (5 Passi)'}
            </span>

            {/* Cinematic Telemetry pill */}
            <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-mono text-slate-400/80 bg-slate-900/60 border border-slate-800 px-2 py-0.5 rounded-md">
              <Radio className="w-2.5 h-2.5 text-cyan-400 animate-pulse" />
              HUD // SYS.DECK 2.4
            </span>
          </div>

          <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-white tracking-tight leading-snug">
            Crea, compila e installa i tuoi <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-cyan-200 to-teal-300 font-black">Container Docker su CasaOS & ZimaOS</span> con icona desktop automatica.
          </h2>

          <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed font-normal">
            Questa applicazione trasforma i tuoi progetti locali e Dockerfile in pacchetti TAR ottimizzati, li trasferisce tramite SSH/SCP al tuo server ZimaOS, avvia i container con rete Host e registra automaticamente l'icona interattiva sul Desktop della Dashboard.
          </p>
        </div>

        {/* Right Live Target Capsule with HUD styling */}
        <div className="shrink-0 flex items-center gap-2 sm:gap-3 self-start md:self-center">
          <div className="relative group">
            <div className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border shadow-xl backdrop-blur-md ${
              isDeploy 
                ? 'bg-[#090e1c]/95 border-indigo-500/35 group-hover:border-cyan-400/50' 
                : 'bg-[#180b12]/95 border-rose-900/50 group-hover:border-rose-500/50'
            } transition-all duration-300`}>
              
              <div className={`w-9 h-9 rounded-lg p-0.5 shrink-0 shadow-md ${
                isDeploy 
                  ? 'bg-gradient-to-tr from-indigo-600 via-cyan-500 to-indigo-400 shadow-indigo-500/30' 
                  : 'bg-gradient-to-tr from-rose-600 via-orange-500 to-rose-400 shadow-rose-500/30'
              }`}>
                <div className="w-full h-full bg-[#0d1424] rounded-[6px] flex items-center justify-center text-cyan-400">
                  <Server className={`w-4.5 h-4.5 ${isDeploy ? 'text-cyan-400' : 'text-rose-400'}`} />
                </div>
              </div>

              <div className="text-left font-mono">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Target ZimaOS</span>
                  <span className="text-[8px] px-1 py-0.2 rounded bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/30">ONLINE</span>
                </div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5 leading-tight mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
                  <span>{settings.zimaUser}@{settings.zimaHost}</span>
                </div>
                <div className={`text-[10px] mt-0.5 truncate max-w-[140px] font-semibold ${isDeploy ? 'text-indigo-300' : 'text-rose-300'}`}>
                  {settings.appName} &bull; :{settings.containerPort}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
