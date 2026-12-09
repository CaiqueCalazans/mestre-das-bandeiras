import React, { useState, useEffect } from 'react';
import { Globe } from 'lucide-react';
import BrazilStateFlagSVG from './BrazilStateFlagSVG';
import type { FlagItem } from '../knowledge-base/flagsDatabase';

interface FlagDisplayProps {
  item: FlagItem | null | undefined;
  className?: string;
}

export default function FlagDisplay({ item, className = 'w-full h-full' }: FlagDisplayProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [item?.iso, item?.isBrazilState]);

  if (!item) return null;

  if (item.isBrazilState) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <BrazilStateFlagSVG uf={item.iso} />
      </div>
    );
  }

  const officialSvgUrl = `https://flagcdn.com/${item.iso.toLowerCase()}.svg`;

  if (imgError) {
    return (
      <div className={`${className} flex flex-col items-center justify-center bg-slate-800/80 text-slate-300 border border-slate-700 rounded-xl p-3`}>
        <Globe className="w-8 h-8 text-sky-400 mb-1.5" />
        <span className="text-xs font-mono uppercase tracking-widest text-slate-400">
          {item.name} · {item.iso.toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <img
        src={officialSvgUrl}
        alt={`Bandeira oficial de ${item.name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="max-w-full max-h-full object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)] rounded-md select-none transition-transform duration-200"
        draggable={false}
      />
    </div>
  );
}
