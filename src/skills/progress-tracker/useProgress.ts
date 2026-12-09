import { useState, useMemo, useCallback } from 'react';
import {
  COUNTRIES_DB,
  TERRITORIES_DB,
  BRAZIL_STATES_DB,
  type FlagItem
} from '../knowledge-base/flagsDatabase';
import { getItemKey, TOTAL_FLAGS_COUNT } from '../quiz-engine/quizUtils';

export interface MatchEntry {
  id: number;
  date: string;
  scope: string;
  mode: string;
  challengeType: string;
  score: number;
  correctCount: number;
  answeredCount: number;
  bestStreak: number;
}

export function useProgress() {
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('mestredasbandeiras_highscore') || 0);
    } catch {
      return 0;
    }
  });

  const [masteredKeys, setMasteredKeys] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('mdb_mastered_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [matchHistory, setMatchHistory] = useState<MatchEntry[]>(() => {
    try {
      const raw = localStorage.getItem('mdb_history_v1');
      return raw ? (JSON.parse(raw) as MatchEntry[]) : [];
    } catch {
      return [];
    }
  });

  const masteredSet = useMemo(() => new Set(masteredKeys), [masteredKeys]);

  const markMastered = useCallback((item: FlagItem) => {
    const key = getItemKey(item);
    setMasteredKeys((prev) => {
      if (prev.includes(key)) return prev;
      const updated = [...prev, key];
      try {
        localStorage.setItem('mdb_mastered_v1', JSON.stringify(updated));
      } catch {
        // Ignora erro de storage
      }
      return updated;
    });
  }, []);

  const recordMatch = useCallback((entry: MatchEntry) => {
    setHighScore((prevHigh) => {
      if (entry.score > prevHigh) {
        try {
          localStorage.setItem('mestredasbandeiras_highscore', String(entry.score));
        } catch {
          // Ignora erro de storage
        }
        return entry.score;
      }
      return prevHigh;
    });

    if (entry.answeredCount > 0) {
      setMatchHistory((prev) => {
        const updated = [entry, ...prev].slice(0, 30);
        try {
          localStorage.setItem('mdb_history_v1', JSON.stringify(updated));
        } catch {
          // Ignora erro de storage
        }
        return updated;
      });
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    setMasteredKeys([]);
    setMatchHistory([]);
    setHighScore(0);
    try {
      localStorage.removeItem('mdb_mastered_v1');
      localStorage.removeItem('mdb_history_v1');
      localStorage.removeItem('mestredasbandeiras_highscore');
    } catch {
      // Ignora erro de storage
    }
  }, []);

  const progressStats = useMemo(() => {
    const calcGroup = (items: FlagItem[]) => {
      const total = items.length;
      const done = items.filter((item) => masteredSet.has(getItemKey(item))).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return { total, done, pct };
    };

    const worldContinents = ['América', 'Europa', 'Ásia', 'África', 'Oceania'].map((reg) => ({
      label: reg,
      ...calcGroup(COUNTRIES_DB.filter((c) => c.continent === reg)),
    }));

    const brazilRegions = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'].map((reg) => ({
      label: reg,
      ...calcGroup(BRAZIL_STATES_DB.filter((c) => c.continent === reg)),
    }));

    const totalMastered = masteredSet.size;
    const totalPct = Math.round((totalMastered / TOTAL_FLAGS_COUNT) * 100);
    const totalAnsweredAllTime = matchHistory.reduce((acc, m) => acc + (m.answeredCount || 0), 0);
    const totalCorrectAllTime = matchHistory.reduce((acc, m) => acc + (m.correctCount || 0), 0);
    const avgAccuracy =
      totalAnsweredAllTime > 0 ? Math.round((totalCorrectAllTime / totalAnsweredAllTime) * 100) : 0;
    const maxComboEver = matchHistory.reduce((acc, m) => Math.max(acc, m.bestStreak || 0), 0);

    return {
      totalMastered,
      totalPct,
      worldTotal: calcGroup(COUNTRIES_DB),
      islandsTotal: calcGroup(TERRITORIES_DB),
      brazilTotal: calcGroup(BRAZIL_STATES_DB),
      worldContinents,
      brazilRegions,
      avgAccuracy,
      maxComboEver,
    };
  }, [masteredSet, matchHistory]);

  const achievements = useMemo(
    () => [
      {
        id: 'first-game',
        title: 'Primeira Partida',
        desc: 'Conclua 1 desafio completo',
        unlocked: matchHistory.length >= 1,
      },
      {
        id: 'combo-5',
        title: 'Em Chamas (5x)',
        desc: 'Alcance um combo de 5 acertos seguidos',
        unlocked: progressStats.maxComboEver >= 5,
      },
      {
        id: 'combo-10',
        title: 'Imparável (10x)',
        desc: 'Alcance um combo de 10 acertos seguidos',
        unlocked: progressStats.maxComboEver >= 10,
      },
      {
        id: 'brazil-master',
        title: 'Mestre do Brasil',
        desc: 'Domine todas as 27 UFs brasileiras',
        unlocked: progressStats.brazilTotal.done === progressStats.brazilTotal.total,
      },
      {
        id: 'islands-master',
        title: 'Navegador das Ilhas',
        desc: 'Domine 20 ou mais ilhas e territórios',
        unlocked: progressStats.islandsTotal.done >= 20,
      },
      {
        id: 'world-100',
        title: 'Cidadão do Mundo',
        desc: 'Domine 100 bandeiras no total',
        unlocked: progressStats.totalMastered >= 100,
      },
      {
        id: 'vexilologo',
        title: 'Vexilólogo Supremo',
        desc: `Domine todas as ${TOTAL_FLAGS_COUNT} bandeiras`,
        unlocked: progressStats.totalMastered >= TOTAL_FLAGS_COUNT,
      },
    ],
    [matchHistory.length, progressStats]
  );

  return {
    highScore,
    masteredSet,
    matchHistory,
    progressStats,
    achievements,
    markMastered,
    recordMatch,
    resetAllProgress,
  };
}
