// Tipos baseados na documentação da API publica.cnpj.ws och para mocks/demo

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

export interface Socio {
  nome: string;
  faixa_etaria: string;
  qualificacao_socio: {
    descricao: string;
  };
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
  logradouro: string;
  numero: string;
  complemento: string | null;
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
  atividades_secundarias?: {
    codigo: string;
    descricao: string;
  }[];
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
    simples: 'S' | 'N' | null;
    data_opcao_simples: string | null;
  };
  estabelecimento: Estabelecimento;
  socios?: Socio[];
}

export interface ProgressState {
  current: number;
  total: number;
  startTime: number;
  cooldownRemaining?: number;
}
