import React, { useState, useMemo } from 'react';
import { CnpjWsData, InscricaoEstadual } from '../types';
import { Search, ChevronDown, TableProperties, SlidersHorizontal, ArrowUpDown, Eye } from 'lucide-react';

interface ResultTableProps {
  data: CnpjWsData[];
  onRowClick: (company: CnpjWsData) => void;
}

const formatValue = (value: any): string => {
  if (value === null || typeof value === 'undefined' || value === '') {
    return '-';
  }
  return String(value);
};

const formatCnpj = (cnpj: string) => {
  return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
};

const formatCurrency = (value: number | undefined | null) => {
  if (typeof value !== 'number') {
    return '-';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
};

const formatInscricoesEstaduais = (inscricoes?: InscricaoEstadual[]): string => {
  if (!inscricoes || inscricoes.length === 0) {
    return '-';
  }
  const ativas = inscricoes.filter(ie => ie.ativo);
  if (ativas.length === 0) {
    return 'Inativa / Diferida';
  }
  return ativas
    .map(ie => `${ie.inscricao_estadual} (${ie.estado.sigla})`)
    .join(', ');
};

const formatCnae = (est: CnpjWsData['estabelecimento']): string => {
  if (!est.cnae_fiscal || !est.cnae_fiscal_descricao) {
    return '-';
  }
  return `${est.cnae_fiscal} - ${est.cnae_fiscal_descricao}`;
};

export const ResultTable: React.FC<ResultTableProps> = ({ data, onRowClick }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEstado, setSelectedEstado] = useState('ALL');
  const [selectedSituacao, setSelectedSituacao] = useState('ALL');
  const [selectedPorte, setSelectedPorte] = useState('ALL');
  const [sortField, setSortField] = useState<string>('razao_social');
  const [sortAscending, setSortAscending] = useState(true);

  // Extrair filtros dinâmicos de Estados e Portes presentes no lote atual
  const estadosList = useMemo(() => {
    const ufs = data.map(d => d.estabelecimento.estado.sigla).filter(Boolean);
    return Array.from(new Set(ufs)).sort();
  }, [data]);

  const portesList = useMemo(() => {
    const portes = data.map(d => d.porte.descricao).filter(Boolean);
    return Array.from(new Set(portes)).sort();
  }, [data]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortAscending(!sortAscending);
    } else {
      setSortField(field);
      setSortAscending(true);
    }
  };

  // Filtragem e Ordenação
  const processedData = useMemo(() => {
    let filtered = [...data];

    // 1. Termo de Pesquisa
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item => {
        return (
          item.razao_social?.toLowerCase().includes(term) ||
          item.estabelecimento.nome_fantasia?.toLowerCase().includes(term) ||
          item.estabelecimento.cnpj?.includes(term) ||
          item.estabelecimento.cidade.nome?.toLowerCase().includes(term) ||
          item.estabelecimento.cnae_fiscal_descricao?.toLowerCase().includes(term)
        );
      });
    }

    // 2. Filtro de Estado
    if (selectedEstado !== 'ALL') {
      filtered = filtered.filter(item => item.estabelecimento.estado.sigla === selectedEstado);
    }

    // 3. Filtro de Situação
    if (selectedSituacao !== 'ALL') {
      filtered = filtered.filter(item => item.estabelecimento.situacao_cadastral === selectedSituacao);
    }

    // 4. Filtro de Porte
    if (selectedPorte !== 'ALL') {
      filtered = filtered.filter(item => item.porte.descricao === selectedPorte);
    }

    // 5. Ordenação
    filtered.sort((a, b) => {
      let valA: any = '';
      let valB: any = '';

      if (sortField === 'razao_social') {
        valA = a.razao_social || '';
        valB = b.razao_social || '';
      } else if (sortField === 'capital_social') {
        valA = a.capital_social || 0;
        valB = b.capital_social || 0;
      } else if (sortField === 'data_inicio_atividade') {
        // Converter data DD/MM/AAAA para ordenação
        const parseDate = (dStr: string) => {
          if (!dStr) return 0;
          const [d, m, y] = dStr.split('/').map(Number);
          return new Date(y, m - 1, d).getTime();
        };
        valA = parseDate(a.estabelecimento.data_inicio_atividade);
        valB = parseDate(b.estabelecimento.data_inicio_atividade);
      } else if (sortField === 'cnpj') {
        valA = a.estabelecimento.cnpj || '';
        valB = b.estabelecimento.cnpj || '';
      }

      if (typeof valA === 'string') {
        return sortAscending 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortAscending 
          ? valA - valB 
          : valB - valA;
      }
    });

    return filtered;
  }, [data, searchTerm, selectedEstado, selectedSituacao, selectedPorte, sortField, sortAscending]);

  const headers = [
    { key: 'cnpj', label: 'CNPJ', sortable: true },
    { key: 'razao_social', label: 'Razão Social', sortable: true },
    { key: 'nome_fantasia', label: 'Nome Fantasia', sortable: false },
    { key: 'data_inicio_atividade', label: 'Data Abertura', sortable: true },
    { key: 'cnae_principal', label: 'CNAE Principal', sortable: false },
    { key: 'situacao_cadastral', label: 'Situação', sortable: false },
    { key: 'inscricao_estadual', label: 'Inscrição Estadual', sortable: false },
    { key: 'porte', label: 'Porte', sortable: false },
    { key: 'municipio', label: 'Município', sortable: false },
    { key: 'uf', label: 'UF', sortable: false },
    { key: 'capital_social', label: 'Capital Social', sortable: true },
    { key: 'actions', label: 'Visualizar', sortable: false },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-4 animate-fade-in" id="cnpj-results-table-section">
      
      {/* Search and Filters Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Bar */}
          <div className="relative flex-grow">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar por razão social, nome fantasia, CNPJ, município ou atividade..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 text-white placeholder-slate-500 border border-slate-850 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300"
            />
          </div>

          {/* Quick Clear Filters indicator */}
          {(searchTerm || selectedEstado !== 'ALL' || selectedSituacao !== 'ALL' || selectedPorte !== 'ALL') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedEstado('ALL');
                setSelectedSituacao('ALL');
                setSelectedPorte('ALL');
              }}
              className="px-4 py-2.5 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-400 font-semibold text-xs rounded-xl active:scale-98 transition text-center"
            >
              Limpar Filtros
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-850 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-550" />
            <span>Filtros do lote:</span>
          </div>

          {/* Estado Selector */}
          <div className="relative">
            <select
              value={selectedEstado}
              onChange={(e) => setSelectedEstado(e.target.value)}
              className="appearance-none bg-slate-950 pl-3 pr-8 py-1.5 border border-slate-850 hover:border-slate-750 text-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            >
              <option value="ALL">Todos os Estados</option>
              {estadosList.map(uf => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          </div>

          {/* Situação Selector */}
          <div className="relative">
            <select
              value={selectedSituacao}
              onChange={(e) => setSelectedSituacao(e.target.value)}
              className="appearance-none bg-slate-950 pl-3 pr-8 py-1.5 border border-slate-850 hover:border-slate-750 text-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            >
              <option value="ALL">Todas as Situações</option>
              <option value="Ativa">Ativa</option>
              <option value="Inativa">Inativa / Baixada</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          </div>

          {/* Porte Selector */}
          <div className="relative">
            <select
              value={selectedPorte}
              onChange={(e) => setSelectedPorte(e.target.value)}
              className="appearance-none bg-slate-950 pl-3 pr-8 py-1.5 border border-slate-850 hover:border-slate-750 text-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            >
              <option value="ALL">Todos os Portes</option>
              {portesList.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Grid of Mobile Cards vs List of Desktop rows */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        
        {/* Responsive Mobile Listing Mode */}
        <div className="block lg:hidden divide-y divide-slate-850 max-h-160 overflow-y-auto">
          {processedData.map((company) => {
            const est = company.estabelecimento;
            return (
              <div 
                key={est.cnpj} 
                onClick={() => onRowClick(company)}
                className="p-4 bg-slate-905 hover:bg-slate-850/50 active:bg-slate-850 transition cursor-pointer space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-indigo-400">
                    {formatCnpj(est.cnpj)}
                  </span>
                  <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${
                    est.situacao_cadastral === 'Ativa' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'
                  }`}>
                    {est.situacao_cadastral}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-white leading-snug line-clamp-2">
                    {company.razao_social}
                  </h4>
                  {est.nome_fantasia && (
                    <p className="text-[10px] text-slate-500 font-medium">
                      Fantasia: {est.nome_fantasia}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                  <span>{est.cidade.nome} ({est.estado.sigla})</span>
                  <span className="font-semibold text-slate-300 font-mono">
                    {formatCurrency(company.capital_social)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Regular Desktop Horizontal-Scrolling Table */}
        <div className="hidden lg:block overflow-x-auto max-h-160">
          <table className="w-full text-left text-slate-300 border-collapse">
            <thead className="bg-slate-950 text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-500 sticky top-0 z-15 border-b border-slate-850">
              <tr>
                {headers.map((h) => (
                  <th 
                    key={h.key} 
                    onClick={() => h.sortable && handleSort(h.key)}
                    className={`px-4 py-3 font-semibold select-none ${h.sortable ? 'cursor-pointer hover:bg-slate-900 hover:text-white transition' : ''}`}
                  >
                    <div className={`flex items-center gap-1.5 ${h.key === 'capital_social' ? 'justify-end' : ''}`}>
                      <span>{h.label}</span>
                      {h.sortable && (
                        <ArrowUpDown className={`w-3 h-3 ${sortField === h.key ? 'text-indigo-400 animate-pulse' : 'text-slate-700'}`} />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 bg-slate-900/60">
              {processedData.map((company) => {
                const est = company.estabelecimento;
                return (
                  <tr 
                    key={est.cnpj}
                    className="hover:bg-slate-850/45 active:bg-slate-850 transition duration-150 cursor-pointer text-xs"
                    onClick={() => onRowClick(company)}
                  >
                    {/* CNPJ */}
                    <td className="px-4 py-3 font-mono font-semibold text-slate-400 whitespace-nowrap">
                      {formatCnpj(est.cnpj)}
                    </td>
                    
                    {/* Razão Social */}
                    <td className="px-4 py-3 font-bold text-white max-w-xs truncate" title={company.razao_social}>
                      {company.razao_social}
                    </td>

                    {/* Nome Fantasia */}
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate" title={est.nome_fantasia || ''}>
                      {formatValue(est.nome_fantasia)}
                    </td>

                    {/* Data Abertura */}
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-400">
                      {est.data_inicio_atividade}
                    </td>

                    {/* CNAE Principal */}
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate" title={formatCnae(est)}>
                      {formatCnae(est)}
                    </td>

                    {/* Situação */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                        est.situacao_cadastral === 'Ativa' ? 'bg-green-500/10 text-green-400 font-semibold' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {est.situacao_cadastral}
                      </span>
                    </td>

                    {/* IE */}
                    <td className="px-4 py-3 max-w-xs truncate text-slate-400">
                      {formatInscricoesEstaduais(est.inscricoes_estaduais)}
                    </td>

                    {/* Porte */}
                    <td className="px-4 py-3 whitespace-nowrap text-slate-400 max-w-xs truncate">
                      {company.porte.descricao}
                    </td>

                    {/* Município */}
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate">
                      {est.cidade.nome}
                    </td>

                    {/* Estado/UF */}
                    <td className="px-4 py-3 text-slate-350 font-semibold whitespace-nowrap">
                      {est.estado.sigla}
                    </td>

                    {/* Capital Social */}
                    <td className="px-4 py-3 text-right font-mono font-semibold text-indigo-300 whitespace-nowrap">
                      {formatCurrency(company.capital_social)}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button 
                        className="p-1 px-2.5 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/20 hover:border-transparent rounded-lg text-[10px] font-bold transition flex items-center gap-1"
                        id={`btn-view-${est.cnpj}`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ficha</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty Search results or Empty list */}
        {processedData.length === 0 && (
          <div className="text-center py-12 px-4 space-y-2">
            <div className="p-3 bg-slate-950 border border-slate-850 rounded-2xl text-slate-500 inline-block">
              <TableProperties className="w-8 h-8" />
            </div>
            <p className="text-sm font-semibold text-slate-400">Nenhum CNPJ pôde ser listado</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Nenhuma empresa coincide com os filtros aplicados ou nenhuma consulta ativa foi efetuada ainda no lote de busca.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
