/**
 * ══════════════════════════════════════════════════
 *  LoadingSpinner — Universal yuklanish indikatori
 * ══════════════════════════════════════════════════
 * Har qanday sahifada foydalanish uchun mo'ljallangan.
 */

import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  className?: string;
}

export function LoadingSpinner({
  size = 'lg',
  message = 'Yuklanmoqda...',
  className = '',
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`flex flex-col items-center justify-center py-20 ${className}`}>
      <Loader2 className={`${sizeClasses[size]} text-[#3d6fe8] animate-spin mb-4`} />
      {message && <p className="text-[#2d4080] font-medium text-sm">{message}</p>}
    </div>
  );
}
