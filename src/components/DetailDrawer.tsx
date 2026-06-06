import React from 'react';
import { CnpjWsData, Socio } from '../types';
import { X, Building2, MapPin, Contact, FileText, ExternalLink, Calendar, Compass, PhoneCall, ShieldCheck } from 'lucide-react';

interface DetailDrawerProps {
  company: CnpjWsData | null;
  onClose: () => void;
}

const getSintegraUrlForState = (uf: string): string => {
  const urls: { [key: string]: string } = {
    SP: 'https://www.cadesp.fazenda.sp.gov.br/',
    RJ: 'http://www4.fazenda.rj.gov.br/cadastroEstado/selecionaOpcaoCadastro.carregado',
    MG: 'http://www.fazenda.mg.gov.br/',
    RS: 'https://www.sefaz.rs.gov.br/CCC/CCC-CON-SOL.aspx',
    PR: 'http://www.fazenda.pr.gov.br/',
    SC: 'http://www.sef.sc.gov.br/',
    BA: 'http://www.sefaz.ba.gov.br/',
    PE: 'http://www.sefaz.pe.gov.br/',
    CE: 'http://www.sefaz.ce.gov.br/',
    GO: 'http://www.sefaz.go.gov.br/',
    MA: 'http://www.sefaz.ma.gov.br/',
    PA: 'http://www.sefaz.pa.gov.br/',
    PB: 'http://www.sefaz.pb.gov.br/',
    RN: 'http://www.set.rn.gov.br/',
    AL: 'http://www.sefaz.al.gov.br/',
    SE: 'http://www.sefaz.se.gov.br/',
    PI: 'http://www.sefaz.pi.gov.br/',
    MT: 'http://www.sefaz.mt.gov.br/',
    MS: 'http://www.sefaz.ms.gov.br/',
    ES: 'http://www.sefaz.es.gov.br/',
    TO: 'http://www.sefaz.to.gov.br/',
    RO: 'http://www.sefin.ro.gov.br/',
    AC: 'http://www.sefaz.ac.gov.br/',
    AM: 'http://www.sefaz.am.gov.br/',
    AP: 'http://www.sefaz.ap.gov.br/',
    RR: 'http://www.sefaz.rr.gov.br/',
    DF: 'http://www.fazenda.df.gov.br/'
  };
  return urls[uf.toUpperCase()] || 'http://www.sintegra.gov.br/';
};

const formatCurrency = (value: number | undefined) => {
  if (value === undefined) return '-';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatCnpj = (cnpj: string) => {
  return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
};

const formatCep = (cep: string) => {
  return cep.replace(/^(\d{5})(\d{3})$/, '$1-$2');
};

export const DetailDrawer: React.FC<DetailDrawerProps> = ({ company, onClose }) => {
  if (!company) return null;

  const est = company.estabelecimento;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-over Content Container */}
      <div className="relative w-full max-w-2xl bg-slate-900 border-l border-slate-800 shadow-2xl h-full flex flex-col justify-between overflow-y-auto animate-slide-in">
        {/* Header */}
        <div className="p-6 border-b border-slate-850 sticky top-0 bg-slate-900 z-10 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                est.tipo === 'MATRIZ' ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20' : 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
              }`}>
                {est.tipo}
              </span>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                est.situacao_cadastral === 'Ativa' ? 'bg-green-500/15 text-green-400 border border-green-500/20' : 'bg-red-500/15 text-red-400 border border-red-500/20'
              }`}>
                {est.situacao_cadastral}
              </span>
              {company.simples?.simples === 'S' && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/20">
                  SIMPLES NACIONAL
                </span>
              )}
            </div>
            
            <h2 className="text-lg font-bold text-white tracking-tight" title={company.razao_social}>
              {company.razao_social}
            </h2>
            
            {est.nome_fantasia && (
              <p className="text-sm font-medium text-slate-400 mt-0.5">
                Nome de Fantasia: <span className="text-slate-300">{est.nome_fantasia}</span>
              </p>
            )}
            
            <p className="text-xs text-slate-500 font-mono mt-1">
              CNPJ: {formatCnpj(est.cnpj)}
            </p>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 bg-slate-950 border border-slate-850 text-slate-500 hover:text-white rounded-xl transition hover:border-slate-700"
            id="btn-close-detail-drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - Detailed sections */}
        <div className="p-6 space-y-6 flex-grow">
          {/* Section 1: Cadastro Básico */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              <span>Atributos Corporativos</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/40 border border-slate-850 text-sm">
              <div>
                <span className="block text-xs text-slate-500">Fundação</span>
                <span className="text-slate-300 flex items-center gap-1.5 font-medium mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  {est.data_inicio_atividade}
                </span>
              </div>
              
              <div>
                <span className="block text-xs text-slate-500">Capital Social</span>
                <span className="text-slate-300 font-mono font-semibold mt-0.5 block">
                  {formatCurrency(company.capital_social)}
                </span>
              </div>

              <div className="sm:col-span-2 border-t border-slate-850 pt-2.5">
                <span className="block text-xs text-slate-500">Porte da Empresa</span>
                <span className="text-slate-300 font-medium">{company.porte.descricao}</span>
              </div>

              <div className="sm:col-span-2">
                <span className="block text-xs text-slate-500">Natureza Jurídica</span>
                <span className="text-slate-300 text-xs font-medium leading-relaxed mt-0.5 block">
                  [{company.natureza_juridica.id}] {company.natureza_juridica.descricao}
                </span>
              </div>
            </div>
          </section>

          {/* Section Sintegra & IE */}
          <section className="space-y-3" id="sintegra-details-section">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5" />
              <span>Sintegra & Inscrições Estaduais (ICMS)</span>
            </h3>

            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 text-sm space-y-3.5">
              <p className="text-xs text-slate-400 leading-relaxed">
                As Inscrições Estaduais (IE) são obtidas via integração consolidada com o cadastro do <strong>Sintegra Nacional / Cadastro Centralizado de Contribuintes (CCC)</strong> de cada unidade federativa.
              </p>

              {(!est.inscricoes_estaduais || est.inscricoes_estaduais.length === 0) ? (
                <div className="p-3 bg-slate-900 border border-slate-850/60 rounded-lg text-xs text-slate-500">
                  Nenhuma inscrição estadual de contribuinte do ICMS registrada ou ativa para este CNPJ na Receita Federal e secretarias de fazenda estaduais. (Possível prestador exclusivamente de serviços - ISSQN).
                </div>
              ) : (
                <div className="space-y-2.5">
                  {est.inscricoes_estaduais.map((ie, idx) => (
                    <div 
                      key={`${ie.inscricao_estadual}-${idx}`}
                      className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[9px] font-semibold text-slate-500 uppercase font-mono block">Inscrição Estadual</span>
                        <span className="text-white font-mono font-bold text-sm tracking-wide">{ie.inscricao_estadual}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="text-left sm:text-right">
                          <span className="text-[9px] text-slate-500 block">Jurisdição / UF</span>
                          <span className="text-slate-300 font-bold text-xs">{ie.estado.nome} ({ie.estado.sigla})</span>
                        </div>

                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider ${
                          ie.ativo ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
                        }`}>
                          {ie.ativo ? 'ATIVA' : 'INATIVA / BAIXADA'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Botões de Consulta Direta / Redirecionamento ao portal do Estado */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <a
                  href={`https://dfe-portal.svrs.rs.gov.br/CCC/Consulta`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-400 rounded-xl text-xs font-semibold tracking-tight transition duration-200"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>CCC Sefaz Nacional</span>
                </a>

                <a
                  href={getSintegraUrlForState(est.estado.sigla)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 rounded-xl text-xs font-semibold tracking-tight transition duration-200"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Sintegra {est.estado.sigla}</span>
                </a>
              </div>
            </div>
          </section>

          {/* Section 2: Atividades de Negócio */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold text-violet-400 uppercase tracking-widest flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>Atividades Econômicas (CNAE)</span>
            </h3>
            <div className="space-y-2.5">
              {/* Primary */}
              <div className="p-4 rounded-xl bg-slate-950/40 border border-violet-500/10">
                <span className="inline-block bg-violet-500/10 text-violet-400 border border-violet-500/20 text-[10px] font-bold px-2 py-0.5 rounded mb-1.5">
                  CNAE Principal
                </span>
                <p className="text-sm font-medium text-white leading-relaxed">
                  {est.cnae_fiscal && (
                    <span className="font-mono text-xs text-violet-400 font-bold block mb-0.5">
                      Código: {est.cnae_fiscal}
                    </span>
                  )}
                  {est.cnae_fiscal_descricao || '-'}
                </p>
              </div>

              {/* Secondary if available */}
              {est.atividades_secundarias && est.atividades_secundarias.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 max-h-48 overflow-y-auto">
                  <span className="block text-xs text-slate-500 font-semibold mb-2">
                    Atividades Secundárias ({est.atividades_secundarias.length})
                  </span>
                  <ul className="space-y-3 divide-y divide-slate-850">
                    {est.atividades_secundarias.map((sec, idx) => (
                      <li key={`${sec.codigo || 'sec'}-${idx}`} className={`text-xs text-slate-400 leading-relaxed ${idx > 0 ? 'pt-2.5' : ''}`}>
                        <span className="font-mono font-semibold text-slate-550 block mb-0.5">Código: {sec.codigo}</span>
                        {sec.descricao}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* Section 3: Endereço Residente */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>Endereço Registrado</span>
            </h3>
            <div className="space-y-3 p-4 rounded-xl bg-slate-950/40 border border-slate-850 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <span className="block text-xs text-slate-500">Logradouro / Logística</span>
                  <span className="text-slate-200 mt-0.5 block font-medium">
                    {est.logradouro}, Nº {est.numero}
                  </span>
                  {est.complemento && (
                    <span className="block text-xs text-slate-440 italic mt-0.5">Complemento: {est.complemento}</span>
                  )}
                </div>

                <div>
                  <span className="block text-xs text-slate-500">Bairro</span>
                  <span className="text-slate-300 mt-0.5 block font-medium">{est.bairro}</span>
                </div>

                <div>
                  <span className="block text-xs text-slate-500">CEP</span>
                  <span className="text-slate-300 mt-0.5 block font-mono font-medium">{formatCep(est.cep)}</span>
                </div>

                <div>
                  <span className="block text-xs text-slate-500">Município / UF</span>
                  <span className="text-slate-300 mt-0.5 block font-medium">
                    {est.cidade.nome} ({est.estado.sigla})
                  </span>
                </div>

                <div>
                  <span className="block text-xs text-slate-500">País</span>
                  <span className="text-slate-300 mt-0.5 block font-medium">{est.pais.nome}</span>
                </div>
              </div>

              {/* Geo Maps External Routing button */}
              <div className="pt-3 border-t border-slate-850">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${est.logradouro}, ${est.numero} - ${est.bairro}, ${est.cidade.nome} - ${est.estado.sigla}, ${est.cep}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2 bg-slate-900 border border-slate-805 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold tracking-tight transition duration-200"
                >
                  <Compass className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Localizar no Google Maps</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </div>
            </div>
          </section>

          {/* Section 4: Contact & Communication */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
              <Contact className="w-4 h-4" />
              <span>Canais de Contato</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/40 border border-slate-850 text-sm">
              <div>
                <span className="block text-xs text-slate-500">Telefone Primário</span>
                <a 
                  href={`tel:${est.ddd1}${est.telefone1}`}
                  className="text-amber-400 hover:underline mt-0.5 inline-flex items-center gap-1.5 font-medium"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-slate-500" />
                  ({est.ddd1}) {est.telefone1}
                </a>
              </div>

              <div>
                <span className="block text-xs text-slate-500">E-mail Cadastral</span>
                {est.email ? (
                  <a 
                    href={`mailto:${est.email}`}
                    className="text-amber-400 hover:underline mt-0.5 block truncate font-medium"
                    title={est.email}
                  >
                    {est.email}
                  </a>
                ) : (
                  <span className="text-slate-550 mt-0.5 block">Não informado</span>
                )}
              </div>
            </div>
          </section>

          {/* Section 5: Socios (Partners) */}
          {company.socios && company.socios.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span>Quadro de Sócios e Administradores (QSA)</span>
              </h3>
              <div className="grid grid-cols-1 gap-2.5 max-h-56 overflow-y-auto">
                {company.socios.map((soc: Socio, idx) => (
                  <div key={`${soc.nome || 'socio'}-${idx}`} className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-xl text-xs space-y-1">
                    <div className="flex justify-between items-start gap-3">
                      <span className="font-semibold text-white truncate max-w-sm block">
                        {soc.nome}
                      </span>
                      <span className="text-[10px] bg-slate-900 border border-slate-805 text-slate-400 px-2 py-0.5 rounded uppercase font-mono font-semibold">
                        Sócio
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-slate-500 mt-1 pt-1.5 border-t border-slate-900/50">
                      <div>
                        <span className="text-[9px] block">Função / Qualificação</span>
                        <span className="text-slate-400 font-medium truncate block" title={soc.qualificacao_socio.descricao}>
                          {soc.qualificacao_socio.descricao}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] block">Faixa Etária</span>
                        <span className="text-slate-400 font-medium">{soc.faixa_etaria || '-'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer info update */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-850 flex items-center justify-between text-[10px] text-slate-500">
          <span>Última atualização: {company.atualizado_em ? new Date(company.atualizado_em).toLocaleDateString('pt-BR') : '-'}</span>
          <span>Atualizado via RFB & Sintegra</span>
        </div>
      </div>
    </div>
  );
};
