import { CnpjWsData } from '../types';

const CNPJWS_BASE_URL = 'https://publica.cnpj.ws/cnpj';

export const fetchCnpjData = async (cnpj: string, signal: AbortSignal): Promise<CnpjWsData> => {
  // Limpar caracteres não numéricos
  const cleanCnpj = cnpj.replace(/\D/g, '');
  const url = `${CNPJWS_BASE_URL}/${cleanCnpj}`;

  try {
    const response = await fetch(url, { signal });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`CNPJ ${cnpj} não encontrado na Receita Federal.`);
      }
      if (response.status === 429) {
        throw new Error('Limite de consultas por minuto da API pública excedido (Máximo 3/min).');
      }
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.detalhes || `Falha ao buscar os dados do CNPJ ${cnpj}.`);
    }

    const data: CnpjWsData = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw error;
      }
      throw new Error(error.message || 'Não foi possível conectar à API.');
    }
    throw new Error('Ocorreu um erro desconhecido na API.');
  }
};
