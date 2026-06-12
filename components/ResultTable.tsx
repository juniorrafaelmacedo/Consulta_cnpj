import React, { useState } from 'react';
import type { CnpjWsData, InscricaoEstadual } from '../types';
import { ResultCard } from './ResultCard';
import { formatDateToBr, checkIsSimples, checkIsMei } from '../utils';

interface ResultTableProps {
  data: CnpjWsData[];
}

const formatValue = (value: any): string => {
  if (value === null || typeof value === 'undefined' || value === '') {
    return '-';
  }
  return String(value);
};

const formatCurrency = (value: number | undefined | null) => {
    if (typeof value !== 'number') {
        return '-';
    }
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(value);
}

const formatInscricoesEstaduais = (inscricoes?: InscricaoEstadual[]): string => {
  if (!inscricoes || inscricoes.length === 0) {
    return '-';
  }
  const ativas = inscricoes.filter(ie => ie.ativo);
  if (ativas.length === 0) {
    return 'Nenhuma ativa';
  }
  return ativas
    .map(ie => `${ie.inscricao_estadual} (${ie.estado.sigla})`)
    .join(', ');
};

const formatCnae = (est: CnpjWsData['estabelecimento']): string => {
  if (est.atividade_principal) {
    const code = est.atividade_principal.subclasse || est.atividade_principal.id;
    const desc = est.atividade_principal.descricao;
    if (code && desc) {
      return `${code} - ${desc}`;
    }
  }
  if (!est.cnae_fiscal || !est.cnae_fiscal_descricao) {
    return '-';
  }
  return `${est.cnae_fiscal} - ${est.cnae_fiscal_descricao}`;
}


const TableRow: React.FC<{ company: CnpjWsData; onClick: () => void }> = ({ company, onClick }) => {
  const est = company.estabelecimento;
  return (
    <tr 
      onClick={onClick}
      className="bg-base-200 border-b border-base-300 hover:bg-base-300/80 cursor-pointer transition-colors duration-150 group"
    >
      <td className="px-4 py-3 text-sm whitespace-nowrap group-hover:text-blue-400 transition-colors font-mono">{formatValue(est.cnpj)}</td>
      <td className="px-4 py-3 font-medium text-white whitespace-nowrap group-hover:text-blue-300 transition-colors">{formatValue(company.razao_social)}</td>
      <td className="px-4 py-3 whitespace-nowrap">{formatValue(est.nome_fantasia)}</td>
      <td className="px-4 py-3 whitespace-nowrap font-mono">{formatDateToBr(est.data_inicio_atividade)}</td>
      <td className="px-4 py-3 whitespace-nowrap text-sm max-w-xs truncate">{formatCnae(est)}</td>
      <td className="px-4 py-3 whitespace-nowrap">
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
          est.situacao_cadastral === 'Ativa' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
        }`}>
          {formatValue(est.situacao_cadastral)}
        </span>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">{formatInscricoesEstaduais(est.inscricoes_estaduais)}</td>
      <td className="px-4 py-3 whitespace-nowrap">{formatValue(company.porte.descricao)}</td>
      <td className="px-4 py-3 whitespace-nowrap">{formatValue(est.logradouro)}</td>
      <td className="px-4 py-3 whitespace-nowrap font-mono">{formatValue(est.numero)}</td>
      <td className="px-4 py-3 whitespace-nowrap">{formatValue(est.bairro)}</td>
      <td className="px-4 py-3 whitespace-nowrap">{formatValue(est.cidade.nome)}</td>
      <td className="px-4 py-3 whitespace-nowrap">{formatValue(est.estado.sigla)}</td>
      <td className="px-4 py-3 whitespace-nowrap font-mono">{formatValue(est.cep)}</td>
      <td className="px-4 py-3 whitespace-nowrap">{checkIsSimples(company.simples) ? 'Sim' : 'Não'}</td>
      <td className="px-4 py-3 whitespace-nowrap">{checkIsMei(company.simples) ? 'Sim' : 'Não'}</td>
      <td className="px-4 py-3 whitespace-nowrap text-right font-mono text-emerald-400">{formatCurrency(company.capital_social)}</td>
    </tr>
  );
};

export const ResultTable: React.FC<ResultTableProps> = ({ data }) => {
  const [selectedCompany, setSelectedCompany] = useState<CnpjWsData | null>(null);

  const headers = [
    'CNPJ', 'Razão Social', 'Nome Fantasia', 'Data Abertura', 'CNAE Principal', 'Situação', 'Inscrição Estadual', 'Porte',
    'Logradouro', 'Número', 'Bairro', 'Município', 'UF', 'CEP', 
    'Simples Nacional', 'MEI', 'Capital Social'
  ];

  return (
    <div className="max-w-7xl mx-auto animate-fade-in space-y-3">
        {data.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-gray-400 bg-blue-500/10 border border-blue-500/20 px-4 py-2.5 rounded-lg w-fit">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              <strong>Dica:</strong> Clique em qualquer linha da tabela para abrir um card interativo com todos os detalhes da empresa.
            </span>
          </div>
        )}

        <div className="bg-base-200 border border-base-300 rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-gray-300">
                <thead className="bg-base-300 text-xs text-gray-400 uppercase tracking-wider">
                    <tr>
                    {headers.map(header => (
                        <th key={header} scope="col" className={`px-4 py-3 font-medium ${header === 'Capital Social' ? 'text-right' : ''}`}>
                        {header}
                        </th>
                    ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((company) => (
                        <TableRow 
                          key={company.estabelecimento.cnpj} 
                          company={company} 
                          onClick={() => setSelectedCompany(company)}
                        />
                    ))}
                </tbody>
                </table>
            </div>
             {data.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    <p>Nenhuma empresa encontrada.</p>
                </div>
             )}
        </div>

        {/* Modal de Detalhes Completo */}
        {selectedCompany && (
          <ResultCard 
            company={selectedCompany} 
            onClose={() => setSelectedCompany(null)} 
          />
        )}
    </div>
  );
};