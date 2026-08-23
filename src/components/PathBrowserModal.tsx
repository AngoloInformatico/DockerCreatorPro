import React, { useState, useEffect } from 'react';
import { 
  Folder, 
  FolderOpen, 
  ChevronRight, 
  HardDrive, 
  CornerDownRight, 
  Check, 
  X, 
  FileCode, 
  FileText, 
  Layers,
  ArrowUp,
  RefreshCw,
  FolderPlus,
  Server,
  Network,
  Usb
} from 'lucide-react';

interface FileItem {
  name: string;
  type: 'folder' | 'file';
  size?: string;
  extension?: string;
}

interface DriveItem {
  letter: string;
  name: string;
  icon?: string;
  isDefault?: boolean;
}

interface PathBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selectedPath: string, detectedFiles?: string[]) => void;
  initialPath: string;
  title: string;
  description?: string;
  isRemote?: boolean;
  remoteHost?: string;
}

export const PathBrowserModal: React.FC<PathBrowserModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  initialPath,
  title,
  description,
  isRemote = false,
  remoteHost = 'ZimaOS',
}) => {
  const [currentPath, setCurrentPath] = useState(initialPath || (isRemote ? '/AppData/Docker/' : 'C:\\'));
  const [items, setItems] = useState<FileItem[]>([]);
  const [drives, setDrives] = useState<DriveItem[]>([]);
  const [selectedDrive, setSelectedDrive] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);

  // Fetch available drives (C:, D:, E:, F:, ZimaOS volumes)
  const fetchDrives = async () => {
    try {
      const res = await fetch(`/api/fs/drives?isRemote=${isRemote}`);
      const data = await res.json();
      if (data.success && data.drives) {
        setDrives(data.drives);
      }
    } catch (e) {
      console.error('Error loading drives:', e);
    }
  };

  const fetchDirectory = async (targetPath: string) => {
    setLoading(true);
    setSelectedItem(null);
    try {
      const res = await fetch('/api/fs/browse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: targetPath,
          isRemote,
          remoteHost,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCurrentPath(data.currentPath);
        setItems(data.items || []);
        
        // Sync active drive
        if (!isRemote) {
          const letter = data.currentPath.substring(0, 2).toUpperCase();
          setSelectedDrive(letter.includes(':') ? letter + '\\' : 'C:\\');
        } else {
          setSelectedDrive(data.currentPath);
        }
      }
    } catch (e) {
      console.error('Error browsing folder:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const startPath = initialPath || (isRemote ? '/AppData/Docker/' : 'C:\\');
      setCurrentPath(startPath);
      fetchDrives();
      fetchDirectory(startPath);
    }
  }, [isOpen, initialPath, isRemote]);

  if (!isOpen) return null;

  const handleSelectDrive = (driveLetter: string) => {
    setSelectedDrive(driveLetter);
    fetchDirectory(driveLetter);
  };

  const handleNavigateInto = (item: FileItem) => {
    if (item.type !== 'folder') return;
    const separator = isRemote || currentPath.includes('/') ? '/' : '\\';
    let newP = currentPath.endsWith(separator)
      ? `${currentPath}${item.name}`
      : `${currentPath}${separator}${item.name}`;
    fetchDirectory(newP);
  };

  const handleNavigateUp = () => {
    const isUnix = isRemote || currentPath.includes('/');
    const separator = isUnix ? '/' : '\\';
    const parts = currentPath.split(separator).filter(Boolean);
    
    // If we're at a Windows root like "C:\" or "D:\"
    if (!isUnix && parts.length <= 1) {
      const driveRoot = (parts[0] || 'C:').toUpperCase() + '\\';
      fetchDirectory(driveRoot);
      return;
    }

    if (parts.length <= 1) {
      fetchDirectory(isUnix ? '/' : 'C:\\');
      return;
    }
    parts.pop();
    const upPath = isUnix ? '/' + parts.join('/') : parts.join('\\');
    fetchDirectory(upPath || (isUnix ? '/' : 'C:\\'));
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    const separator = isRemote || currentPath.includes('/') ? '/' : '\\';
    const folderToCreate = currentPath.endsWith(separator)
      ? `${currentPath}${newFolderName.trim()}`
      : `${currentPath}${separator}${newFolderName.trim()}`;

    try {
      await fetch('/api/fs/mkdir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: folderToCreate,
          isRemote,
        }),
      });
      setNewFolderName('');
      setShowNewFolder(false);
      fetchDirectory(folderToCreate);
    } catch (e) {}
  };

  const handleConfirmSelection = () => {
    const detectedFiles = items
      .filter((i) => i.type === 'file')
      .map((i) => i.name);
    onSelect(currentPath, detectedFiles);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0f1016] border border-slate-700/80 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {title}
                {isRemote && (
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-500/30">
                    Host ZimaOS
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400">
                {description || 'Sfoglia qualsiasi disco (C:, D:, E:, F:...) e cartella per selezionare la destinazione.'}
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

        {/* Multi-Drive Selector Bar (C:, D:, E:, F:, USB, NAS, ZimaOS Volumes) */}
        <div className="px-6 py-2.5 bg-[#090a0f] border-b border-slate-800 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-slate-400 font-semibold text-[11px] whitespace-nowrap flex items-center gap-1">
            <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
            <span>Unità e Dischi:</span>
          </span>
          {drives.map((drv) => {
            const isCurrent = currentPath.toLowerCase().startsWith(drv.letter.toLowerCase());
            return (
              <button
                key={drv.letter}
                type="button"
                onClick={() => handleSelectDrive(drv.letter)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-mono whitespace-nowrap transition flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300 font-bold shadow-sm shadow-cyan-900/30'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {drv.icon === 'network' ? (
                  <Network className="w-3.5 h-3.5 text-indigo-400" />
                ) : drv.icon === 'server' ? (
                  <Server className="w-3.5 h-3.5 text-cyan-400" />
                ) : (
                  <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                )}
                <span>{drv.name}</span>
              </button>
            );
          })}
        </div>

        {/* Path breadcrumb / input */}
        <div className="p-4 bg-slate-950/50 border-b border-slate-800 flex items-center gap-2">
          <button
            type="button"
            onClick={handleNavigateUp}
            title="Sali di un livello"
            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition shrink-0"
          >
            <ArrowUp className="w-4 h-4" />
          </button>

          <div className="flex-1 flex items-center bg-[#090a0f] border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-slate-200 overflow-hidden">
            <span className="text-cyan-400 mr-2 shrink-0">
              {isRemote ? 'zimaos:' : 'path:'}
            </span>
            <input
              type="text"
              value={currentPath}
              onChange={(e) => setCurrentPath(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') fetchDirectory(currentPath);
              }}
              className="bg-transparent border-none outline-none text-slate-100 font-mono text-xs w-full focus:ring-0"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchDirectory(currentPath)}
            title="Ricarica cartella"
            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowNewFolder(!showNewFolder)}
            title="Crea nuova cartella"
            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-cyan-400 hover:bg-slate-800 transition shrink-0"
          >
            <FolderPlus className="w-4 h-4" />
          </button>
        </div>

        {/* New Folder Inline Form */}
        {showNewFolder && (
          <div className="px-4 py-2.5 bg-cyan-950/30 border-b border-cyan-500/20 flex items-center gap-2">
            <span className="text-xs text-cyan-300">Nuova cartella:</span>
            <input
              type="text"
              placeholder="Nome cartella..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFolder();
              }}
              className="flex-1 bg-slate-900 border border-cyan-500/40 rounded-lg px-2.5 py-1 text-xs text-slate-100 outline-none focus:ring-1 focus:ring-cyan-400 font-mono"
            />
            <button
              onClick={handleCreateFolder}
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-lg transition"
            >
              Crea
            </button>
            <button
              onClick={() => setShowNewFolder(false)}
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Folder Content Listing */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1 min-h-[260px] max-h-[360px] bg-[#090a0f]/80">
          {loading ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-400 gap-2 text-xs">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
              <span>Caricamento contenuto cartella...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-500 gap-2 text-xs">
              <Folder className="w-8 h-8 opacity-40" />
              <span>Cartella vuota (nessun file o sottocartella presente)</span>
            </div>
          ) : (
            items.map((item) => {
              const isFolder = item.type === 'folder';
              return (
                <div
                  key={item.name}
                  onDoubleClick={() => isFolder && handleNavigateInto(item)}
                  onClick={() => setSelectedItem(item.name)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs transition cursor-pointer border ${
                    selectedItem === item.name
                      ? 'bg-cyan-950/50 border-cyan-500/60 text-cyan-200'
                      : 'border-transparent hover:bg-slate-800/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isFolder ? (
                      <Folder className="w-4 h-4 text-cyan-400 shrink-0" />
                    ) : item.name.endsWith('.tar') ? (
                      <Layers className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : item.name.includes('Docker') || item.name.endsWith('.py') || item.name.endsWith('.json') || item.name.endsWith('.js') || item.name.endsWith('.ts') ? (
                      <FileCode className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="font-mono truncate">{item.name}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono shrink-0">
                    {isFolder ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNavigateInto(item);
                        }}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-cyan-600 hover:text-white text-slate-400 text-[10px] transition flex items-center gap-1"
                      >
                        <span>Apri</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <span>{item.size || ''}</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900/90 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-300 font-mono truncate max-w-full">
            <span className="text-slate-500">Cartella attiva: </span>
            <strong className="text-cyan-300">{currentPath}</strong>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              Annulla
            </button>
            <button
              type="button"
              onClick={handleConfirmSelection}
              className="flex-1 sm:flex-initial px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-900/30"
            >
              <Check className="w-4 h-4" />
              <span>Seleziona Questa Cartella</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
