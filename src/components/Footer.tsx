import React from 'react';
import { Database, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-500 py-8 px-4 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div>
          <p className="text-sm font-medium text-slate-400">
            Consultor de CNPJ em Massa
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Plataforma refinada para análise, validação e exportação de dados corporativos brasileiros.
          </p>
        </div>
        <div className="flex flex-col items-center md:items-end gap-1.5 text-xs">
          <div className="flex items-center gap-1.5 text-indigo-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Conexão Segura SSL</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" />
            <span>Dados públicos via API <a href="https://cnpj.ws/" target="_blank" rel="noopener noreferrer" className="text-indigo-400/80 hover:text-indigo-400 hover:underline">CNPJ.WS</a></span>
          </div>
        </div>
      </div>
    </footer>
  );
};
