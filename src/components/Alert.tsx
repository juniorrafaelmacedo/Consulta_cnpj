import React from 'react';
import { AlertCircle, X } from 'lucide-react';

interface AlertProps {
  message: string;
  onDismiss?: () => void;
}

export const Alert: React.FC<AlertProps> = ({ message, onDismiss }) => {
  return (
    <div className="bg-red-950/30 border border-red-900/50 text-red-300 p-4 rounded-xl flex items-start gap-3 transition-all duration-300 shadow-lg" role="alert">
      <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
      <div className="flex-grow text-sm font-medium">
        {message}
      </div>
      {onDismiss && (
        <button 
          onClick={onDismiss} 
          className="text-red-400 hover:text-red-200 transition p-1 rounded-lg hover:bg-red-900/20"
          aria-label="Dismiss alert"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
