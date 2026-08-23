export type RuntimeEnv =
  | 'nodejs'
  | 'python'
  | 'fastapi'
  | 'go'
  | 'rust'
  | 'php'
  | 'java'
  | 'static-nginx'
  | 'dotnet'
  | 'custom';

export interface AppSettings {
  // Sources & Docker
  sourcePath: string;
  dockerfilePath: string;
  appName: string;
  imageTag: string;
  localTarPath: string;
  tarFileName: string;
  
  // ZimaOS SSH
  zimaHost: string;
  zimaUser: string;
  zimaPort: number;
  zimaPassword?: string;
  zimaRemoteTarDir: string;
  zimaDataDir: string;

  // Container Runtime options
  containerPort: number;
  networkMode: 'host' | 'bridge';
  enableNetCaps: boolean; // --cap-add=NET_RAW --cap-add=NET_ADMIN
  volumeMount: string; // /DATA/AppData/scannowpro/data:/app/data
  restartPolicy: string; // unless-stopped

  // ZimaOS Dashboard & Icon Integration
  createZimaDashboardIcon: boolean;
  appTitle: string;
  appIconUrl: string;
  dashboardCategory: string;
}

export type StepStatus = 'pending' | 'active' | 'running' | 'completed' | 'error';

export interface GuidedStep {
  id: number;
  title: string;
  description: string;
  command: string;
  status: StepStatus;
  detail?: string;
  executionTime?: string;
}

export interface ProjectConfig {
  sourcePath: string;
  projectName: string;
  runtime: RuntimeEnv;
  version: string;
  port: number;
  containerPort: number;
  envVariables: Array<{ key: string; value: string }>;
  volumeMounts: Array<{ hostPath: string; containerPath: string }>;
  customDockerfile: string;
  useMultiStage: boolean;
  baseImage: string;
}

export interface TarConfig {
  localTarPath: string;
  tarFileName: string;
  imageTag: string;
  zimaOsPath: string; // Default: /AppData/Docker/
  compressionLevel: 'fast' | 'standard' | 'maximum';
  includeMetadataYaml: boolean;
}

export interface ZimaOsConfig {
  sshString: string;
  host: string;
  user: string;
  port: number;
  authType: 'password' | 'key';
  password?: string;
  privateKey?: string;
  zimaOsTargetFolder: string;
  appName: string;
  appTitle: string;
  appDescription: string;
  appCategory: string;
  appIconUrl: string;
  dashboardPort: number;
  autoRestart: boolean;
  cleanOldContainers: boolean;
}

export type PipelineStepId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface LogMessage {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success' | 'command';
  text: string;
  details?: string;
}

export interface DockerDesktopStatus {
  isInstalled: boolean;
  isRunning: boolean;
  wsl2Active: boolean;
  version: string;
  memoryAllocatedMb: number;
  containersActive: number;
  imagesCount: number;
  lastChecked: string;
}

export interface DeployedAppInfo {
  appName: string;
  containerId: string;
  imageName: string;
  dashboardUrl: string;
  zimaOsWebUrl: string;
  status: 'running' | 'starting' | 'stopped' | 'error';
  ipAddress: string;
  port: number;
  deployedAt: string;
  yamlConfig: string;
}

export interface ContainerMetrics {
  id: string;
  name: string;
  status: 'running' | 'stopped' | 'restarting';
  cpuPercent: number;
  memoryUsageMb: number;
  memoryLimitMb: number;
  networkRxKb: number;
  networkTxKb: number;
  uptime: string;
  logs: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

export interface GitHubActionsConfig {
  repoUrl: string;
  branch: string;
  dockerRegistry: 'ghcr.io' | 'docker.io';
  registryUser: string;
  zimaWebhookUrl: string;
  autoDeployOnPush: boolean;
}

export interface IntegrationSettings {
  oauth: {
    enabled: boolean;
    provider: 'github' | 'google' | 'authentik';
    clientId: string;
    clientSecret: string;
    callbackUrl: string;
  };
  postgres: {
    enabled: boolean;
    host: string;
    port: number;
    database: string;
    username: string;
    connectionStatus: 'connected' | 'disconnected' | 'testing';
  };
  redis: {
    enabled: boolean;
    host: string;
    port: number;
    hitRate: number;
    cachedKeysCount: number;
    status: 'connected' | 'standby';
  };
}
