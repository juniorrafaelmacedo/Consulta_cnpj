import React, { useState, useCallback, useRef } from 'react';
import { ResultTable } from './components/ResultTable';
import { Spinner } from './components/Spinner';
import { Alert } from './components/Alert';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProgressIndicator } from './components/ProgressIndicator';
import { fetchCnpjData } from './services/brasilApiService';
import type { CnpjWsData, Estabelecimento, InscricaoEstadual, ProgressState } from './types';
import { formatDateToBr, checkIsSimples, checkIsMei } from './utils';

// Declaração para a biblioteca XLSX carregada via CDN
declare const XLSX: any;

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

const formatCnae = (estabelecimento: Estabelecimento): string => {
  if (estabelecimento.atividade_principal) {
    const code = estabelecimento.atividade_principal.subclasse || estabelecimento.atividade_principal.id;
    const desc = estabelecimento.atividade_principal.descricao;
    if (code && desc) {
      return `${code} - ${desc}`;
    }
  }
  if (!estabelecimento.cnae_fiscal || !estabelecimento.cnae_fiscal_descricao) {
    return '-';
  }
  return `${estabelecimento.cnae_fiscal} - ${estabelecimento.cnae_fiscal_descricao}`;
}

const App: React.FC = () => {
  const [cnpjList, setCnpjList] = useState<string>('');
  const [companyData, setCompanyData] = useState<CnpjWsData[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [progress, setProgress] = useState<ProgressState>({ current: 0, total: 0, startTime: 0 });
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleSearch = useCallback(async () => {
    const cleanedCnpjList = cnpjList
      .split(/[\n,;]+/)
      .map(cnpj => cnpj.trim().replace(/[^\d]/g, ''))
      .filter((cnpj, index, self) => cnpj.length === 14 && self.indexOf(cnpj) === index);

    if (cleanedCnpjList.length === 0) {
      setErrors(['Por favor, insira pelo menos um CNPJ válido.']);
      return;
    }

    setIsProcessing(true);
    setErrors([]);
    setCompanyData([]);
    setProgress({ current: 0, total: cleanedCnpjList.length, startTime: Date.now() });

    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    const chunkSize = 3;
    const chunks = [];
    for (let i = 0; i < cleanedCnpjList.length; i += chunkSize) {
      chunks.push(cleanedCnpjList.slice(i, i + chunkSize));
    }

    try {
      for (let i = 0; i < chunks.length; i++) {
        if (signal.aborted) {
          throw new DOMException('Consulta cancelada pelo usuário.', 'AbortError');
        }

        const chunk = chunks[i];
        const promises = chunk.map(cnpj => fetchCnpjData(cnpj, signal));
        const results = await Promise.allSettled(promises);
        
        const successfulResults: CnpjWsData[] = [];
        const failedResults: string[] = [];

        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            successfulResults.push(result.value);
          } else {
            const errorMessage = result.reason instanceof Error ? result.reason.message : 'Erro desconhecido';
             if (result.reason.name !== 'AbortError') {
                failedResults.push(`CNPJ ${chunk[index]}: ${errorMessage}`);
             }
          }
        });

        setCompanyData(prev => [...prev, ...successfulResults]);
        setErrors(prev => [...prev, ...failedResults]);
        setProgress(prev => ({ ...prev, current: prev.current + chunk.length }));
        
        if (i < chunks.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 61000));
        }
      }
    } catch (error) {
       if (error instanceof Error && error.name !== 'AbortError') {
         setErrors(prev => [...prev, `Erro inesperado durante a consulta: ${error.message}`]);
       }
    } finally {
      setIsProcessing(false);
      abortControllerRef.current = null;
    }

  }, [cnpjList]);
  
  const handleCancel = () => {
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
    }
    setIsProcessing(false);
  }

  const handleClear = () => {
    setCnpjList('');
    setCompanyData([]);
    setErrors([]);
    setProgress({ current: 0, total: 0, startTime: 0 });
  }

  const handleExportToExcel = () => {
    if (companyData.length === 0) return;

    const worksheetData = companyData.map(company => ({
      'CNPJ': company.estabelecimento.cnpj,
      'Razão Social': company.razao_social,
      'Nome Fantasia': company.estabelecimento.nome_fantasia || '-',
      'Situação Cadastral': company.estabelecimento.situacao_cadastral,
      'Inscrição Estadual': formatInscricoesEstaduais(company.estabelecimento.inscricoes_estaduais),
      'Data Abertura': formatDateToBr(company.estabelecimento.data_inicio_atividade),
      'CNAE Principal': formatCnae(company.estabelecimento),
      'Logradouro': company.estabelecimento.logradouro,
      'Número': company.estabelecimento.numero,
      'Complemento': company.estabelecimento.complemento,
      'Bairro': company.estabelecimento.bairro,
      'Município': company.estabelecimento.cidade.nome,
      'UF': company.estabelecimento.estado.sigla,
      'CEP': company.estabelecimento.cep,
      'Telefone': company.estabelecimento.ddd1 && company.estabelecimento.telefone1 ? `(${company.estabelecimento.ddd1}) ${company.estabelecimento.telefone1}` : '-',
      'Email': company.estabelecimento.email || '-',
      'Porte': company.porte.descricao,
      'Natureza Jurídica': company.natureza_juridica.descricao,
      'Capital Social': company.capital_social,
      'Optante Simples Nacional': checkIsSimples(company.simples) ? 'Sim' : 'Não',
      'Data Opção Simples': formatDateToBr(company.simples?.data_opcao_simples),
      'Data Exclusão Simples': formatDateToBr(company.simples?.data_exclusao_simples),
      'Optante MEI': checkIsMei(company.simples) ? 'Sim' : 'Não',
      'Data Opção MEI': formatDateToBr(company.simples?.data_opcao_mei),
      'Data Exclusão MEI': formatDateToBr(company.simples?.data_exclusao_mei),
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Consulta CNPJ');
    XLSX.writeFile(workbook, 'consulta_cnpj.xlsx');
  };


  return (
    <div className="flex flex-col min-h-screen text-gray-200">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 sm:py-12 flex flex-col items-center">
        <div className="w-full max-w-2xl text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2">
            Consulta de CNPJ em Massa
          </h1>
          <p className="text-lg text-gray-400 mb-8">
            Consulte múltiplos CNPJs e exporte os resultados para Excel.
          </p>

          <div className="bg-base-200 p-6 rounded-xl shadow-lg border border-base-300">
            <div className="flex flex-col gap-4">
               <textarea
                value={cnpjList}
                onChange={(e) => setCnpjList(e.target.value)}
                placeholder="Cole os CNPJs aqui, separados por vírgula, ponto e vírgula ou quebra de linha."
                className="w-full h-32 bg-base-300 text-white placeholder-gray-500 border border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:border-transparent transition-colors duration-300 resize-y"
                disabled={isProcessing}
              />
              <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleSearch}
                    disabled={isProcessing}
                    className="w-full bg-brand-secondary hover:bg-blue-500 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                    </svg>
                    <span>Consultar CNPJs</span>
                  </button>
                  {isProcessing && (
                     <button
                        onClick={handleCancel}
                        className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                         </svg>
                        <span>Cancelar</span>
                    </button>
                  )}
                  {!isProcessing && (cnpjList || companyData.length > 0 || errors.length > 0) && (
                     <button
                        id="btn-limpar-consulta"
                        onClick={handleClear}
                        className="w-full sm:w-auto bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 border border-gray-500/20"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                         </svg>
                         <span>Limpar</span>
                     </button>
                  )}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full mt-12">
           {isProcessing && <ProgressIndicator progress={progress} />}
          
           {errors.length > 0 && (
            <div className='max-w-4xl mx-auto space-y-2 my-8'>
              {errors.map((error, index) => <Alert key={index} message={error} />)}
            </div>
          )}
          
          {companyData.length > 0 && (
            <div className="animate-fade-in">
              <div className="max-w-7xl mx-auto mb-6 flex justify-end">
                <button
                  onClick={handleExportToExcel}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center gap-2 w-full sm:w-auto"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Exportar para Excel
                </button>
              </div>
              <ResultTable data={companyData} />
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
