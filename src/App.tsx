import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProgressIndicator } from './components/ProgressIndicator';
import { Alert } from './components/Alert';
import { ImportExport } from './components/ImportExport';
import { Dashboard } from './components/Dashboard';
import { ResultTable } from './components/ResultTable';
import { DetailDrawer } from './components/DetailDrawer';
import { HistorySidebar } from './components/HistorySidebar';
import { fetchCnpjData } from './services/brasilApiService';
import { CnpjWsData, ProgressState, Socio } from './types';
import { FileDown, Layers, Landmark, ShieldAlert, Sparkles, Building2 } from 'lucide-react';

// XLSX global decleration
declare const XLSX: any;

// Prefilled real-like enterprise data for demonstration/explore
const DEMO_COMPANIES: CnpjWsData[] = [
  {
    cnpj_raiz: "33000167",
    razao_social: "PETROLEO BRASILEIRO S.A. PETROBRAS",
    capital_social: 205000000000,
    responsavel_federativo: "UNIÃO FEDERAL",
    atualizado_em: "2026-06-01T12:00:00Z",
    porte: { id: "05", descricao: "Demais (Grande Porte)" },
    natureza_juridica: { id: "2038", descricao: "Sociedade de Economia Mista" },
    simples: { simples: "N", data_opcao_simples: null },
    estabelecimento: {
      cnpj: "33000167000101",
      tipo: "MATRIZ",
      nome_fantasia: "PETROBRAS",
      situacao_cadastral: "Ativa",
      data_situacao_cadastral: "1973-12-11",
      data_inicio_atividade: "1953-10-03",
      cnae_fiscal: "1921700",
      cnae_fiscal_descricao: "Refino de petróleo",
      logradouro: "AVENIDA REPUBLICA DO CHILE",
      numero: "65",
      complemento: "ANDAR 24 SALA 2401",
      bairro: "CENTRO",
      cep: "20031912",
      ddd1: "21",
      telefone1: "32244477",
      email: "sac@petrobras.com.br",
      pais: { id: "1058", iso2: "BR", iso3: "BRA", nome: "Brasil" },
      estado: { id: 19, nome: "Rio de Janeiro", sigla: "RJ" },
      cidade: { id: 6001, nome: "Rio de Janeiro" },
      inscricoes_estaduais: [
        { inscricao_estadual: "85293817", ativo: true, estado: { id: 19, nome: "Rio de Janeiro", sigla: "RJ" } }
      ],
      atividades_secundarias: [
        { codigo: "0610101", descricao: "Extração de petróleo bruto" },
        { codigo: "3513100", descricao: "Comércio atacadista de energia elétrica" }
      ]
    },
    socios: [
      { nome: "ESTADO BRASILEIRO (REPRESENTADO PELO MINISTÉRIO DA FAZENDA)", faixa_etaria: "Não aplicável", qualificacao_socio: { descricao: "Acionista Controlador" } },
      { nome: "MAGDA CHAMBRIARD", faixa_etaria: "51 a 60 anos", qualificacao_socio: { descricao: "Presidente" } }
    ]
  },
  {
    cnpj_raiz: "06990590",
    razao_social: "GOOGLE BRASIL INTERNET LTDA.",
    capital_social: 1250000000,
    responsavel_federativo: null,
    atualizado_em: "2026-05-15T10:30:00Z",
    porte: { id: "05", descricao: "Demais (Grande Porte)" },
    natureza_juridica: { id: "2062", descricao: "Sociedade Limitada" },
    simples: { simples: "N", data_opcao_simples: null },
    estabelecimento: {
      cnpj: "06990590000123",
      tipo: "MATRIZ",
      nome_fantasia: "GOOGLE BRASIL",
      situacao_cadastral: "Ativa",
      data_situacao_cadastral: "2004-12-03",
      data_inicio_atividade: "2004-12-03",
      cnae_fiscal: "6311900",
      cnae_fiscal_descricao: "Tratamento de dados, provedores de serviços de aplicação e serviços de hospedagem na internet",
      logradouro: "AVENIDA BRIGADEIRO FARIA LIMA",
      numero: "3477",
      complemento: "TORRE A - DO 17 AO 20 ANDAR",
      bairro: "ITAIM BIBI",
      cep: "04538133",
      ddd1: "11",
      telefone1: "23951000",
      email: "suporte-br@google.com",
      pais: { id: "1058", iso2: "BR", iso3: "BRA", nome: "Brasil" },
      estado: { id: 25, nome: "São Paulo", sigla: "SP" },
      cidade: { id: 7107, nome: "São Paulo" },
      inscricoes_estaduais: [
        { inscricao_estadual: "148293710118", ativo: true, estado: { id: 25, nome: "São Paulo", sigla: "SP" } }
      ],
      atividades_secundarias: [
        { codigo: "7311400", descricao: "Agências de publicidade" },
        { codigo: "8599604", descricao: "Treinamento em desenvolvimento profissional e gerencial" }
      ]
    },
    socios: [
      { nome: "GOOGLE INTERNATIONAL LLC", faixa_etaria: "Não aplicável", qualificacao_socio: { descricao: "Sócio" } },
      { nome: "FABIO COELHO", faixa_etaria: "51 a 60 anos", qualificacao_socio: { descricao: "Administrador / Diretor" } }
    ]
  },
  {
    cnpj_raiz: "60701190",
    razao_social: "ITAÚ UNIBANCO S.A.",
    capital_social: 97148000000,
    responsavel_federativo: null,
    atualizado_em: "2026-04-20T09:15:00Z",
    porte: { id: "05", descricao: "Demais (Grande Porte)" },
    natureza_juridica: { id: "2054", descricao: "Sociedade Anônima Fechada" },
    simples: { simples: "N", data_opcao_simples: null },
    estabelecimento: {
      cnpj: "60701190000104",
      tipo: "MATRIZ",
      nome_fantasia: "ITAU UNIBANCO SA",
      situacao_cadastral: "Ativa",
      data_situacao_cadastral: "1966-08-23",
      data_inicio_atividade: "1944-11-15",
      cnae_fiscal: "6422100",
      cnae_fiscal_descricao: "Bancos múltiplos, com carteira comercial",
      logradouro: "PRACA ALFREDO EGYDIO DE SOUZA ARANHA",
      numero: "100",
      complemento: "TORRE ITAU CONCEICAO BL B",
      bairro: "PARQUE JABAQUARA",
      cep: "04344902",
      ddd1: "11",
      telefone1: "50191549",
      email: "imprensa@itau-unibanco.com.br",
      pais: { id: "1058", iso2: "BR", iso3: "BRA", nome: "Brasil" },
      estado: { id: 25, nome: "São Paulo", sigla: "SP" },
      cidade: { id: 7107, nome: "São Paulo" },
      inscricoes_estaduais: [],
      atividades_secundarias: [
        { codigo: "6612605", descricao: "Agentes de investimentos em valores mobiliários" }
      ]
    },
    socios: [
      { nome: "MILTON MALUHY FILHO", faixa_etaria: "41 a 50 anos", qualificacao_socio: { descricao: "Diretor Presidente" } },
      { nome: "ALFREDO EGYDIO SETUBAL", faixa_etaria: "61 a 70 anos", qualificacao_socio: { descricao: "Conselheiro de Administração" } }
    ]
  },
  {
    cnpj_raiz: "47960950",
    razao_social: "MAGAZINE LUIZA S.A.",
    capital_social: 12550000000,
    responsavel_federativo: null,
    atualizado_em: "2026-05-30T16:45:00Z",
    porte: { id: "05", descricao: "Demais (Grande Porte)" },
    natureza_juridica: { id: "2046", descricao: "Sociedade Anônima Aberta" },
    simples: { simples: "N", data_opcao_simples: null },
    estabelecimento: {
      cnpj: "47960950000121",
      tipo: "MATRIZ",
      nome_fantasia: "MAGAZINE LUIZA",
      situacao_cadastral: "Ativa",
      data_situacao_cadastral: "1976-12-01",
      data_inicio_atividade: "1957-11-16",
      cnae_fiscal: "4713004",
      cnae_fiscal_descricao: "Lojas de departamentos ou magazines, exceto lojas francas",
      logradouro: "RUA VOLUNTARIOS DA PATRIA",
      numero: "1523",
      complemento: null,
      bairro: "CENTRO",
      cep: "14400490",
      ddd1: "16",
      telefone1: "37112000",
      email: "atendimento@magazineluiza.com.br",
      pais: { id: "1058", iso2: "BR", iso3: "BRA", nome: "Brasil" },
      estado: { id: 25, nome: "São Paulo", sigla: "SP" },
      cidade: { id: 6377, nome: "Franca" },
      inscricoes_estaduais: [
        { inscricao_estadual: "310037380112", ativo: true, estado: { id: 25, nome: "São Paulo", sigla: "SP" } }
      ],
      atividades_secundarias: [
        { codigo: "4752100", descricao: "Comércio varejista especializado de equipamentos de telefonia e comunicação" },
        { codigo: "4753900", descricao: "Comércio varejista especializado de eletrodomésticos e equipamentos de áudio e vídeo" }
      ]
    },
    socios: [
      { nome: "LUIZA HELENA TRAJANO INACIO RODRIGUES", faixa_etaria: "61 a 70 anos", qualificacao_socio: { descricao: "Conselheiro" } },
      { nome: "FREDERICO TRAJANO INACIO RODRIGUES", faixa_etaria: "41 a 50 anos", qualificacao_socio: { descricao: "Diretor" } }
    ]
  }
];

export default function App() {
  const [cnpjList, setCnpjList] = useState('');
  const [companyData, setCompanyData] = useState<CnpjWsData[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [progress, setProgress] = useState<ProgressState>({ current: 0, total: 0, startTime: 0 });

  // Sidebar e Drawer layouts states
  const [activeCompany, setActiveCompany] = useState<CnpjWsData | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [historyList, setHistoryList] = useState<Array<{ timestamp: number; data: CnpjWsData[]; queryCount: number }>>([]);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Carregar histórico local de pesquisas logo na inicialização
  useEffect(() => {
    try {
      const stored = localStorage.getItem('cnpjWS_history_v2');
      if (stored) {
        setHistoryList(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Falha ao reaver histórico local:', e);
    }
  }, []);

  // Salvar sessão corrente no localStorage e recarregar histórico
  const saveToLocalStorage = (newData: CnpjWsData[]) => {
    if (newData.length === 0) return;
    try {
      const stored = localStorage.getItem('cnpjWS_history_v2');
      let currentHistory = stored ? JSON.parse(stored) : [];
      
      // Criar entrada da sessão nova
      const sessionEntry = {
        timestamp: Date.now(),
        data: newData,
        queryCount: newData.length
      };

      // Limitar histórico a 15 sessões para preservação de cota
      currentHistory = [sessionEntry, ...currentHistory].slice(0, 15);
      
      localStorage.setItem('cnpjWS_history_v2', JSON.stringify(currentHistory));
      setHistoryList(currentHistory);
    } catch (e) {
      console.error('Falha ao persistir no localStorage:', e);
    }
  };

  // Carregar sessão arquivada
  const handleLoadSession = (sessionData: CnpjWsData[]) => {
    setCompanyData(sessionData);
    setErrors([]);
    setShowHistory(false);
  };

  // Excluir uma sessão pontual do histórico
  const handleDeleteSession = (timestamp: number) => {
    try {
      const updated = historyList.filter(s => s.timestamp !== timestamp);
      localStorage.setItem('cnpjWS_history_v2', JSON.stringify(updated));
      setHistoryList(updated);
    } catch (e) {
      console.error(e);
    }
  };

  // Limpar histórico total
  const handleClearHistory = () => {
    try {
      localStorage.removeItem('cnpjWS_history_v2');
      setHistoryList([]);
    } catch (e) {
      console.error(e);
    }
  };

  // Iniciar consulta em lote por lotes de 3 com delay anti-bloco
  const handleSearch = useCallback(async () => {
    // 1. Limpar e parsing da string de input
    const cleanedCnpjList = cnpjList
      .split(/[\n,;]+/)
      .map(cnpj => cnpj.trim().replace(/\D/g, ''))
      .filter((cnpj, index, self) => cnpj.length === 14 && self.indexOf(cnpj) === index);

    if (cleanedCnpjList.length === 0) {
      setErrors(['Por favor, insira pelo menos um CNPJ válido com 14 dígitos sequenciais.']);
      return;
    }

    setIsProcessing(true);
    setErrors([]);
    setCompanyData([]);
    setProgress({ current: 0, total: cleanedCnpjList.length, startTime: Date.now() });

    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    // A API pública possui severo rate limit de 3 consultas/minuto.
    // Chunk size de 3 garante que executaremos parcelas seguras.
    const chunkSize = 3;
    const chunks: string[][] = [];
    for (let i = 0; i < cleanedCnpjList.length; i += chunkSize) {
      chunks.push(cleanedCnpjList.slice(i, i + chunkSize));
    }

    const successfulResults: CnpjWsData[] = [];
    const failedResults: string[] = [];

    try {
      for (let i = 0; i < chunks.length; i++) {
        if (signal.aborted) {
          throw new DOMException('Consulta cancelada pelo usuário.', 'AbortError');
        }

        const chunk = chunks[i];
        
        // Executar chamadas do lote concomintantemente
        const promises = chunk.map(cnpj => fetchCnpjData(cnpj, signal));
        const results = await Promise.allSettled(promises);

        results.forEach((result, idx) => {
          if (result.status === 'fulfilled') {
            successfulResults.push(result.value);
          } else {
            const errMessage = result.reason instanceof Error ? result.reason.message : 'Erro desconhecido';
            if (result.reason.name !== 'AbortError') {
              failedResults.push(`CNPJ ${chunk[idx]}: ${errMessage}`);
            }
          }
        });

        // Atualizar listagem e progresso do loop corrente
        setCompanyData([...successfulResults]);
        if (failedResults.length > 0) {
          setErrors([...failedResults]);
        }
        setProgress(prev => ({ ...prev, current: prev.current + chunk.length }));

        // Se houver mais lotes a processar, efetuar o cooldown anti-bloqueio de 61s
        if (i < chunks.length - 1) {
          let cd = 61;
          setProgress(prev => ({ ...prev, cooldownRemaining: cd }));
          
          while (cd > 0) {
            if (signal.aborted) {
              throw new DOMException('Consulta cancelada pelo usuário.', 'AbortError');
            }
            await new Promise(resolve => setTimeout(resolve, 1000));
            cd--;
            setProgress(prev => ({ ...prev, cooldownRemaining: cd }));
          }
          setProgress(prev => ({ ...prev, cooldownRemaining: undefined }));
        }
      }

      // Finalizar preservando dados no histórico local
      if (successfulResults.length > 0) {
        saveToLocalStorage(successfulResults);
      }

    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setErrors(prev => [...prev, `Erro inesperado na consulta em lote: ${err.message}`]);
      }
    } finally {
      setIsProcessing(false);
      setProgress(prev => ({ ...prev, cooldownRemaining: undefined }));
      abortControllerRef.current = null;
    }

  }, [cnpjList]);

  // Cancelar consulta em andamento
  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsProcessing(false);
  };

  // Limpar os resultados correntes e tela
  const handleClearAll = () => {
    setCompanyData([]);
    setErrors([]);
    setCnpjList('');
    setProgress({ current: 0, total: 0, startTime: 0 });
  };

  // Carregar dados estáticos/demos brasileiros
  const handleLoadDemos = () => {
    setCompanyData(DEMO_COMPANIES);
    setErrors([]);
    // Colocar os CNPJs simétricos no input para fidelidade visual
    const listString = DEMO_COMPANIES.map(c => c.estabelecimento.cnpj).join('\n');
    setCnpjList(listString);
    setProgress({ current: DEMO_COMPANIES.length, total: DEMO_COMPANIES.length, startTime: Date.now() });
    
    // Auto salvar no histórico para explorar
    saveToLocalStorage(DEMO_COMPANIES);
  };

  // Exportação elegante para Planilha Excel via SheetJS
  const handleExportToExcel = () => {
    if (companyData.length === 0) return;

    // Traduzir metadados técnicos aninhados para colunas planas inteligíveis no Excel
    const formatInscricoesEstaduasFlat = (ieList?: any[]) => {
      if (!ieList || ieList.length === 0) return '-';
      return ieList.filter(ie => ie.ativo).map(ie => `${ie.inscricao_estadual} (${ie.estado.sigla})`).join(', ') || 'Nenhuma IE Ativa';
    };

    const worksheetData = companyData.map(c => ({
      'CNPJ': c.estabelecimento.cnpj,
      'Razão Social': c.razao_social,
      'Nome Fantasia': c.estabelecimento.nome_fantasia || '-',
      'Situação Cadastral': c.estabelecimento.situacao_cadastral,
      'Inscrição Estadual': formatInscricoesEstaduasFlat(c.estabelecimento.inscricoes_estaduais),
      'Data de Abertura': c.estabelecimento.data_inicio_atividade,
      'CNAE Principal Código': c.estabelecimento.cnae_fiscal || '-',
      'CNAE Principal Descrição': c.estabelecimento.cnae_fiscal_descricao || '-',
      'Porte': c.porte.descricao || '-',
      'Natureza Jurídica': c.natureza_juridica.descricao || '-',
      'Capital Social (R$)': c.capital_social || 0,
      'Simples Nacional': c.simples?.simples === 'S' ? 'Sim' : 'Não',
      'E-mail': c.estabelecimento.email || '-',
      'Telefone': `(${c.estabelecimento.ddd1}) ${c.estabelecimento.telefone1}`,
      'Logradouro': c.estabelecimento.logradouro,
      'Número': c.estabelecimento.numero,
      'Complemento': c.estabelecimento.complemento || '-',
      'Bairro': c.estabelecimento.bairro,
      'Município': c.estabelecimento.cidade.nome,
      'UF': c.estabelecimento.estado.sigla,
      'CEP': c.estabelecimento.cep,
    }));

    // Criar planilha excel via biblioteca SheetJS e disparar download
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Lote CNPJs');
    XLSX.writeFile(workbook, `lote_consultado_cnpjs_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-300 font-sans">
      
      {/* Structural Navbar / Top Header with toolbar */}
      <Header 
        onShowDemo={handleLoadDemos} 
        hasData={companyData.length > 0} 
        onClearHistory={handleClearHistory}
        onToggleHistory={() => setShowHistory(!showHistory)}
        showHistory={showHistory}
      />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 space-y-8">
        
        {/* Main Title Hero segment */}
        <div className="text-center sm:text-left space-y-1 mt-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center justify-center sm:justify-start gap-2.5">
            <Building2 className="w-8 h-8 text-indigo-400" />
            <span>Painel de Consulta em Massa</span>
          </h2>
          <p className="text-sm text-slate-500 max-w-3xl leading-relaxed">
            Efetue consultas de múltiplos cadastros CNPJ na base oficial e obtenha dados cadastrais, localizações, quadro societário (QSA) e simulações analíticas em lotes estruturados exportáveis.
          </p>
        </div>

        {/* Errors Block */}
        {errors.length > 0 && (
          <div className="space-y-2 max-w-4xl mx-auto">
            {errors.map((err, idx) => (
              <Alert 
                key={idx} 
                message={err} 
                onDismiss={() => setErrors(prev => prev.filter((_, i) => i !== idx))} 
              />
            ))}
          </div>
        )}

        {/* Progress feedback and throttling indicators */}
        {isProcessing && (
          <ProgressIndicator 
            progress={progress} 
            isProcessing={isProcessing} 
            onCancel={handleCancel} 
          />
        )}

        {/* Base Input & Import block panels */}
        <ImportExport
          cnpjList={cnpjList}
          setCnpjList={setCnpjList}
          onSearch={handleSearch}
          isProcessing={isProcessing}
          companyData={companyData}
          onExport={handleExportToExcel}
          onLoadDemos={handleLoadDemos}
          onClearAll={handleClearAll}
        />

        {/* Dashboard Analytics & Charts Section */}
        {companyData.length > 0 && (
          <>
            <Dashboard data={companyData} />

            {/* Results Grid Table display */}
            <div className="space-y-3.5 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">Relação Operacional de CNPJs</h3>
                  <p className="text-xs text-slate-500">Clique sobre qualquer linha para revelar sócios, CNAE completo e localização geoespacial.</p>
                </div>
                
                <button
                  onClick={handleExportToExcel}
                  className="p-2 bg-slate-900 border border-slate-800 text-emerald-400 hover:text-emerald-300 hover:bg-slate-850 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                  title="Exportar base ativa para Excel XLSX"
                >
                  <FileDown className="w-4 h-4" />
                  <span>XLSX</span>
                </button>
              </div>

              <ResultTable 
                data={companyData} 
                onRowClick={(comp) => setActiveCompany(comp)} 
              />
            </div>
          </>
        )}
      </main>

      {/* Trustful enterprise system footer */}
      <Footer />

      {/* Lateral Slide-overs details drawer panels */}
      <DetailDrawer 
        company={activeCompany} 
        onClose={() => setActiveCompany(null)} 
      />

      {/* History management sidebar */}
      <HistorySidebar 
        isOpen={showHistory} 
        onClose={() => setShowHistory(false)} 
        historyList={historyList}
        onLoadSession={handleLoadSession}
        onClearHistory={handleClearHistory}
        onDeleteSession={handleDeleteSession}
      />
    </div>
  );
}
