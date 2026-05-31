/**
 * ══════════════════════════════════════════════════
 *  ErrorMessage — Universal xato ko'rsatish
 * ══════════════════════════════════════════════════
 */

import { AlertCircle } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorMessage({ message, onRetry, className = '' }: ErrorMessageProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-20 ${className}`}>
      <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
      <p className="text-red-600 font-medium mb-2 text-lg">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-6 py-3 bg-[#1a2f6e] text-white rounded-xl text-sm font-medium hover:bg-[#13244a] transition active:scale-95"
        >
          Qayta urinish
        </button>
      )}
    </div>
  );
}
