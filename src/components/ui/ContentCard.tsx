/**
 * ══════════════════════════════════════════════════
 *  ContentCard — Universal kontent kartochkasi
 * ═════════════════════════════════════════════════
 */

import { ArrowRight } from 'lucide-react';

interface ContentCardProps {
  level: string;
  category?: string;
  title: string;
  preview: string;
  metadata?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function ContentCard({
  level,
  category,
  title,
  preview,
  metadata,
  icon,
  onClick,
  className = '',
}: ContentCardProps) {
  return (
    <div
      onClick={onClick}
      className={`group bg-white rounded-2xl border border-[#dce8ff] p-6 hover:border-[#6b99f5] hover:shadow-lg transition-all cursor-pointer ${className}`}
    >
      <div className="flex justify-between items-start mb-4">
        <span className="px-3 py-1 bg-blue-50 text-[#3d6fe8] text-xs font-bold rounded-full uppercase tracking-wider">
          {level}
        </span>
        {category && (
          <span className="text-xs text-gray-400 capitalize">{category}</span>
        )}
      </div>

      <div className="flex items-start gap-4">
        {icon && (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1a2f6e] to-[#3d6fe8] flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-[#1a2f6e] mb-2 group-hover:text-[#3d6fe8] transition line-clamp-2">
            {title}
          </h3>
          <p className="text-sm text-gray-500 line-clamp-3">{preview}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#eef3ff]">
        <span className="text-xs text-gray-400">{metadata}</span>
        <ArrowRight className="w-5 h-5 text-[#3d6fe8] opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </div>
  );
}
