import React, { useState, useEffect } from 'react';
import type { ProgressState } from '../types';

interface ProgressIndicatorProps {
  progress: ProgressState;
}

const formatTime = (seconds: number): string => {
  if (seconds < 0 || !isFinite(seconds)) {
    return 'Calculando...';
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ progress }) => {
  const { current, total, startTime } = progress;
  const [eta, setEta] = useState<number>(Infinity);

  useEffect(() => {
    if (current > 0 && total > 0) {
      const elapsedTime = (Date.now() - startTime) / 1000;
      const timePerItem = elapsedTime / current;
      const estimatedTotalTime = timePerItem * total;
      const remainingTime = estimatedTotalTime - elapsedTime;
      setEta(remainingTime);
    }
  }, [current, total, startTime]);

  const percentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="w-full max-w-2xl mx-auto bg-base-200 p-6 rounded-xl shadow-lg border border-base-300 mb-8 animate-fade-in">
      <div className="flex justify-between items-center mb-2 text-sm text-gray-400">
        <span>Progresso da Consulta</span>
        <span>
          {current} de {total}
        </span>
      </div>
      <div className="w-full bg-base-300 rounded-full h-2.5">
        <div
          className="bg-brand-secondary h-2.5 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <div className="text-right text-xs text-gray-500 mt-2">
        Tempo restante estimado: {formatTime(eta)}
      </div>
    </div>
  );
};
