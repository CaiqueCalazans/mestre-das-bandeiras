import React from 'react';
import {
  Globe, MapPin, Users, Maximize2, Languages, Coins,
  Info, Landmark, Pause, FastForward, BookOpen, ExternalLink
} from 'lucide-react';
import type { FlagItem } from './flagsDatabase';

interface KnowledgeCardProps {
  item: FlagItem | null | undefined;
  scope: string;
  onNext?: () => void;
  autoAdvancePaused?: boolean;
  onTogglePause?: () => void;
  showNextButton?: boolean;
  compactMode?: boolean;
}

export default function KnowledgeCard({
  item,
  scope,
  onNext,
  autoAdvancePaused = false,
  onTogglePause,
  showNextButton = false,
  compactMode = false
}: KnowledgeCardProps) {
  if (!item) return null;
  const isBrazil = scope === 'brazil' || Boolean(item.isBrazilState);

  return (
    <div className="bg-slate-900/90 border border-sky-500/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl animate-fadeIn text-left">
      {!compactMode && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h3 className="text-lg sm:text-xl font-bold text-white">{item.name}</h3>
              <span className="text-xs font-mono uppercase text-sky-400">
                {item.iso}
              </span>
            </div>
            {item.sovereignty && (
              <div className="flex items-center gap-1.5 text-xs text-amber-300/90 font-medium mt-1">
                <Landmark className="w-3.5 h-3.5 shrink-0" />
                <span>{item.sovereignty}</span>
              </div>
            )}
          </div>

          {showNextButton && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onTogglePause}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  autoAdvancePaused
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Pause className="w-3.5 h-3.5" />
                {autoAdvancePaused ? 'Pausado' : 'Pausar'}
              </button>
              <button
                onClick={onNext}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-[0.98] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-sky-600/20 transition-all whitespace-nowrap shrink-0"
              >
                Próxima <FastForward className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 text-xs">
        {item.continent && (
          <div>
            <span className="text-slate-400 flex items-center gap-1.5 mb-0.5">
              <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              {isBrazil ? 'Região' : 'Continente'}
            </span>
            <strong className="text-slate-100 text-sm block truncate">{item.continent}</strong>
          </div>
        )}
        {item.capital && (
          <div>
            <span className="text-slate-400 flex items-center gap-1.5 mb-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Capital
            </span>
            <strong className="text-slate-100 text-sm block truncate" title={item.capital}>
              {item.capital}
            </strong>
          </div>
        )}
        {item.population && (
          <div>
            <span className="text-slate-400 flex items-center gap-1.5 mb-0.5">
              <Users className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              População
            </span>
            <strong className="text-slate-100 text-sm block truncate tabular-nums">{item.population}</strong>
          </div>
        )}
        {item.area && (
          <div>
            <span className="text-slate-400 flex items-center gap-1.5 mb-0.5">
              <Maximize2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              Área Territorial
            </span>
            <strong className="text-slate-100 text-sm block truncate tabular-nums">{item.area}</strong>
          </div>
        )}
        {item.language && (
          <div>
            <span className="text-slate-400 flex items-center gap-1.5 mb-0.5">
              <Languages className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              Idioma Oficial
            </span>
            <strong className="text-slate-100 text-sm block truncate" title={item.language}>
              {item.language}
            </strong>
          </div>
        )}
        {item.currency && (
          <div>
            <span className="text-slate-400 flex items-center gap-1.5 mb-0.5">
              <Coins className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
              Moeda
            </span>
            <strong className="text-slate-100 text-sm block truncate" title={item.currency}>
              {item.currency}
            </strong>
          </div>
        )}
        {item.gentilico && (
          <div>
            <span className="text-slate-400 flex items-center gap-1.5 mb-0.5">
              <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Gentílico
            </span>
            <strong className="text-slate-100 text-sm block truncate" title={item.gentilico}>
              {item.gentilico}
            </strong>
          </div>
        )}
      </div>

      {!compactMode && item.fact && (
        <div className="flex items-start gap-2.5 pt-3 border-t border-slate-800/80">
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{item.fact}</p>
        </div>
      )}

      {!compactMode && (
        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href={`https://pt.wikipedia.org/w/index.php?search=${encodeURIComponent(item.name)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Ver na Wikipédia
            <ExternalLink className="w-3 h-3 opacity-75" />
          </a>

          {isBrazil && (
            <a
              href={`https://www.ibge.gov.br/cidades-e-estados/${item.iso.toLowerCase()}.html`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-semibold text-emerald-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Landmark className="w-3.5 h-3.5" />
              Dados oficiais no IBGE
              <ExternalLink className="w-3 h-3 opacity-75" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
