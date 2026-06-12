import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-base-200 border-t border-base-300">
      <div className="container mx-auto px-4 py-6 text-center text-gray-400 text-sm flex flex-col gap-1">
        <p>
          Desenvolvido por <span className="text-white font-medium">Junior Rafael</span>
        </p>
        <p>
          Versão da atualização: 1.4.0 (Junho/2026)
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Dados fornecidos pela API pública do{' '}
          <a
            href="https://cnpj.ws/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-secondary hover:underline"
          >
            CNPJ.WS
          </a>
          .
        </p>
      </div>
    </footer>
  );
};
