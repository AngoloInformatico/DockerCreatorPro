import React, { useState, useEffect } from 'react';
import { 
  X, 
  Database, 
  KeyRound, 
  Flame, 
  CheckCircle2, 
  Check, 
  RefreshCw, 
  Layers, 
  HardDrive, 
  Server,
  Zap
} from 'lucide-react';
import { IntegrationSettings } from '../types';

interface IntegrationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

export const IntegrationsModal: React.FC<IntegrationsModalProps> = ({
  isOpen,
  onClose,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<'oauth' | 'postgres' | 'redis'>('redis');
  
  const [oauthConfig, setOauthConfig] = useState({
    enabled: true,
    provider: 'github' as 'github' | 'google' | 'authentik',
    clientId: 'dcp_oauth_9481a82',
    clientSecret: '••••••••••••••••••••••••',
    callbackUrl: 'http://localhost:3000/api/auth/callback',
  });

  const [postgresConfig, setPostgresConfig] = useState({
    enabled: true,
    host: '127.0.0.1',
    port: 5432,
    database: 'dockercreatorpro_db',
    username: 'postgres_admin',
    status: 'connected' as 'connected' | 'disconnected',
  });

  const [redisStats, setRedisStats] = useState({
    status: 'connected',
    host: '127.0.0.1:6379',
    hitRate: 94.6,
    cachedKeysCount: 142,
    memoryUsed: '3.4 MB',
    frequentQueriesCached: [
      'docker:templates:catalog',
      'zimaos:host:capabilities',
      'build:layer:hash:cache',
      'user:oauth:session_cache',
    ],
  });

  if (!isOpen) return null;

  const handleSave = () => {
    onNotify('Impostazioni Salvate', 'Configurazioni OAuth, PostgreSQL e Redis aggiornate.', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Integrazioni: OAuth 2.0, PostgreSQL & Cache Redis
              </h3>
              <p className="text-xs text-slate-400">
                Gestione dell'autenticazione OAuth 2.0, persistenza dati e accelerazione query con Redis.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs Bar */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-6 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('redis')}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 ${
              activeTab === 'redis'
                ? 'bg-slate-900 text-rose-400 border-t-2 border-rose-500 border-x border-slate-800'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Cache Redis
          </button>

          <button
            onClick={() => setActiveTab('postgres')}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 ${
              activeTab === 'postgres'
                ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500 border-x border-slate-800'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            PostgreSQL DB
          </button>

          <button
            onClick={() => setActiveTab('oauth')}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 ${
              activeTab === 'oauth'
                ? 'bg-slate-900 text-cyan-400 border-t-2 border-cyan-500 border-x border-slate-800'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            OAuth 2.0 Auth
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* REDIS TAB */}
          {activeTab === 'redis' && (
            <div className="space-y-4">
              <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-rose-300 flex items-center gap-2">
                      <span>Redis In-Memory Cache Engine</span>
                      <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-[10px] text-rose-300 font-mono">ATTIVO</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Ottimizza la velocità delle query frequenti e il riuso dei layer di build Docker.
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-mono font-bold text-rose-400">
                    {redisStats.hitRate}%
                  </div>
                  <div className="text-[10px] text-slate-400">Cache Hit Rate</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Chiavi in Cache</span>
                  <div className="text-base font-bold font-mono text-slate-100 mt-0.5">{redisStats.cachedKeysCount}</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Memoria Allocata</span>
                  <div className="text-base font-bold font-mono text-slate-100 mt-0.5">{redisStats.memoryUsed}</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Query e Cache Key Frequenti Ottimizzate:
                </label>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1">
                  {redisStats.frequentQueriesCached.map((q, i) => (
                    <div key={i} className="flex items-center justify-between text-slate-300">
                      <span className="text-rose-300">{q}</span>
                      <span className="text-slate-500 text-[10px]">TTL: 300s &bull; HIT</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* POSTGRES TAB */}
          {activeTab === 'postgres' && (
            <div className="space-y-4">
              <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-300">
                      PostgreSQL Data Persistence
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Archiviazione persistente delle configurazioni host, build storiche e token.
                    </p>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[10px] text-emerald-300 font-bold border border-emerald-500/30">
                  Connesso
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Host PostgreSQL</label>
                  <input
                    type="text"
                    value={postgresConfig.host}
                    onChange={(e) => setPostgresConfig({ ...postgresConfig, host: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Porta</label>
                  <input
                    type="number"
                    value={postgresConfig.port}
                    onChange={(e) => setPostgresConfig({ ...postgresConfig, port: parseInt(e.target.value) || 5432 })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-300">Nome Database</label>
                <input
                  type="text"
                  value={postgresConfig.database}
                  onChange={(e) => setPostgresConfig({ ...postgresConfig, database: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                />
              </div>
            </div>
          )}

          {/* OAUTH TAB */}
          {activeTab === 'oauth' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-300">Provider OAuth 2.0</label>
                <select
                  value={oauthConfig.provider}
                  onChange={(e) => setOauthConfig({ ...oauthConfig, provider: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value="github">GitHub OAuth 2.0</option>
                  <option value="google">Google Cloud OAuth</option>
                  <option value="authentik">Authentik / Keycloak (Self-hosted)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-300">Client ID</label>
                <input
                  type="text"
                  value={oauthConfig.clientId}
                  onChange={(e) => setOauthConfig({ ...oauthConfig, clientId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-300">URL di Callback / Redirect</label>
                <input
                  type="text"
                  value={oauthConfig.callbackUrl}
                  onChange={(e) => setOauthConfig({ ...oauthConfig, callbackUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                />
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">I moduli sono sincronizzati con l'ambiente backend.</span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Annulla
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow"
            >
              Salva Configurazione
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
