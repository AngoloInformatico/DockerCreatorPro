import React, { useState } from 'react';
import { 
  X, 
  GitBranch, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  Server, 
  ExternalLink, 
  FileCode 
} from 'lucide-react';
import { GitHubActionsConfig } from '../types';

interface GitHubActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

export const GitHubActionsModal: React.FC<GitHubActionsModalProps> = ({
  isOpen,
  onClose,
  onNotify,
}) => {
  const [config, setConfig] = useState<GitHubActionsConfig>({
    repoUrl: 'https://github.com/myuser/my-docker-app',
    branch: 'main',
    dockerRegistry: 'ghcr.io',
    registryUser: 'alexmyfile',
    zimaWebhookUrl: '',
    autoDeployOnPush: true,
  });

  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const yamlContent = `name: DockerCreatorPro CI/CD Pipeline ZimaOS

on:
  push:
    branches: [ "${config.branch}" ]
  workflow_dispatch:

env:
  REGISTRY: ${config.dockerRegistry}
  IMAGE_NAME: \${{ github.repository }}

jobs:
  build-and-deploy-zimaos:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write

    steps:
      - name: 1. Checkout codice sorgente
        uses: actions/checkout@v4

      - name: 2. Configura Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: 3. Login nel Registro (\${{ env.REGISTRY }})
        uses: docker/login-action@v3
        with:
          registry: \${{ env.REGISTRY }}
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - name: 4. Estrazione metadati tag e sha
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}
          tags: |
            type=raw,value=latest
            type=sha,format=short

      - name: 5. Compilazione e Push Immagine con Cache
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: \${{ steps.meta.outputs.tags }}
          labels: \${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: 6. Notifica e Rollout Automatico su ZimaOS
        run: |
          echo "Invio trigger webhook a ZimaOS: ${config.zimaWebhookUrl}"
          curl -s -X POST "${config.zimaWebhookUrl}" \\
            -H "Content-Type: application/json" \\
            -H "Authorization: Bearer \${{ secrets.ZIMAOS_API_KEY }}" \\
            -d '{"action": "pull_and_restart", "image": "\${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:latest"}'
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(yamlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onNotify('Workflow Copiato', 'Incolla il file in .github/workflows/docker-build-zimaos.yml', 'info');
  };

  const handleDownload = () => {
    const blob = new Blob([yamlContent], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'docker-build-zimaos.yml';
    link.click();
    URL.revokeObjectURL(url);
    onNotify('Download Avviato', 'File workflow salvato sul tuo PC.', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <GitBranch className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Integrazione CI/CD GitHub Actions & Deployment Cloud / ZimaOS
              </h3>
              <p className="text-xs text-slate-400">
                Genera automaticamente la pipeline GitHub Actions per compilare l'immagine e aggiornare ZimaOS ad ogni commit.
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

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* Settings Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Branch Principale Git
              </label>
              <input
                type="text"
                value={config.branch}
                onChange={(e) => setConfig({ ...config, branch: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Registro Container (Docker Registry)
              </label>
              <select
                value={config.dockerRegistry}
                onChange={(e) => setConfig({ ...config, dockerRegistry: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
              >
                <option value="ghcr.io">GitHub Container Registry (ghcr.io)</option>
                <option value="docker.io">Docker Hub (docker.io)</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                URL Webhook per Rollout Automatico ZimaOS
              </label>
              <input
                type="text"
                value={config.zimaWebhookUrl}
                onChange={(e) => setConfig({ ...config, zimaWebhookUrl: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                placeholder="https://indirizzo-del-tuo-webhook/api/deploy"
              />
            </div>
          </div>

          {/* YAML Viewer */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5 font-semibold">
                <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                .github/workflows/docker-build-zimaos.yml
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1 border border-slate-700"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiato!' : 'Copia'}</span>
                </button>

                <button
                  onClick={handleDownload}
                  className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Scarica YAML</span>
                </button>
              </div>
            </div>

            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-[11px] text-indigo-200 font-mono overflow-x-auto max-h-64 leading-relaxed">
              {yamlContent}
            </pre>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-900/90 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
          >
            Chiudi
          </button>
        </div>

      </div>
    </div>
  );
};
