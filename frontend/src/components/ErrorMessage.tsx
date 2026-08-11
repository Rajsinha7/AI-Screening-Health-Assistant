import React from 'react';
import { AlertCircle, X, RefreshCw } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
  onDismiss: () => void;
  onRetry?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  onDismiss,
  onRetry,
}) => {
  return (
    <div className="w-full max-w-xl mx-auto my-3 p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 flex items-start justify-between gap-3 shadow-lg animate-fadeIn backdrop-blur-md">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300">Connection or Processing Notice</h4>
          <p className="text-xs text-rose-200/90 mt-1 leading-relaxed">{message}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-900/80 hover:bg-rose-800 text-rose-100 text-xs font-medium border border-rose-700 transition-all"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry</span>
          </button>
        )}
        <button
          onClick={onDismiss}
          className="p-1 rounded-md hover:bg-rose-900/50 text-rose-300 hover:text-rose-100 transition-all"
          title="Dismiss notice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
