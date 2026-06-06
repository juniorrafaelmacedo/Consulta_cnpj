import React, { useState, useEffect } from 'react';
import { ProgressState } from '../types';
import { Play, Square, AlertCircle, Hourglass } from 'lucide-react';

interface ProgressIndicatorProps {
  progress: ProgressState;
  isProcessing: boolean;
  onCancel: () => void;
}

const formatTime = (seconds: number): string => {
  if (seconds < 0 || !isFinite(seconds)) {
    return 'Calculando...';
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  progress,
  isProcessing,
  onCancel,
}) => {
  const { current, total, startTime, cooldownRemaining } = progress;
  const [eta, setEta] = useState<number>(Infinity);

  useEffect(() => {
    if (current > 0 && total > 0) {
      const elapsedSeconds = (Date.now() - startTime) / 1000;
      const timePerItem = elapsedSeconds / current;
      const estimatedTotalTime = timePerItem * total;
      
      // Se tivermos cooldowns no caminho, somamos as esperas estimadas (61s por lote de 3)
      const remainingItems = total - current;
      const remainingLotes = Math.ceil(remainingItems / 3);
      // Se houver lotes remanescentes, adicionar tempo de cooldown esperado
      const cooldownBuffer = remainingLotes > 0 ? (remainingLotes * 60) : 0;

      const remainingTime = (estimatedTotalTime - elapsedSeconds) + cooldownBuffer;
      setEta(remainingTime);
    } else {
      // Cálculo inicial baseado no lote
      const totalLotes = Math.ceil(total / 3);
      const estSeconds = totalLotes > 1 ? (totalLotes - 1) * 61 + (total * 1.5) : total * 2;
      setEta(estSeconds);
    }
  }, [current, total, startTime]);

  const percentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="w-full max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden mb-8">
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 -tr-y-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
            {cooldownRemaining && cooldownRemaining > 0 ? (
              <Hourglass className="w-6 h-6 animate-spin" />
            ) : (
              <Play className="w-6 h-6 animate-pulse" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-white text-base">
              {cooldownRemaining && cooldownRemaining > 0 
                ? 'Intervalo Anti-Block da API' 
                : 'Consultando CNPJs em Lote...'}
            </h3>
            <p className="text-xs text-slate-400">
              {cooldownRemaining && cooldownRemaining > 0 
                ? `Aguardando a janela do limite de requisições da API pública (3 por minuto)`
                : `Processando item paulatinamente por segurança`}
            </p>
          </div>
        </div>

        <button
          onClick={onCancel}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 active:scale-98 transition duration-200"
          id="btn-cancel-consultation"
        >
          <Square className="w-4 h-4 fill-current" />
          <span>Cancelar Consulta</span>
        </button>
      </div>

      {/* Main Progress Bar */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between items-end text-sm">
          <span className="text-slate-400 font-medium">Progresso Geral</span>
          <span className="font-semibold text-white">
            {current} <span className="text-slate-500">/</span> {total} empresas ({Math.round(percentage)}%)
          </span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
          <div
            className="bg-indigo-500 h-full rounded-full transition-all duration-500 ease-out shadow-[0_0_12px_rgba(99,102,241,0.5)]"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>

      {/* Info Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 text-sm">
        <div>
          <span className="block text-xs text-slate-500 mb-0.5">Tempo Decorrido</span>
          <span className="font-mono text-white font-medium">
            {formatTime((Date.now() - startTime) / 1000)}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 mb-0.5">Tempo Restante Estimado</span>
          <span className="font-mono text-indigo-400 font-medium">
            {current === total ? 'Concluído' : formatTime(eta)}
          </span>
        </div>
        <div className="col-span-2 sm:col-span-1 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-4">
          <span className="block text-xs text-slate-500 mb-0.5">Velocidade Média</span>
          <span className="text-white font-medium">
            {current > 0 
              ? `${((Date.now() - startTime) / 1000 / current).toFixed(1)}s / consulta`
              : 'Medindo...'}
          </span>
        </div>
      </div>

      {/* Anti-Block Rate Limit Cooldown Dashboard Card */}
      {cooldownRemaining !== undefined && cooldownRemaining > 0 && (
        <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2.5 text-amber-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div>
              <span className="font-medium block text-amber-200">Próximo lote começará em breve</span>
              <p className="text-xs text-amber-400/80">Evitando bloqueios temporários de IP.</p>
            </div>
          </div>
          <div className="text-right">
            <span className="font-mono text-2xl font-bold text-amber-300">
              {cooldownRemaining}s
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
