import React from 'react';
import { Search, Check, BookOpen, Landmark, ExternalLink } from 'lucide-react';
import FlagDisplay from '../flags-renderer/FlagDisplay';
import { getDifficultyLabel, getItemKey } from '../quiz-engine/quizUtils';
import type { FlagItem } from '../knowledge-base/flagsDatabase';

interface AtlasViewProps {
  scope: string;
  onSwitchScope: (newScope: string) => void;
  activeDatabase: FlagItem[];
  atlasItems: FlagItem[];
  availableRegions: string[];
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  atlasRegion: string;
  setAtlasRegion: (val: string) => void;
  atlasDifficulty: number;
  setAtlasDifficulty: (val: number) => void;
  masteredSet: Set<string>;
}

export default function AtlasView({
  scope,
  onSwitchScope,
  activeDatabase,
  atlasItems,
  availableRegions,
  searchTerm,
  setSearchTerm,
  atlasRegion,
  setAtlasRegion,
  atlasDifficulty,
  setAtlasDifficulty,
  masteredSet,
}: AtlasViewProps) {
  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">
            {scope === 'brazil'
              ? 'Atlas do Brasil'
              : scope === 'islands'
                ? 'Ilhas e Territórios'
                : scope === 'all-world'
                  ? 'Enciclopédia Mundial'
                  : 'Atlas Oficial (195 ONU)'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 tabular-nums">
            Exibindo {atlasItems.length} de {activeDatabase.length} registros
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'world', label: 'Países (195)' },
            { id: 'islands', label: 'Ilhas (45)' },
            { id: 'all-world', label: 'Todos (240)' },
            { id: 'brazil', label: 'Brasil (27)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSwitchScope(tab.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                scope === tab.id
                  ? 'bg-sky-600 border-sky-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar nome, capital, soberania ou ISO..."
            aria-label="Buscar bandeira no Atlas"
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>
        <div className="grid grid-cols-2 sm:flex gap-2.5">
          <select
            value={atlasRegion}
            onChange={(e) => setAtlasRegion(e.target.value)}
            aria-label="Filtrar por região"
            className="min-h-[44px] px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-sky-500"
          >
            {availableRegions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select
            value={atlasDifficulty}
            onChange={(e) => setAtlasDifficulty(Number(e.target.value))}
            aria-label="Filtrar por dificuldade"
            className="min-h-[44px] px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value={0}>Todas dificuldades</option>
            <option value={1}>Fácil</option>
            <option value={2}>Médio</option>
            <option value={3}>Difícil</option>
          </select>
        </div>
      </div>

      {atlasItems.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
          Nenhuma bandeira encontrada com os filtros atuais.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {atlasItems.map((item) => {
            const diffInfo = getDifficultyLabel(item.difficulty);
            const isMastered = masteredSet.has(getItemKey(item));
            const isBrazil = scope === 'brazil' || Boolean(item.isBrazilState);

            return (
              <article
                key={getItemKey(item)}
                className={`bg-slate-900/75 border rounded-2xl p-4 flex flex-col justify-between transition-colors ${
                  isMastered ? 'border-emerald-500/40' : 'border-slate-800/90'
                }`}
              >
                <div>
                  <div className="h-32 bg-slate-950/60 rounded-xl p-3 flex items-center justify-center mb-3.5">
                    <FlagDisplay item={item} />
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-bold text-white text-base leading-snug">{item.name}</h3>
                    <span className="text-xs font-mono uppercase text-slate-400 shrink-0">
                      {item.iso}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                    <span className={`font-semibold ${diffInfo.color}`}>{diffInfo.text}</span>
                    {isMastered && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                          <Check className="w-3 h-3" /> Dominada
                        </span>
                      </>
                    )}
                    {item.sovereignty && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300/90">{item.sovereignty}</span>
                      </>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <div>
                      <span className="text-slate-500 block">Capital</span>
                      <span className="text-slate-200 font-semibold">{item.capital}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">{isBrazil ? 'Região' : 'Continente'}</span>
                      <span className="text-sky-300 font-semibold">{item.continent}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">População</span>
                      <span className="text-slate-200 font-semibold tabular-nums">{item.population}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Área</span>
                      <span className="text-slate-200 font-semibold tabular-nums">{item.area}</span>
                    </div>
                    {item.language && (
                      <div className="col-span-2">
                        <span className="text-slate-500">Idioma: </span>
                        <span className="text-slate-300">{item.language}</span>
                      </div>
                    )}
                    {item.currency && (
                      <div className="col-span-2">
                        <span className="text-slate-500">Moeda: </span>
                        <span className="text-slate-300">{item.currency}</span>
                      </div>
                    )}
                    {item.gentilico && (
                      <div className="col-span-2">
                        <span className="text-slate-500">Gentílico: </span>
                        <span className="text-slate-300">{item.gentilico}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-3">
                  <p className="text-xs text-slate-300 leading-relaxed">{item.fact}</p>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://pt.wikipedia.org/w/index.php?search=${encodeURIComponent(item.name)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 transition-colors whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Wikipédia
                      <ExternalLink className="w-3 h-3 opacity-70" />
                    </a>
                    {isBrazil && (
                      <a
                        href={`https://www.ibge.gov.br/cidades-e-estados/${item.iso.toLowerCase()}.html`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-semibold text-emerald-300 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Landmark className="w-3.5 h-3.5" /> IBGE
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
