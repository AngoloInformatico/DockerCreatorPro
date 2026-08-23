import React from 'react';
import { 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  X, 
  Trash2 
} from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationToastProps {
  notifications: NotificationItem[];
  isOpen: boolean;
  onClose: () => void;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  notifications,
  isOpen,
  onClose,
  onDismiss,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed top-16 right-4 z-50 w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
      
      {/* Header */}
      <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-white">Centro Notifiche & Avvisi</span>
          <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] text-slate-300 font-mono">
            {notifications.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="p-1 rounded text-slate-400 hover:text-rose-400 transition text-[11px] flex items-center gap-1"
              title="Cancella tutte"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="p-3 max-h-80 overflow-y-auto space-y-2">
        {notifications.length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-xs">
            Nessuna notifica presente al momento.
          </div>
        ) : (
          notifications.map((n) => {
            let Icon = Info;
            let borderClass = 'border-slate-800';
            let iconClass = 'text-cyan-400';
            let bgClass = 'bg-slate-950/80';

            if (n.type === 'success') {
              Icon = CheckCircle2;
              iconClass = 'text-emerald-400';
              borderClass = 'border-emerald-500/30';
              bgClass = 'bg-emerald-950/20';
            } else if (n.type === 'error') {
              Icon = AlertOctagon;
              iconClass = 'text-rose-400';
              borderClass = 'border-rose-500/30';
              bgClass = 'bg-rose-950/20';
            } else if (n.type === 'warning') {
              Icon = AlertTriangle;
              iconClass = 'text-amber-400';
              borderClass = 'border-amber-500/30';
              bgClass = 'bg-amber-950/20';
            }

            return (
              <div
                key={n.id}
                className={`p-3 rounded-xl border ${borderClass} ${bgClass} text-xs relative group transition`}
              >
                <div className="flex items-start gap-2.5">
                  <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconClass}`} />
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="font-bold text-slate-100 truncate">{n.title}</div>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{n.message}</p>
                    <span className="text-[9px] text-slate-500 font-mono mt-1 inline-block">
                      {n.timestamp}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onDismiss(n.id)}
                  className="absolute top-2 right-2 p-1 text-slate-500 hover:text-slate-300 opacity-0 group-hover:opacity-100 transition"
                  title="Elimina notifica"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
