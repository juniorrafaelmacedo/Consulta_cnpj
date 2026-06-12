/**
 * Utilitários para formatação de dados do CNPJ
 */

/**
 * Converte data em formatos ISO (ex: 2026-05-09T03:00:00.000Z) ou YYYY-MM-DD para o formato brasileiro DD/MM/YYYY.
 */
export const formatDateToBr = (dateStr: any): string => {
  if (!dateStr || typeof dateStr !== 'string') return '-';
  const cleanStr = dateStr.trim();

  // Verifica já está no formato DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(cleanStr)) {
    return cleanStr;
  }

  // Verifica formato YYYY-MM-DD
  const matchYmd = cleanStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (matchYmd) {
    return `${matchYmd[3]}/${matchYmd[2]}/${matchYmd[1]}`;
  }

  // ISO Completo: "2026-05-09T03:00:00.000Z"
  const matchIso = cleanStr.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
  if (matchIso) {
    return `${matchIso[3]}/${matchIso[2]}/${matchIso[1]} ${matchIso[4]}:${matchIso[5]}`;
  }

  // Tenta conversão genérica se houver hífen
  if (cleanStr.includes('-')) {
    const parts = cleanStr.split('T')[0].split('-');
    if (parts.length === 3 && parts[0].length === 4) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
  }

  return cleanStr;
};

/**
 * Verifica se a empresa é optante pelo Simples Nacional de forma tolerante a maiúsculas/abreviações
 */
export const checkIsSimples = (simplesObj?: { simples?: string | null } | null): boolean => {
  if (!simplesObj || !simplesObj.simples) return false;
  const val = simplesObj.simples.toUpperCase().trim();
  return val === 'SIM' || val === 'S' || val === 'ACTIVE';
};

/**
 * Verifica se a empresa é optante pelo MEI
 */
export const checkIsMei = (simplesObj?: { mei?: string | null } | null): boolean => {
  if (!simplesObj || !simplesObj.mei) return false;
  const val = simplesObj.mei.toUpperCase().trim();
  return val === 'SIM' || val === 'S';
};
