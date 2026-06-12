// Tipos baseados na documentação da API publica.cnpj.ws

export interface Estado {
  id: number;
  nome: string;
  sigla: string;
}

export interface InscricaoEstadual {
  inscricao_estadual: string;
  ativo: boolean;
  estado: Estado;
}

export interface Pais {
  id: string;
  iso2: string;
  iso3: string;
  nome: string;
}

export interface Porte {
  id: string;
  descricao: string;
}

export interface NaturezaJuridica {
  id: string;
  descricao: string;
}

export interface CapitalSocial {
  valor: number;
  data_ultima_atualizacao: string | null;
}

export interface AtividadeEconomica {
  id: string;
  secao: string;
  divisao: string;
  grupo: string;
  classe: string;
  subclasse: string;
  descricao: string;
}

export interface Estabelecimento {
  cnpj: string;
  tipo: 'MATRIZ' | 'FILIAL';
  nome_fantasia: string | null;
  situacao_cadastral: string;
  data_situacao_cadastral: string;
  data_inicio_atividade: string;
  cnae_fiscal?: string;
  cnae_fiscal_descricao?: string;
  atividade_principal?: AtividadeEconomica;
  atividades_secundarias?: AtividadeEconomica[];
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cep: string;
  ddd1: string;
  telefone1: string;
  email: string | null;
  pais: Pais;
  estado: Estado;
  cidade: {
    id: number;
    nome: string;
  };
  inscricoes_estaduais: InscricaoEstadual[];
}

export interface CnpjWsData {
  cnpj_raiz: string;
  razao_social: string;
  capital_social: number;
  responsavel_federativo: string | null;
  atualizado_em: string;
  porte: Porte;
  natureza_juridica: NaturezaJuridica;
  simples?: {
    simples: string | null;
    mei: string | null;
    data_opcao_simples: string | null;
    data_exclusao_simples: string | null;
    data_opcao_mei: string | null;
    data_exclusao_mei: string | null;
  };
  estabelecimento: Estabelecimento;
  // O endpoint /cnpj/:numero retorna apenas o estabelecimento correspondente
}

export interface ProgressState {
  current: number;
  total: number;
  startTime: number;
}
