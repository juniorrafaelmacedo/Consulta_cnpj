import React from 'react';
import { FileSearch, Layers, Database, History, HelpCircle } from 'lucide-react';

interface HeaderProps {
  onShowDemo: () => void;
  hasData: boolean;
  onClearHistory: () => void;
  onToggleHistory: () => void;
  showHistory: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onShowDemo, 
  hasData, 
  onClearHistory, 
  onToggleHistory, 
  showHistory 
}) => {
  return (
    <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-900 sticky top-0 z-40 px-4 py-4.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/15">
            <FileSearch className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
              <span>Consultor CNPJ</span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/10">
                PRO
              </span>
            </h1>
            <p className="text-[10px] text-slate-500 font-medium">Buscador Corporativo em Lote & Analytics</p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Load Sample Data Button */}
          {!hasData && (
            <button
              onClick={onShowDemo}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:scale-98 transition duration-200 text-white shadow-lg shadow-indigo-600/10 border border-indigo-500/20"
              id="btn-load-demo-cnpj"
              title="Carrega dados simulados de grandes empresas brasileiras para explorar o painel de forma instantânea"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Visualizar Demonstração</span>
              <span className="inline sm:hidden">Demo</span>
            </button>
          )}

          {/* Toggle History Panel */}
          <button
            onClick={onToggleHistory}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition duration-200 active:scale-98 relative ${
              showHistory 
                ? 'bg-slate-800 text-white border-slate-700' 
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800/60 hover:text-white'
            }`}
            id="btn-toggle-search-history"
            title="Abre o painel lateral com buscas anteriores salvas no seu navegador"
          >
            <History className="w-3.5 h-3.5" />
            <span>Histórico</span>
          </button>
        </div>
      </div>
    </header>
  );
};
