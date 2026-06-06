import React from 'react';
import { CnpjWsData } from '../types';
import { Building2, Landmark, ShieldCheck, MapPin, BadgeDollarSign, Briefcase } from 'lucide-react';

interface DashboardProps {
  data: CnpjWsData[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
};

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  if (data.length === 0) return null;

  // 1. Matrizes vs Filiais
  const matrizTotal = data.filter(d => d.estabelecimento.tipo === 'MATRIZ').length;
  const filialTotal = data.length - matrizTotal;

  // 2. Situação Cadastral
  const ativaTotal = data.filter(d => d.estabelecimento.situacao_cadastral === 'Ativa').length;
  const inativaTotal = data.length - ativaTotal;
  const ativaPercent = data.length > 0 ? Math.round((ativaTotal / data.length) * 100) : 0;

  // 3. Capital Social Stats
  const socialCapitals = data.map(d => d.capital_social || 0);
  const totalCapital = socialCapitals.reduce((acc, curr) => acc + curr, 0);
  const avgCapital = data.length > 0 ? totalCapital / data.length : 0;
  const maxCapital = socialCapitals.length > 0 ? Math.max(...socialCapitals) : 0;

  // 4. Estados Breakdown
  const estadoCounts: Record<string, number> = {};
  data.forEach(d => {
    const uf = d.estabelecimento.estado.sigla || 'ND';
    estadoCounts[uf] = (estadoCounts[uf] || 0) + 1;
  });
  const sortedEstados = Object.entries(estadoCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5); // top 5 estados

  // 5. Porte Breakdown
  const porteCounts: Record<string, number> = {};
  data.forEach(d => {
    const p = d.porte.descricao || 'Outros';
    porteCounts[p] = (porteCounts[p] || 0) + 1;
  });

  // Simples Nacional
  const simplesTotal = data.filter(d => d.simples?.simples === 'S').length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 mb-8 animate-fade-in" id="cnpj-consultant-dashboard">
      <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-400" />
            <span>Métricas do Lote Consultado</span>
          </h2>
          <p className="text-xs text-slate-500">Métricas analíticas calculadas em tempo real com base nas respostas obtidas.</p>
        </div>
        <span className="text-[10px] font-mono font-semibold bg-slate-900 border border-slate-800 text-slate-400 px-2.5 py-1 rounded-lg">
          Lote: {data.length} {data.length === 1 ? 'Empresa' : 'Empresas'}
        </span>
      </div>

      {/* Bento Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Capital */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between group shadow-lg">
          <div className="absolute top-0 right-0 -tr-y-1/3 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition duration-300 pointer-events-none"></div>
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">Capital Social Total</span>
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <BadgeDollarSign className="w-4 h-4" />
              </div>
            </div>
            <span className="font-mono text-xl sm:text-2xl font-bold text-white tracking-tight block">
              {formatCurrency(totalCapital)}
            </span>
          </div>
          <div className="text-[10px] text-slate-500 mt-4 pt-3 border-t border-slate-850">
            Média de <span className="font-mono text-emerald-400 font-medium">{formatCurrency(avgCapital)}</span> por empresa.
          </div>
        </div>

        {/* Atividade Cadastral */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between group shadow-lg">
          <div className="absolute top-0 right-0 -tr-y-1/3 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition duration-300 pointer-events-none"></div>
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">Registros Ativos</span>
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight block">
                {ativaPercent}%
              </span>
              <span className="text-xs text-slate-400">({ativaTotal} de {data.length})</span>
            </div>
          </div>
          {/* Custom micro horizontal bar */}
          <div className="mt-4 pt-3 border-t border-slate-850">
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${ativaPercent}%` }}></div>
            </div>
            {inativaTotal > 0 && (
              <span className="text-[10px] text-red-400 mt-1.5 block font-medium">
                {inativaTotal} {inativaTotal === 1 ? 'empresa inativa' : 'empresas inativas'} no lote.
              </span>
            )}
          </div>
        </div>

        {/* Tipo de Estabelecimento Matriz/Filial */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between group shadow-lg">
          <div className="absolute top-0 right-0 -tr-y-1/3 w-24 h-24 bg-violet-500/5 rounded-full blur-2xl group-hover:bg-violet-500/10 transition duration-350 pointer-events-none"></div>
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">Unidades</span>
              <div className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-center justify-between font-mono text-base font-semibold text-white">
              <div>
                <span className="text-2xl font-bold">{matrizTotal}</span>
                <span className="block text-[10px] font-sans font-normal text-slate-500">Matrizes</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold">{filialTotal}</span>
                <span className="block text-[10px] font-sans font-normal text-slate-500">Filiais</span>
              </div>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 mt-4 pt-3 border-t border-slate-850 flex justify-between">
            <span>Matrizes: {Math.round((matrizTotal/data.length)*100)}%</span>
            <span>Filiais: {Math.round((filialTotal/data.length)*100)}%</span>
          </div>
        </div>

        {/* Simples Nacional */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between group shadow-lg">
          <div className="absolute top-0 right-0 -tr-y-1/3 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition duration-300 pointer-events-none"></div>
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">Simples Nacional</span>
              <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                <Landmark className="w-4 h-4" />
              </div>
            </div>
            <span className="font-mono text-2xl font-bold text-white tracking-tight block">
              {simplesTotal} <span className="text-xs font-sans font-normal text-slate-500">Optantes</span>
            </span>
          </div>
          <div className="text-[10px] text-slate-500 mt-4 pt-3 border-t border-slate-850">
            Representam <span className="text-amber-400 font-medium">{Math.round((simplesTotal / data.length) * 100)}%</span> do contingente consultado.
          </div>
        </div>
      </div>

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Estados Horizontal Bar Chart SVG */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-indigo-400" />
            <span>Distribuição por Estado (Top 5 UF)</span>
          </h3>
          <div className="space-y-4">
            {sortedEstados.map(([uf, count]) => {
              const countPercent = Math.round((count / data.length) * 100);
              return (
                <div key={uf} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-white">{uf}</span>
                    <span className="text-slate-400 font-mono">
                      {count} {count === 1 ? 'empresa' : 'empresas'} ({countPercent}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800/60 border border-slate-850 h-3 rounded-lg overflow-hidden">
                    <div
                      className="bg-indigo-500/80 h-full rounded-lg hover:bg-indigo-400 transition"
                      style={{ width: `${countPercent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Porte / Company Sizes Cards Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-violet-400" />
              <span>Porte das Empresas</span>
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(porteCounts).map(([porteName, count]) => {
                const percent = Math.round((count / data.length) * 100);
                return (
                  <div key={porteName} className="p-3 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="block text-[10px] text-slate-500 truncate" title={porteName}>
                      {porteName}
                    </span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="font-mono text-lg font-bold text-white">{count}</span>
                      <span className="text-[10px] font-mono text-violet-400 font-semibold">{percent}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-4 leading-relaxed italic">
            * O porte da empresa reflete seu faturamento anual e limites legais conforme classificação da Receita Federal.
          </p>
        </div>
      </div>
    </div>
  );
};
