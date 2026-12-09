import React, { useState } from 'react';
import { Trash2, Globe, Compass, Map, Award, Trophy, History } from 'lucide-react';
import { TOTAL_FLAGS_COUNT } from '../quiz-engine/quizUtils';
import type { MatchEntry } from './useProgress';

const getScopeShortName = (s: string) => {
  if (s === 'brazil') return 'Brasil';
  if (s === 'islands') return 'Ilhas';
  if (s === 'all-world') return 'Mundo Total';
  return 'Países ONU';
};

const getModeName = (m: string) => {
  if (m === 'blitz') return 'Blitz 60s';
  if (m === 'sudden') return 'Morte Súbita';
  return 'Clássico';
};

interface GroupStat {
  total: number;
  done: number;
  pct: number;
}

interface ProgressViewProps {
  highScore: number;
  progressStats: {
    totalMastered: number;
    totalPct: number;
    worldTotal: GroupStat;
    islandsTotal: GroupStat;
    brazilTotal: GroupStat;
    worldContinents: Array<{ label: string } & GroupStat>;
    brazilRegions: Array<{ label: string } & GroupStat>;
    avgAccuracy: number;
    maxComboEver: number;
  };
  achievements: Array<{ id: string; title: string; desc: string; unlocked: boolean }>;
  matchHistory: MatchEntry[];
  onResetAll: () => void;
  onErrorFeedback?: () => void;
}

export default function ProgressView({
  highScore,
  progressStats,
  achievements,
  matchHistory,
  onResetAll,
  onErrorFeedback,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    onErrorFeedback?.();
    onResetAll();
    setConfirmReset(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">Progresso e Recordes</h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Acompanhe seu domínio por continente e histórico de partidas
          </p>
        </div>
        <button
          onClick={handleReset}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
            confirmReset
              ? 'bg-rose-600 border-rose-500 text-white'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-rose-300'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          {confirmReset ? 'Confirmar limpeza' : 'Limpar dados'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-xs text-slate-400 block">Domínio Global</span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1 font-mono tabular-nums">
            {progressStats.totalPct}%
          </div>
          <span className="text-xs text-slate-400 tabular-nums">
            {progressStats.totalMastered} de {TOTAL_FLAGS_COUNT} bandeiras
          </span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-xs text-slate-400 block">Recorde Máximo</span>
          <div className="text-2xl font-extrabold text-amber-400 mt-1 font-mono tabular-nums">
            {highScore.toLocaleString('pt-BR')}
          </div>
          <span className="text-xs text-slate-400 tabular-nums">
            Maior combo: {progressStats.maxComboEver}x
          </span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-xs text-slate-400 block">Partidas Jogadas</span>
          <div className="text-2xl font-extrabold text-sky-400 mt-1 font-mono tabular-nums">
            {matchHistory.length}
          </div>
          <span className="text-xs text-slate-400">Salvas neste navegador</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-xs text-slate-400 block">Precisão Média</span>
          <div className="text-2xl font-extrabold text-purple-400 mt-1 font-mono tabular-nums">
            {progressStats.avgAccuracy}%
          </div>
          <span className="text-xs text-slate-400">Taxa de acerto geral</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" /> Países do Mundo ({progressStats.worldTotal.done}/{progressStats.worldTotal.total})
            </h3>
            <span className="text-xs font-mono font-bold text-sky-300 tabular-nums">
              {progressStats.worldTotal.pct}%
            </span>
          </div>
          <div className="space-y-3">
            {progressStats.worldContinents.map((c) => (
              <div key={c.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">{c.label}</span>
                  <span className="text-slate-400 font-mono tabular-nums">
                    {c.done}/{c.total} · {c.pct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full transition-all duration-300"
                    style={{ width: `${c.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" /> Ilhas e Territórios
              </h3>
              <span className="text-xs font-mono text-cyan-300 tabular-nums">
                {progressStats.islandsTotal.done}/{progressStats.islandsTotal.total} · {progressStats.islandsTotal.pct}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-teal-400 rounded-full transition-all duration-300"
                style={{ width: `${progressStats.islandsTotal.pct}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Map className="w-4 h-4 text-emerald-400" /> Estados do Brasil ({progressStats.brazilTotal.done}/{progressStats.brazilTotal.total})
              </h3>
              <span className="text-xs font-mono font-bold text-emerald-300 tabular-nums">
                {progressStats.brazilTotal.pct}%
              </span>
            </div>
            <div className="space-y-2.5">
              {progressStats.brazilRegions.map((r) => (
                <div key={r.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 font-medium">{r.label}</span>
                    <span className="text-slate-400 font-mono tabular-nums">
                      {r.done}/{r.total}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full transition-all duration-300"
                      style={{ width: `${r.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-3.5">
        <h3 className="font-bold text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" /> Conquistas
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-3 rounded-xl border flex items-center gap-3 ${
                ach.unlocked
                  ? 'bg-amber-500/10 border-amber-500/35 text-white'
                  : 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-75'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  ach.unlocked ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-500'
                }`}
              >
                <Trophy className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{ach.title}</div>
                <div className="text-xs opacity-80 truncate">{ach.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-3.5">
        <h3 className="font-bold text-white flex items-center gap-2">
          <History className="w-4 h-4 text-sky-400" /> Histórico Recente
        </h3>
        {matchHistory.length === 0 ? (
          <p className="text-xs sm:text-sm text-slate-400 py-4 text-center">
            Nenhuma partida concluída ainda. Jogue uma rodada para registrar seu histórico.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/80 max-h-80 overflow-y-auto pr-1">
            {matchHistory.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-200 truncate">
                    {getScopeShortName(m.scope)} · {getModeName(m.mode)}
                  </div>
                  <div className="text-slate-400 mt-0.5 tabular-nums">
                    {new Date(m.date).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    · Acertos: {m.correctCount}/{m.answeredCount} · Combo: {m.bestStreak}x
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono font-bold text-sm text-sky-400 tabular-nums">
                    {m.score.toLocaleString('pt-BR')} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
