import React, { useState, useEffect } from 'react';
import type { CnpjWsData, AtividadeEconomica } from '../types';
import { formatDateToBr, checkIsSimples, checkIsMei } from '../utils';

interface ResultCardProps {
  company: CnpjWsData | null;
  onClose: () => void;
}

const formatCurrency = (value: number | undefined | null) => {
  if (value === null || typeof value === 'undefined') {
    return 'R$ 0,00';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatCnpj = (cnpj: string): string => {
  if (!cnpj) return '';
  const cleaned = cnpj.replace(/\D/g, '');
  if (cleaned.length !== 14) return cnpj;
  return cleaned.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    '$1.$2.$3/$4-$5'
  );
};

const formatCep = (cep: string): string => {
  if (!cep) return '-';
  const cleaned = cep.replace(/\D/g, '');
  if (cleaned.length !== 8) return cep;
  return cleaned.replace(/^(\d{5})(\d{3})$/, '$1-$2');
};

export const ResultCard: React.FC<ResultCardProps> = ({ company, onClose }) => {
  const [activeTab, setActiveTab] = useState<'geral' | 'endereco' | 'atividades'>('geral');

  // Fechar com a tecla ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!company) return null;

  const est = company.estabelecimento;

  const TabButton: React.FC<{
    id: 'geral' | 'endereco' | 'atividades';
    label: string;
    icon: React.ReactNode;
  }> = ({ id, label, icon }) => {
    const isActive = activeTab === id;
    return (
      <button
        id={`tab-btn-${id}`}
        onClick={() => setActiveTab(id)}
        className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all duration-200 ${
          isActive
            ? 'border-blue-500 text-blue-400 bg-blue-500/10'
            : 'border-transparent text-gray-400 hover:text-white hover:bg-base-300/30'
        }`}
      >
        {icon}
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div
      id="company-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-base-100/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        id="company-detail-content"
        className="relative w-full max-w-3xl bg-base-200 rounded-2xl shadow-2xl border border-base-300 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex justify-between items-start p-6 border-b border-base-300 bg-base-200/50">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                est.situacao_cadastral === 'Ativa' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
              }`}>
                {est.situacao_cadastral}
              </span>
              <span className="text-xs font-mono text-gray-400 bg-base-300 px-2 py-0.5 rounded">
                {est.tipo}
              </span>
              {checkIsSimples(company.simples) && (
                <span className="text-xs font-semibold text-sky-300 bg-sky-950/50 border border-sky-500/20 px-2.5 py-0.5 rounded">
                  Simples Nacional
                </span>
              )}
              {checkIsMei(company.simples) && (
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/50 border border-purple-500/20 px-2.5 py-0.5 rounded">
                  MEI
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
              {company.razao_social}
            </h2>
            <p className="text-sm font-mono text-gray-400 mt-1">
              CNPJ: {formatCnpj(est.cnpj)}
            </p>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-base-300 rounded-lg transition-colors border border-transparent hover:border-gray-600"
            aria-label="Fechar modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Abas */}
        <div className="flex border-b border-base-300 bg-base-200/30 px-4">
          <TabButton
            id="geral"
            label="Informações Gerais"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            }
          />
          <TabButton
            id="endereco"
            label="Endereço e Contato"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
          <TabButton
            id="atividades"
            label="CNAE / Atividades"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 00-2 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            }
          />
        </div>

        {/* Conteúdo */}
        <div className="flex-grow p-6 overflow-y-auto space-y-6">
          {activeTab === 'geral' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 block mb-0.5">Nome Fantasia</label>
                <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center">
                  {est.nome_fantasia || '-'}
                </p>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-0.5">Porte</label>
                <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center">
                  {company.porte.descricao}
                </p>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-0.5">Natureza Jurídica</label>
                <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm">
                  {company.natureza_juridica.descricao}
                </p>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-0.5">Capital Social</label>
                <p className="text-white font-semibold bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-emerald-400 font-mono">
                  {formatCurrency(company.capital_social)}
                </p>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-0.5 animate-fade-in">Data de Abertura</label>
                <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center font-mono">
                  {formatDateToBr(est.data_inicio_atividade)}
                </p>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-0.5">Opção pelo Simples</label>
                <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center font-mono">
                  {checkIsSimples(company.simples) ? 'Sim' : 'Não'}
                </p>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-0.5">Data de Atualização</label>
                <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-xs font-mono">
                  {formatDateToBr(company.atualizado_em)}
                </p>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-0.5">Responsável Federativo</label>
                <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center">
                  {company.responsavel_federativo || '-'}
                </p>
              </div>

              {/* Tabela Comparativa de Enquadramento Tributário */}
              <div className="col-span-1 sm:col-span-2 bg-base-300/20 p-4 rounded-xl border border-base-300/50 mt-2">
                <h4 className="text-sm font-semibold text-white mb-3">Histórico de Enquadramento Tributário</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-gray-300">
                    <thead>
                      <tr className="border-b border-base-300 text-gray-400">
                        <th className="pb-2 font-medium">Regime</th>
                        <th className="pb-2 font-medium">Optante?</th>
                        <th className="pb-2 font-medium">Data de Opção</th>
                        <th className="pb-2 font-medium">Data de Exclusão</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-base-300/50">
                      <tr>
                        <td className="py-2.5 font-medium text-white">Simples Nacional</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded font-semibold text-xs ${checkIsSimples(company.simples) ? 'bg-sky-950/50 text-sky-400 border border-sky-500/20' : 'bg-base-300/50 text-gray-400'}`}>
                            {checkIsSimples(company.simples) ? 'Sim' : 'Não'}
                          </span>
                        </td>
                        <td className="py-2.5 font-mono">{formatDateToBr(company.simples?.data_opcao_simples)}</td>
                        <td className="py-2.5 font-mono">{formatDateToBr(company.simples?.data_exclusao_simples)}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-medium text-white">Microempreendedor Individual (MEI)</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded font-semibold text-xs ${checkIsMei(company.simples) ? 'bg-purple-950/50 text-purple-400 border border-purple-500/20' : 'bg-base-300/50 text-gray-400'}`}>
                            {checkIsMei(company.simples) ? 'Sim' : 'Não'}
                          </span>
                        </td>
                        <td className="py-2.5 font-mono">{formatDateToBr(company.simples?.data_opcao_mei)}</td>
                        <td className="py-2.5 font-mono">{formatDateToBr(company.simples?.data_exclusao_mei)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'endereco' && (
            <div className="space-y-6">
              <div className="bg-base-300/20 p-4 rounded-xl border border-base-300/50">
                <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Localização
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs text-gray-400 block mb-0.5">Logradouro</label>
                    <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm">
                      {est.logradouro}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-0.5">Número</label>
                    <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm font-mono">
                      {est.numero}
                    </p>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-xs text-gray-400 block mb-0.5">Complemento</label>
                    <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm">
                      {est.complemento || '-'}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-0.5">Bairro</label>
                    <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm">
                      {est.bairro}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-0.5">Município / UF</label>
                    <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm">
                      {est.cidade.nome} - {est.estado.sigla}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-0.5">CEP</label>
                    <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm font-mono">
                      {formatCep(est.cep)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-base-300/20 p-4 rounded-xl border border-base-300/50">
                <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Contatos e Canais
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 block mb-0.5">Telefone</label>
                    <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm font-mono">
                      {est.ddd1 && est.telefone1 ? `(${est.ddd1}) ${est.telefone1}` : '-'}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-0.5">E-mail</label>
                    <p className="text-white font-medium bg-base-300/30 px-3 py-2 rounded-lg min-h-[40px] flex items-center text-sm break-all">
                      {est.email || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'atividades' && (
            <div className="space-y-6">
              <div className="bg-base-300/20 p-4 rounded-xl border border-base-300/50">
                <h4 className="text-sm font-semibold text-white mb-1">CNAE Principal</h4>
                <p className="text-white font-semibold text-sm bg-base-300/30 px-4 py-3 rounded-lg border-l-4 border-blue-500">
                  {est.atividade_principal ? (
                    <span>
                      <strong className="text-blue-400 mr-2 font-mono">
                        {est.atividade_principal.subclasse || est.atividade_principal.id}
                      </strong>
                      {est.atividade_principal.descricao}
                    </span>
                  ) : est.cnae_fiscal ? (
                    <span>
                      <strong className="text-blue-400 mr-2 font-mono">{est.cnae_fiscal}</strong>
                      {est.cnae_fiscal_descricao}
                    </span>
                  ) : (
                    '-'
                  )}
                </p>
              </div>

              {est.atividades_secundarias && est.atividades_secundarias.length > 0 && (
                <div className="bg-base-300/20 p-4 rounded-xl border border-base-300/50">
                  <h4 className="text-sm font-semibold text-white mb-3">CNAEs Secundários</h4>
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-2">
                    {est.atividades_secundarias.map((atv, idx) => (
                      <div
                        key={idx}
                        className="text-xs bg-base-300/10 hover:bg-base-300/20 px-3 py-2.5 rounded-lg border border-base-300 flex gap-2.5 items-start text-gray-300"
                      >
                        <span className="font-mono text-gray-400 font-semibold bg-base-300 px-1.5 py-0.5 rounded shrink-0">
                          {atv.subclasse || atv.id}
                        </span>
                        <span>{atv.descricao}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Inscrições Estaduais */}
              <div className="bg-base-300/20 p-4 rounded-xl border border-base-300/50">
                <h4 className="text-sm font-semibold text-white mb-3">Inscrições Estaduais</h4>
                {est.inscricoes_estaduais && est.inscricoes_estaduais.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {est.inscricoes_estaduais.map((ie, idx) => (
                      <div
                        key={idx}
                        className="bg-base-300/30 p-2.5 rounded-lg border border-base-300 flex justify-between items-center"
                      >
                        <div>
                          <p className="text-xs text-gray-400">Inscrição Estadual ({ie.estado.sigla})</p>
                          <p className="text-white font-mono text-sm font-medium">{ie.inscricao_estadual}</p>
                        </div>
                        <span className={`px-2 py-0.5 text-3xs font-semibold rounded-full ${
                          ie.ativo ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
                        }`}>
                          {ie.ativo ? 'Ativa' : 'Inativa'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 italic">Nenhuma inscrição estadual registrada.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Rodapé do Modal */}
        <div className="p-4 border-t border-base-300 bg-base-200/50 flex justify-end">
          <button
            id="close-modal-footer-btn"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 text-sm font-semibold text-white bg-base-300 hover:bg-base-400 border border-transparent rounded-xl transition duration-200"
          >
            Fechar Janela
          </button>
        </div>
      </div>
    </div>
  );
};
