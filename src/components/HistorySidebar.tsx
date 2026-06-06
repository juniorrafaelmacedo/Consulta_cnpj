import React from 'react';
import { CnpjWsData } from '../types';
import { X, Trash2, History, Database, ArrowUpRight, FolderOpen } from 'lucide-react';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  historyList: Array<{ timestamp: number; data: CnpjWsData[]; queryCount: number }>;
  onLoadSession: (sessionData: CnpjWsData[]) => void;
  onClearHistory: () => void;
  onDeleteSession: (timestamp: number) => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({
  isOpen,
  onClose,
  historyList,
  onLoadSession,
  onClearHistory,
  onDeleteSession,
}) => {
  if (!isOpen) return null;

  const formatDate = (ts: number): string => {
    return new Date(ts).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl h-full flex flex-col justify-between overflow-y-auto animate-slide-in">
        {/* Header */}
        <div className="p-6 border-b border-slate-850 sticky top-0 bg-slate-900 z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/10">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Histórico local</h3>
              <p className="text-[10px] text-slate-500 font-medium">Sessões persistidas no seu browser</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 bg-slate-950 border border-slate-850 text-slate-500 hover:text-white rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List Body */}
        <div className="p-6 space-y-4 flex-grow">
          {historyList.length > 0 && (
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Lotes arquivados</span>
              <button
                onClick={onClearHistory}
                className="text-[10px] uppercase font-bold text-red-400 hover:text-red-300 transition flex items-center gap-1.5 px-2 py-1 bg-red-500/10 border border-red-500/15 rounded hover:border-red-500/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir Tudo</span>
              </button>
            </div>
          )}

          <div className="space-y-3 max-h-[82vh] overflow-y-auto pr-1">
            {historyList.length === 0 ? (
              <div className="text-center py-12 text-slate-500 space-y-3">
                <div className="p-3 bg-slate-950 border border-slate-850 rounded-2xl inline-block">
                  <Database className="w-6 h-6 text-slate-650" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400">Nenhuma busca no histórico</h4>
                  <p className="text-[10px] text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                    Pesquise um lote de CNPJs ou carregue nossos dados simulados e eles serão salvos aqui automaticamente para consultas offline subsequentes.
                  </p>
                </div>
              </div>
            ) : (
              historyList.map((session) => (
                <div 
                  key={session.timestamp}
                  className="p-4 bg-slate-950 border border-slate-855 rounded-2xl space-y-3 hover:border-slate-700 transition group"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-500 font-mono block">Sessão salva em:</span>
                      <span className="text-xs font-bold text-white font-mono">{formatDate(session.timestamp)}</span>
                    </div>

                    <button
                      onClick={() => onDeleteSession(session.timestamp)}
                      className="p-1.5 bg-slate-900 border border-slate-850 text-slate-550 hover:text-red-400 rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
                      title="Excluir lote"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1 text-[10px] font-mono text-indigo-400 font-bold bg-indigo-500/5 border border-indigo-500/10 px-2 py-1 rounded w-fit uppercase">
                    {session.queryCount} {session.queryCount === 1 ? 'Empresa cadastrada' : 'Empresas cadastradas'}
                  </div>

                  {/* Restaure button */}
                  <button
                    onClick={() => onLoadSession(session.data)}
                    className="w-full py-2 bg-indigo-650 hover:bg-indigo-600 font-semibold text-xs text-white rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Restaurar Esta Consulta</span>
                    <ArrowUpRight className="w-3 h-3 text-indigo-300" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Informational footer */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-850 text-[10px] text-slate-655 text-center flex-shrink-0">
          <span>* Seus dados são salvos localmente e nunca saem do seu computador.</span>
        </div>
      </div>
    </div>
  );
};
