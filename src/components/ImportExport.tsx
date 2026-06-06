import React, { useState, useRef } from 'react';
import { UploadCloud, ClipboardCopy, Download, Layers, RefreshCw, Sparkles } from 'lucide-react';
import { CnpjWsData } from '../types';

// Declaração para SheetJS carregado globalmente no index.html
declare const XLSX: any;

interface ImportExportProps {
  cnpjList: string;
  setCnpjList: (val: string) => void;
  onSearch: () => void;
  isProcessing: boolean;
  companyData: CnpjWsData[];
  onExport: () => void;
  onLoadDemos: () => void;
  onClearAll: () => void;
}

export const ImportExport: React.FC<ImportExportProps> = ({
  cnpjList,
  setCnpjList,
  onSearch,
  isProcessing,
  companyData,
  onExport,
  onLoadDemos,
  onClearAll,
}) => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [parsingFile, setParsingFile] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manipular drag de arquivos
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setUploadError(null);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    setUploadError(null);
    if (e.target.files && e.target.files[0]) {
      await processUploadedFile(e.target.files[0]);
    }
  };

  // Extrair CNPJs do texto ou planilha excel/csv
  const extractCnpjs = (text: string): string[] => {
    // Proporcione uma regex robusta para encontrar 14 dígitos sequenciais ou formatados.
    // e.g. 00.000.000/0000-00 ou 00000000000000
    const matches = text.match(/\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/g) || [];
    const cleanMatches = matches.map(m => m.replace(/\D/g, ''));
    
    // Também buscar por sequências puras de 14 dígitos que não bateram no formatado
    const pureMatches = text.match(/\b\d{14}\b/g) || [];
    
    // Unir ambos os conjuntos de forma única
    const allUnique = Array.from(new Set([...cleanMatches, ...pureMatches]));
    return allUnique.filter(c => c.length === 14);
  };

  // Processamento do arquivo via SheetJS (Excel/CSV) ou FileReader (Txt)
  const processUploadedFile = (file: File) => {
    return new Promise<void>((resolve) => {
      setParsingFile(true);
      const reader = new FileReader();
      const fileName = file.name.toLowerCase();

      try {
        if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
          reader.onload = (e) => {
            try {
              const data = new Uint8Array(e.target?.result as ArrayBuffer);
              const workbook = XLSX.read(data, { type: 'array' });
              
              let combinedText = '';
              workbook.SheetNames.forEach((sheetName: string) => {
                const sheet = workbook.Sheets[sheetName];
                // Converter planilha para JSON ou string de texto para varrer CNPJs
                const jsonSheet = XLSX.utils.sheet_to_json(sheet, { header: 1 });
                combinedText += ' ' + JSON.stringify(jsonSheet);
              });

              const cnpjs = extractCnpjs(combinedText);
              if (cnpjs.length > 0) {
                // Adiciona os CNPJs descobertos ao campo de texto
                addCnpjsToInput(cnpjs);
              } else {
                setUploadError('Nenhum CNPJ com fita de 14 dígitos foi encontrado nesta planilha.');
              }
            } catch (err) {
              setUploadError('Erro ao decodificar planilha. Verifique se o arquivo está corrompido.');
            } finally {
              setParsingFile(false);
              resolve();
            }
          };
          reader.readAsArrayBuffer(file);
        } else {
          // Tratar como arquivo texto simples (.txt)
          reader.onload = (e) => {
            try {
              const text = e.target?.result as string;
              const cnpjs = extractCnpjs(text);
              if (cnpjs.length > 0) {
                addCnpjsToInput(cnpjs);
              } else {
                setUploadError('Nenhum CNPJ válido de 14 dígitos encontrado no arquivo de texto.');
              }
            } catch (err) {
              setUploadError('Erro ao analisar o arquivo de texto.');
            } finally {
              setParsingFile(false);
              resolve();
            }
          };
          reader.readAsText(file);
        }
      } catch (err) {
        setUploadError('Ocorreu um erro ao ler o arquivo.');
        setParsingFile(false);
        resolve();
      }
    });
  };

  const addCnpjsToInput = (newCnpjs: string[]) => {
    // Unificar com a lista existente de strings
    const currentList = cnpjList
      .split(/[\n,;]+/)
      .map(c => c.replace(/\D/g, ''))
      .filter(c => c.length === 14);

    const merged = Array.from(new Set([...currentList, ...newCnpjs])).join('\n');
    setCnpjList(merged);
  };

  // Contratos de CNPJ limpos
  const cnpjsCount = cnpjList
    .split(/[\n,;]+/)
    .map(c => c.replace(/\D/g, ''))
    .filter(c => c.length === 14).length;

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6" id="import-export-section">
      {/* Box 1: Entrada de texto manual e botões rápidos */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <ClipboardCopy className="w-4 h-4 text-indigo-400" />
              <span>Colar CNPJs por Extenso</span>
            </label>
            <span className="text-[10px] uppercase font-mono font-bold bg-slate-950 border border-slate-850 px-2 py-1 rounded text-slate-400">
              {cnpjsCount} {cnpjsCount === 1 ? 'CNPJ Detectado' : 'CNPJs Detectados'}
            </span>
          </div>

          <textarea
            value={cnpjList}
            onChange={(e) => setCnpjList(e.target.value)}
            disabled={isProcessing}
            placeholder="Cole os CNPJs aqui, separados por vírgula, quebra de linha ou ponto-e-vírgula. Ex:&#10;13.524.368/0001-07&#10;41.517.387/0001-08&#10;00.000.000/0001-91"
            className="w-full h-44 bg-slate-950/60 text-white placeholder-slate-600 border border-slate-850 rounded-2xl p-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 resize-y font-mono"
            style={{ minHeight: "150px" }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <button
            onClick={onSearch}
            disabled={isProcessing || cnpjsCount === 0}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-98 disabled:bg-slate-850 disabled:text-slate-500 disabled:scale-100 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-indigo-600/10 border border-indigo-500/20"
            id="btn-trigger-consultation"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Consultando Lote...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-indigo-200 fill-current" />
                <span>Consultar {cnpjsCount > 0 ? `${cnpjsCount} ` : ''}CNPJ{cnpjsCount !== 1 ? 's' : ''}</span>
              </>
            )}
          </button>

          {companyData.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={onExport}
                className="flex-grow flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 hover:text-white active:scale-98 text-white font-semibold text-sm transition duration-200 shadow-lg shadow-emerald-500/10 border border-emerald-500/20"
                id="btn-export-to-excel"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Excel ({companyData.length})</span>
              </button>
              
              <button
                onClick={onClearAll}
                className="px-3 rounded-xl bg-slate-950 border border-slate-850 text-slate-400 hover:bg-slate-850 hover:text-red-400 transition"
                title="Limpar resultados ativos"
              >
                Limpar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Box 2: Uploader Drag and Drop Inteligente */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white tracking-tight mb-2.5 flex items-center gap-2">
            <UploadCloud className="w-4 h-4 text-indigo-400" />
            <span>Importação Avançada</span>
          </h3>
          <p className="text-xs text-slate-550 leading-relaxed mb-4">
            Arraste um documento corporativo que listamos CNPJs. Nossos algoritmos extraem e limpam todos os CNPJs descobertos automaticamente de fontes como CSV, Excel ou Txt.
          </p>

          <form
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 py-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
              dragActive 
                ? "border-indigo-500 bg-indigo-500/5 scale-102" 
                : "border-slate-850 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950/80"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              multiple={false}
              onChange={handleFileChange}
              accept=".csv,.xlsx,.xls,.txt"
              disabled={parsingFile}
            />
            
            <div className={`p-3 rounded-xl bg-slate-900 border border-slate-805 mb-3 transition ${parsingFile ? 'animate-bounce' : 'text-slate-400'}`}>
              <UploadCloud className="w-6 h-6" />
            </div>

            {parsingFile ? (
              <span className="text-xs text-indigo-400 font-semibold animate-pulse">
                Varrendo colunas da planilha...
              </span>
            ) : (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-300">
                  Arraste ou clique para anexar
                </p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                  Suporta .XLSX, .CSV, .TXT
                </p>
              </div>
            )}
          </form>

          {uploadError && (
            <p className="text-[10px] font-medium text-red-400 mt-2.5 animate-pulse bg-red-950/20 border border-red-900/40 px-3 py-1.5 rounded-lg flex items-center gap-1">
              <span>{uploadError}</span>
            </p>
          )}
        </div>

        <div className="mt-4 border-t border-slate-850 pt-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase font-mono tracking-wider font-semibold">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>Não tem CNPJs para testar?</span>
          </div>
          <button
            onClick={onLoadDemos}
            className="w-full py-2.5 px-4 bg-slate-950 hover:bg-slate-850 border border-slate-850 rounded-xl text-xs font-semibold text-slate-300 active:scale-98 transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Alimentar Exemplos (Corporações Br)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
