import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Globe, Trophy, Clock, Flame, RotateCcw, Play, CheckCircle2, XCircle,
  Volume2, VolumeX, Sparkles, Award, ArrowRight, MapPin,
  BookOpen, Filter, Zap, Heart, Gauge, Compass, Flag, Map, Grid,
  BarChart3, Smartphone, Target
} from 'lucide-react';

import EarthGlobeLogo from './components/EarthGlobeLogo';
import {
  COUNTRIES_DB,
  TERRITORIES_DB,
  BRAZIL_STATES_DB,
  type FlagItem
} from './skills/knowledge-base/flagsDatabase';
import KnowledgeCard from './skills/knowledge-base/KnowledgeCard';
import FlagDisplay from './skills/flags-renderer/FlagDisplay';
import {
  TOTAL_FLAGS_COUNT,
  getItemKey,
  fisherYatesShuffle,
  generateOptions,
  getDifficultyLabel
} from './skills/quiz-engine/quizUtils';
import { useSoundEffects, useHaptics } from './skills/feedback-sensory/useFeedback';
import { useProgress } from './skills/progress-tracker/useProgress';
import AtlasView from './skills/atlas-encyclopedia/AtlasView';
import ProgressView from './skills/progress-tracker/ProgressView';

type ViewType = 'menu' | 'playing' | 'gameover' | 'atlas' | 'progress';
type GameMode = 'classic' | 'blitz' | 'sudden';
type ChallengeType = 'country' | 'pick-flag' | 'capital';

interface SavedGame {
  scope: string;
  mode: GameMode;
  challengeType: ChallengeType;
  questionIsos: string[];
  nextIndex: number;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  answeredCount: number;
  timeLeft: number;
  startedAt: number;
}
const SAVED_GAME_KEY = 'mdb_partida_salva_v1';
const ASSETS_CDN = 'https://cdn.jsdelivr.net/gh/CaiqueCalazans/mestre-bandeiras-assets@main/';
interface CollectionItem { id: string; nome: string; colecao: string; arquivo: string }
interface Collection { id: string; nome: string; total: number; itens: CollectionItem[] }
function loadSavedGame(): SavedGame | null {
  try {
    const raw = localStorage.getItem(SAVED_GAME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGame;
    if (!parsed.questionIsos?.length || parsed.nextIndex >= parsed.questionIsos.length) return null;
    return parsed;
  } catch { return null; }
}

export default function App() {
  const [view, setView] = useState<ViewType>('menu');
  const [scope, setScope] = useState<string>('world');
  const [selectedPacks, setSelectedPacks] = useState<Set<string>>(() => new Set(['world']));
  const [mode, setMode] = useState<GameMode>('classic');
  const [challengeType, setChallengeType] = useState<ChallengeType>('country');
  const [regionFilter, setRegionFilter] = useState<string>('Todos');
  const [difficultyFilter, setDifficultyFilter] = useState<number>(0);
  const [onlyUnmastered, setOnlyUnmastered] = useState<boolean>(false);

  const [muted, setMuted] = useState<boolean>(false);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('mdb_haptics_v1');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const {
    highScore,
    masteredSet,
    matchHistory,
    progressStats,
    achievements,
    markMastered,
    recordMatch,
    resetAllProgress,
  } = useProgress();

  // Estado da partida atual
  const [questions, setQuestions] = useState<FlagItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [options, setOptions] = useState<FlagItem[]>([]);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);
  const [lastEarnedRound, setLastEarnedRound] = useState<number>(0);
  const [autoAdvancePaused, setAutoAdvancePaused] = useState<boolean>(false);

  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [champion, setChampion] = useState<boolean>(false);
  const [elapsedSecs, setElapsedSecs] = useState<number>(0);
  const [savedGame, setSavedGame] = useState<SavedGame | null>(() => loadSavedGame());
  const [collections, setCollections] = useState<Collection[]>([]);
  const isCollectionScope = [...selectedPacks].some((pk) => pk.startsWith('col:'));
  const hasClassicPack = [...selectedPacks].some((pk) => !pk.startsWith('col:'));
  const activeCollection = undefined;

  useEffect(() => {
    fetch(`${ASSETS_CDN}colecoes.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => setCollections(data.colecoes ?? []))
      .catch(() => setCollections([]));
  }, []);
  const startedAtRef = useRef<number>(Date.now());

  const slotHistoryRef = useRef<number[]>([]);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSavedMatchRef = useRef<boolean>(false);
  const matchStatsRef = useRef({ score: 0, correctCount: 0, answeredCount: 0, bestStreak: 0 });

  // Estado do Atlas
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [atlasRegion, setAtlasRegion] = useState<string>('Todos');
  const [atlasDifficulty, setAtlasDifficulty] = useState<number>(0);

  const sounds = useSoundEffects(muted);
  const haptics = useHaptics(hapticsEnabled);

  const toggleHaptics = () => {
    const next = !hapticsEnabled;
    setHapticsEnabled(next);
    try {
      localStorage.setItem('mdb_haptics_v1', String(next));
    } catch {
      // Ignora erro de storage
    }
    if (next && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
  };

  const packItems = useCallback((pack: string): FlagItem[] => {
    if (pack.startsWith('col:')) {
      const col = collections.find((c) => c.id === pack.slice(4));
      if (!col) return [];
      return col.itens.map((it) => ({
        iso: it.id, name: it.nome, capital: '', continent: col.nome,
        population: '', area: '', difficulty: 2 as const,
        fact: `Item da coleção ${col.nome}.`,
        imageUrl: `${ASSETS_CDN}${it.arquivo}`, collectionLabel: col.nome,
      }));
    }
    if (pack === 'brazil') return BRAZIL_STATES_DB;
    if (pack === 'islands') return TERRITORIES_DB;
    return COUNTRIES_DB;
  }, [collections]);

  const activeDatabase = useMemo<FlagItem[]>(() => {
    const seen = new Set<string>();
    const union: FlagItem[] = [];
    for (const pack of selectedPacks) {
      for (const item of packItems(pack)) {
        if (!seen.has(item.iso)) { seen.add(item.iso); union.push(item); }
      }
    }
    return union;
  }, [selectedPacks, packItems]);

  const availableRegions = useMemo<string[]>(() => ['Todas'], []);

  const applyPacks = (next: Set<string>) => {
    if (next.size === 0) return;
    setSelectedPacks(next);
    setScope([...next].join('+'));
    setRegionFilter('Todas');
    if ([...next].some((pk) => pk.startsWith('col:')) && challengeType === 'capital') {
      setChallengeType('country');
    }
  };
  const togglePack = (pack: string) => {
    sounds.playClick();
    haptics.impactLight();
    const next = new Set(selectedPacks);
    if (next.has(pack)) {
      if (next.size === 1) return;
      next.delete(pack);
    } else {
      next.add(pack);
    }
    applyPacks(next);
  };
  const handleSwitchScope = (newScope: string) => {
    // compat: Atlas e retomada usam um pacote por vez
    applyPacks(new Set([newScope === 'all-world' ? 'world' : newScope]));
    if (newScope === 'all-world') applyPacks(new Set(['world', 'islands']));
  };

  const filteredPool = useMemo(() => {
    return activeDatabase.filter((item) => {
      const isAllRegions = regionFilter === 'Todos' || regionFilter === 'Todas';
      const matchReg = isAllRegions || item.continent === regionFilter;
      const matchDiff = difficultyFilter === 0 || item.difficulty === difficultyFilter;
      return matchReg && matchDiff;
    });
  }, [activeDatabase, regionFilter, difficultyFilter]);

  const unmasteredInPool = useMemo(() => {
    return filteredPool.filter((item) => !masteredSet.has(getItemKey(item)));
  }, [filteredPool, masteredSet]);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const startGame = (selectedMode: GameMode) => {
    sounds.playClick();
    haptics.impactLight();
    clearAdvanceTimer();

    const basePool = filteredPool.length >= 4 ? filteredPool : activeDatabase;
    const pool = onlyUnmastered && unmasteredInPool.length >= 4 ? unmasteredInPool : basePool;

    const shuffledDeck = fisherYatesShuffle(pool);
    const gameQuestions = shuffledDeck; // baralho completo do escopo, sem limite de rodadas

    slotHistoryRef.current = [];
    hasSavedMatchRef.current = false;
    matchStatsRef.current = { score: 0, correctCount: 0, answeredCount: 0, bestStreak: 0 };

    setMode(selectedMode);
    setQuestions(gameQuestions);
    setCurrentIndex(0);
    setOptions(generateOptions(gameQuestions[0], basePool, activeDatabase, slotHistoryRef));
    setSelectedIso(null);
    setLastAnswerCorrect(null);
    setLastEarnedRound(0);
    setAutoAdvancePaused(false);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setTimeLeft(60);
    setChampion(false);
    setElapsedSecs(0);
    startedAtRef.current = Date.now();
    setView('playing');
  };

  const finishGame = useCallback(
    (finalScore: number, zerou: boolean = false) => {
      clearAdvanceTimer();
      setChampion(zerou);
      setElapsedSecs(Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)));
      try { localStorage.removeItem(SAVED_GAME_KEY); } catch { /* ignora */ }
      setSavedGame(null);
      sounds.playVictory();
      haptics.victory();

      if (!hasSavedMatchRef.current) {
        hasSavedMatchRef.current = true;
        const snapshot = matchStatsRef.current;
        recordMatch({
          id: Date.now(),
          date: new Date().toISOString(),
          scope,
          mode,
          challengeType,
          score: finalScore,
          correctCount: snapshot.correctCount,
          answeredCount: snapshot.answeredCount,
          bestStreak: snapshot.bestStreak,
        });
      }
      setView('gameover');
    },
    [sounds, haptics, recordMatch, scope, mode, challengeType]
  );

  const advanceToNextQuestion = useCallback(() => {
    clearAdvanceTimer();
    const currentItem = questions[currentIndex];
    if (!currentItem) return;

    if (lastAnswerCorrect === false && mode === 'sudden') {
      finishGame(score);
      return;
    }

    const nextIdx = currentIndex + 1;
    const pool = filteredPool.length >= 4 ? filteredPool : activeDatabase;

    if (nextIdx >= questions.length) {
      finishGame(score, true);
    } else {
      setCurrentIndex(nextIdx);
      setOptions(generateOptions(questions[nextIdx], pool, activeDatabase, slotHistoryRef));
      setSelectedIso(null);
      setLastAnswerCorrect(null);
      setAutoAdvancePaused(false);
    }
  }, [questions, currentIndex, lastAnswerCorrect, mode, score, filteredPool, activeDatabase, finishGame]);

  useEffect(() => {
    if (view !== 'playing' || mode !== 'blitz') return;
    if (timeLeft <= 0) {
      finishGame(score);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 6 && prev > 1) sounds.playTick();
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [view, mode, timeLeft, score, finishGame, sounds]);

  useEffect(() => {
    if (view !== 'playing' || !selectedIso || autoAdvancePaused) {
      clearAdvanceTimer();
      return;
    }
    const delay = mode === 'blitz' ? 1100 : 3200;
    advanceTimerRef.current = setTimeout(() => {
      advanceToNextQuestion();
    }, delay);
    return () => clearAdvanceTimer();
  }, [view, selectedIso, autoAdvancePaused, mode, advanceToNextQuestion]);

  // Salva a partida para continuar depois (baralhos longos)
  useEffect(() => {
    if (view !== 'playing' || questions.length === 0) return;
    const nextIndex = selectedIso ? currentIndex + 1 : currentIndex;
    if (nextIndex >= questions.length) return;
    const snapshot: SavedGame = {
      scope, mode, challengeType,
      questionIsos: questions.map((q) => q.iso),
      nextIndex, score, streak, bestStreak, correctCount, answeredCount,
      timeLeft, startedAt: startedAtRef.current,
    };
    try { localStorage.setItem(SAVED_GAME_KEY, JSON.stringify(snapshot)); } catch { /* ignora */ }
    setSavedGame(snapshot);
  }, [view, questions, currentIndex, selectedIso, score, streak, bestStreak, correctCount, answeredCount, timeLeft, scope, mode, challengeType]);

  const resumeSavedGame = () => {
    const saved = loadSavedGame();
    if (!saved) { setSavedGame(null); return; }
    const db = saved.scope.split('+').flatMap((pk) => packItems(pk === 'all-world' ? 'world' : pk));
    const byIso: Record<string, FlagItem> = {};
    db.forEach((item) => { byIso[item.iso] = item; });
    const restored = saved.questionIsos.map((iso) => byIso[iso]).filter(Boolean) as FlagItem[];
    if (restored.length !== saved.questionIsos.length || !restored[saved.nextIndex]) {
      try { localStorage.removeItem(SAVED_GAME_KEY); } catch { /* ignora */ }
      setSavedGame(null);
      return;
    }
    sounds.playClick();
    haptics.impactLight();
    clearAdvanceTimer();
    slotHistoryRef.current = [];
    hasSavedMatchRef.current = false;
    matchStatsRef.current = { score: saved.score, correctCount: saved.correctCount, answeredCount: saved.answeredCount, bestStreak: saved.bestStreak };
    setScope(saved.scope);
    setSelectedPacks(new Set(saved.scope.split('+')));
    setMode(saved.mode);
    setChallengeType(saved.challengeType);
    setQuestions(restored);
    setCurrentIndex(saved.nextIndex);
    setOptions(generateOptions(restored[saved.nextIndex], db, db, slotHistoryRef));
    setSelectedIso(null);
    setLastAnswerCorrect(null);
    setLastEarnedRound(0);
    setAutoAdvancePaused(false);
    setScore(saved.score);
    setStreak(saved.streak);
    setBestStreak(saved.bestStreak);
    setCorrectCount(saved.correctCount);
    setAnsweredCount(saved.answeredCount);
    setTimeLeft(saved.timeLeft);
    setChampion(false);
    startedAtRef.current = saved.startedAt;
    setView('playing');
  };

  const discardSavedGame = () => {
    try { localStorage.removeItem(SAVED_GAME_KEY); } catch { /* ignora */ }
    setSavedGame(null);
  };

  const handleAnswer = (chosenItem: FlagItem) => {
    if (selectedIso) return;
    const currentItem = questions[currentIndex];
    const isCorrect = chosenItem.iso === currentItem.iso;

    setSelectedIso(chosenItem.iso);
    setLastAnswerCorrect(isCorrect);

    const nextAnswered = answeredCount + 1;
    setAnsweredCount(nextAnswered);

    const challengeMultiplier =
      challengeType === 'capital' ? 1.5 : challengeType === 'pick-flag' ? 1.2 : 1;

    if (isCorrect) {
      sounds.playCorrect();
      haptics.success();

      const newStreak = streak + 1;
      const streakBonus = Math.min(newStreak * 25, 150);
      const earnedThisRound = Math.round((100 + streakBonus) * challengeMultiplier);
      const nextScore = score + earnedThisRound;
      const nextCorrect = correctCount + 1;
      const nextBestStreak = Math.max(bestStreak, newStreak);

      matchStatsRef.current = {
        score: nextScore,
        correctCount: nextCorrect,
        answeredCount: nextAnswered,
        bestStreak: nextBestStreak,
      };

      setLastEarnedRound(earnedThisRound);
      setScore(nextScore);
      setStreak(newStreak);
      setBestStreak(nextBestStreak);
      setCorrectCount(nextCorrect);
      markMastered(currentItem);

      if (mode === 'blitz' && newStreak % 3 === 0) {
        setTimeLeft((prev) => Math.min(prev + 4, 60));
      }
    } else {
      sounds.playWrong();
      haptics.error();
      matchStatsRef.current = { ...matchStatsRef.current, answeredCount: nextAnswered };
      setLastEarnedRound(0);
      setStreak(0);
    }
  };

  const atlasItems = useMemo(() => {
    return activeDatabase.filter((item) => {
      const isAllRegions = atlasRegion === 'Todos' || atlasRegion === 'Todas';
      const matchesRegion = isAllRegions || item.continent === atlasRegion;
      const matchesDifficulty = atlasDifficulty === 0 || item.difficulty === atlasDifficulty;
      const q = searchTerm.toLowerCase();
      const matchesQuery =
        item.name.toLowerCase().includes(q) ||
        item.capital.toLowerCase().includes(q) ||
        (item.sovereignty && item.sovereignty.toLowerCase().includes(q)) ||
        item.iso.toLowerCase() === q;
      return matchesRegion && matchesDifficulty && matchesQuery;
    });
  }, [activeDatabase, atlasRegion, atlasDifficulty, searchTerm]);

  const currentQuestion = questions[currentIndex];
  const showBottomNav = view !== 'playing';

  const navigateTab = (targetView: ViewType) => {
    clearAdvanceTimer();
    sounds.playClick();
    haptics.impactLight();
    setView(targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getChallengeLabel = () => {
    if (challengeType === 'pick-flag') return 'Escolher Bandeira (1.2x)';
    if (challengeType === 'capital') return 'Modo Capitais (1.5x)';
    if (selectedPacks.size > 1) return `${selectedPacks.size} pacotes`;
    if (isCollectionScope) return collections.find((c) => `col:${c.id}` === [...selectedPacks][0])?.nome ?? 'Coleção';
    if (scope === 'brazil') return 'Estados do Brasil';
    if (scope === 'islands') return 'Ilhas e Territórios';
    return 'Países do Mundo';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      {/* HEADER COMPACTO (3 ZONAS) */}
      <header className="border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md sticky top-0 z-20 safe-top">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4 sm:gap-8">
          <button
            onClick={() => navigateTab('menu')}
            className="flex items-center gap-2.5 group text-left whitespace-nowrap shrink-0"
          >
            <EarthGlobeLogo className="w-8 h-8 group-hover:rotate-12 transition-transform duration-300" />
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-white">
              Mestre das Bandeiras e Brasões
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            <button
              onClick={() => navigateTab('menu')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                view === 'menu' || view === 'gameover' ? 'text-sky-400 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Jogar
            </button>
            <button
              onClick={() => navigateTab('atlas')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                view === 'atlas' ? 'text-emerald-400 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Atlas
            </button>
            <button
              onClick={() => navigateTab('progress')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                view === 'progress' ? 'text-amber-400 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Progresso
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigateTab('progress')}
              className="min-h-[40px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-amber-400 hover:bg-slate-800/70 text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors"
              title="Ver Recordes e Progresso"
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span>{highScore.toLocaleString('pt-BR')}</span>
            </button>

            <button
              onClick={toggleHaptics}
              className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg transition-colors ${
                hapticsEnabled
                  ? 'text-emerald-400 hover:bg-slate-800/70'
                  : 'text-slate-500 hover:bg-slate-800/70'
              }`}
              title={hapticsEnabled ? 'Vibração ativada' : 'Vibração desativada'}
              aria-label={hapticsEnabled ? 'Desativar vibração' : 'Ativar vibração'}
            >
              <Smartphone className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMuted(!muted)}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-slate-800/70 text-slate-300 transition-colors"
              title={muted ? 'Ativar som' : 'Silenciar'}
              aria-label={muted ? 'Ativar som' : 'Silenciar'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className={`flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8 flex flex-col ${showBottomNav ? 'pb-24 md:pb-10' : 'pb-8 justify-center'}`}>
        {view === 'menu' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <p className="text-xs sm:text-sm font-medium text-sky-400 tabular-nums">
                {progressStats.totalMastered} de {TOTAL_FLAGS_COUNT} bandeiras dominadas ({progressStats.totalPct}%) · Flagpedia, IBGE & Wikipédia
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
                Escolha seu Desafio
              </h1>
              <p className="text-slate-400 text-sm">
                195 países, 45 ilhas, 27 estados do Brasil e 606 brasões e bandeiras em 27 coleções.
              </p>
            </div>

            {/* PACOTES DO JOGO (seleção múltipla, estilo gerações Pokémon) */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Grid className="w-3.5 h-3.5 text-amber-400" />
                  <span>Pacotes do jogo — marque os que entram no baralho</span>
                </div>
                <span className="text-xs font-bold text-amber-300 tabular-nums">
                  {activeDatabase.length} itens no baralho
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Tudo', packs: ['world', 'islands', 'brazil', ...collections.map((c) => `col:${c.id}`)] },
                  { label: 'Só bandeiras', packs: ['world', 'islands', 'brazil'] },
                  { label: 'Só brasões', packs: collections.map((c) => `col:${c.id}`) },
                  { label: 'Brasil', packs: ['brazil', 'col:brasileirao_serie_a', 'col:brasileirao_serie_b'] },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => { sounds.playClick(); applyPacks(new Set(preset.packs)); }}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800/80 text-slate-300 hover:bg-slate-800 transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400 mb-1.5">Bandeiras</div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'world', label: 'Países do Mundo · 195' },
                    { id: 'islands', label: 'Ilhas e Territórios · 45' },
                    { id: 'brazil', label: 'Estados do Brasil · 27' },
                  ].map((pk) => {
                    const active = selectedPacks.has(pk.id);
                    return (
                      <button
                        key={pk.id}
                        onClick={() => togglePack(pk.id)}
                        aria-pressed={active}
                        className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-all active:scale-[0.98] tabular-nums ${
                          active
                            ? 'bg-sky-500/20 border-sky-500 text-white'
                            : 'bg-slate-800/50 border-slate-700/70 text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        {active ? '✓ ' : ''}{pk.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              {collections.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1.5">Brasões e coleções</div>
                  <div className="flex flex-wrap gap-1.5">
                    {collections.map((c) => {
                      const id = `col:${c.id}`;
                      const active = selectedPacks.has(id);
                      return (
                        <button
                          key={id}
                          onClick={() => togglePack(id)}
                          aria-pressed={active}
                          className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-all active:scale-[0.98] tabular-nums ${
                            active
                              ? 'bg-amber-500/20 border-amber-500 text-white'
                              : 'bg-slate-800/50 border-slate-700/70 text-slate-400 hover:bg-slate-800'
                          }`}
                        >
                          {active ? '✓ ' : ''}{c.nome} · {c.total}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* PAINEL DE CONFIGURAÇÃO DO DESAFIO */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2.5">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>O que você quer descobrir?</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {[
                    {
                      id: 'country' as ChallengeType,
                      icon: Flag,
                      color: 'text-sky-400',
                      activeCls: 'bg-sky-600/20 border-sky-500 text-white',
                      mult: '1.0x',
                      title: isCollectionScope && hasClassicPack ? 'Nome do Item' : isCollectionScope ? 'Nome do Item' : selectedPacks.has('brazil') && selectedPacks.size === 1 ? 'Nome do Estado' : 'Nome do País / Ilha',
                      desc: isCollectionScope ? 'Veja a imagem e escolha o nome' : 'Veja a bandeira e escolha o nome'
                    },
                    {
                      id: 'pick-flag' as ChallengeType,
                      icon: Grid,
                      color: 'text-emerald-400',
                      activeCls: 'bg-emerald-600/20 border-emerald-500 text-white',
                      mult: '1.2x',
                      title: isCollectionScope && !hasClassicPack ? 'Escolher o Brasão' : 'Escolher a Imagem',
                      desc: 'Leia o nome e toque na imagem certa'
                    },
                    {
                      id: 'capital' as ChallengeType,
                      icon: MapPin,
                      color: 'text-purple-400',
                      activeCls: 'bg-purple-600/20 border-purple-500 text-white',
                      mult: '1.5x',
                      title: scope === 'brazil' ? 'Capital da UF' : 'Capital',
                      desc: 'Adivinhe a capital pela bandeira'
                    },
                  ].filter((opt) => !(isCollectionScope && opt.id === 'capital')).map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          sounds.playClick();
                          haptics.impactLight();
                          setChallengeType(opt.id);
                        }}
                        className={`min-h-[60px] p-3.5 rounded-xl border text-left transition-all active:scale-[0.98] flex items-center justify-between gap-3 ${
                          challengeType === opt.id
                            ? opt.activeCls
                            : 'bg-slate-800/50 border-slate-700/70 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon className={`w-5 h-5 ${opt.color} shrink-0`} />
                          <div className="min-w-0">
                            <div className="font-bold text-sm truncate">{opt.title}</div>
                            <div className="text-xs text-slate-400 truncate">{opt.desc}</div>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-semibold text-slate-300 shrink-0 tabular-nums">
                          {opt.mult}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-800/80">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
                    <Filter className="w-3.5 h-3.5 text-sky-400" />
                    <span className="tabular-nums">Região ({filteredPool.length} bandeiras)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {availableRegions.map((reg) => (
                      <button
                        key={reg}
                        onClick={() => {
                          sounds.playClick();
                          haptics.impactLight();
                          setRegionFilter(reg);
                        }}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          regionFilter === reg
                            ? scope === 'brazil'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-sky-600 text-white'
                            : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {reg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
                      <Gauge className="w-3.5 h-3.5 text-amber-400" />
                      <span>Dificuldade e Treino</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { val: 0, label: 'Todas' },
                        { val: 1, label: 'Fácil' },
                        { val: 2, label: 'Médio' },
                        { val: 3, label: 'Difícil' },
                      ].map((lvl) => (
                        <button
                          key={lvl.val}
                          onClick={() => {
                            sounds.playClick();
                            haptics.impactLight();
                            setDifficultyFilter(lvl.val);
                          }}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            difficultyFilter === lvl.val
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      sounds.playClick();
                      haptics.impactLight();
                      setOnlyUnmastered((v) => !v);
                    }}
                    disabled={unmasteredInPool.length < 4}
                    className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors ${
                      unmasteredInPool.length < 4
                        ? 'bg-slate-900/40 border-slate-800 text-slate-500 cursor-not-allowed'
                        : onlyUnmastered
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                          : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 tabular-nums">
                      <Target className="w-4 h-4 shrink-0" />
                      Treinar apenas pendentes ({unmasteredInPool.length})
                    </span>
                    <span className="font-mono text-xs">
                      {onlyUnmastered && unmasteredInPool.length >= 4 ? 'Ativo' : 'Desligado'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {savedGame && (
              <div className="bg-amber-500/10 border border-amber-500/40 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-3">
                <div className="flex-1 text-center sm:text-left">
                  <div className="font-bold text-amber-300">Partida em andamento</div>
                  <div className="text-xs text-slate-300 tabular-nums">
                    {savedGame.answeredCount} de {savedGame.questionIsos.length} respondidas · {savedGame.score.toLocaleString('pt-BR')} pts
                  </div>
                </div>
                <button onClick={resumeSavedGame} className="min-h-[48px] px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-bold flex items-center gap-2 transition-all">
                  <Play className="w-4 h-4 fill-current" /> Continuar partida
                </button>
                <button onClick={discardSavedGame} className="min-h-[48px] px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors">
                  Descartar
                </button>
              </div>
            )}

            {/* MODOS DE JOGO */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {[
                { id: 'classic' as GameMode, title: 'Modo Clássico', desc: 'Baralho completo do escopo, até zerar.', icon: Play, iconCls: 'bg-sky-500/15 text-sky-400', hover: 'hover:border-sky-500/60', arrow: 'text-sky-400' },
                { id: 'blitz' as GameMode, title: 'Contra o Relógio', desc: '60s na adrenalina (+4s a cada 3x). Zere antes do tempo!', icon: Zap, iconCls: 'bg-amber-500/15 text-amber-400', hover: 'hover:border-amber-500/60', arrow: 'text-amber-400' },
                { id: 'sudden' as GameMode, title: 'Morte Súbita', desc: 'Um erro encerra. Sobreviva ao baralho inteiro!', icon: Heart, iconCls: 'bg-rose-500/15 text-rose-400', hover: 'hover:border-rose-500/60', arrow: 'text-rose-400' },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => startGame(m.id)}
                    className={`min-h-[84px] p-5 rounded-2xl bg-slate-900/80 border border-slate-800 ${m.hover} text-left transition-all active:scale-[0.98] shadow-lg flex md:flex-col items-center md:items-start justify-between gap-4`}
                  >
                    <div className="flex items-center md:block gap-3.5">
                      <div className={`w-11 h-11 rounded-xl ${m.iconCls} flex items-center justify-center md:mb-3 shrink-0`}>
                        <Icon className="w-5 h-5 fill-current" />
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-white">{m.title}</h2>
                        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{m.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className={`w-5 h-5 ${m.arrow} shrink-0 md:mt-1`} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {view === 'playing' && currentQuestion && (
          <div className="space-y-4 sm:space-y-5 max-w-2xl mx-auto w-full">
            <div className="flex items-center justify-between bg-slate-900/85 border border-slate-800 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-3 sm:gap-4">
                {mode === 'blitz' ? (
                  <div className={`flex items-center gap-1.5 font-mono font-bold text-lg tabular-nums ${timeLeft <= 10 ? 'text-rose-400' : 'text-amber-400'}`}>
                    <Clock className="w-5 h-5" />
                    <span>{timeLeft}s</span>
                  </div>
                ) : (
                  <div className="text-sm font-semibold text-slate-300 tabular-nums">
                    Rodada <span className="text-white font-bold">{currentIndex + 1}</span>
                    <span className="text-slate-500"> / {questions.length}</span>
                  </div>
                )}

                <div className="h-4 w-px bg-slate-800" />

                <div className="flex items-center gap-1.5 text-sm font-semibold text-orange-400 tabular-nums">
                  <Flame className={`w-4 h-4 ${streak > 0 ? 'fill-current' : ''}`} />
                  <span>{streak}x</span>
                </div>

                {selectedIso && lastAnswerCorrect && lastEarnedRound > 0 && (
                  <span className="text-xs font-mono font-bold text-emerald-400 animate-fadeIn tabular-nums">
                    +{lastEarnedRound} pts
                  </span>
                )}
              </div>

              <div className="text-right tabular-nums">
                <span className="text-xs text-slate-400 block">Pontos</span>
                <span className="font-mono font-bold text-lg text-sky-400">
                  {score.toLocaleString('pt-BR')}
                </span>
              </div>
            </div>

            <div className="h-2 rounded-full bg-slate-800 overflow-hidden" aria-label={`Progresso ${answeredCount} de ${questions.length}`}>
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${questions.length ? Math.round((answeredCount / questions.length) * 100) : 0}%` }}
              />
            </div>

            {challengeType === 'pick-flag' ? (
              <>
                <div className="bg-slate-900/75 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-4">
                  <div className="text-center space-y-1">
                    <span className="text-xs font-semibold text-emerald-400 block">
                      {isCollectionScope ? 'Selecione o brasão correspondente a:' : 'Selecione a bandeira correspondente a:'}
                    </span>
                    <div className="flex items-baseline justify-center gap-2.5 flex-wrap">
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                        {currentQuestion.name}
                      </h2>
                      <span className={`text-xs font-semibold ${getDifficultyLabel(currentQuestion.difficulty).color}`}>
                        · {getDifficultyLabel(currentQuestion.difficulty).text}
                      </span>
                    </div>
                  </div>

                  <KnowledgeCard item={currentQuestion} scope={scope} compactMode={true} />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {options.map((opt) => {
                    const isSelected = selectedIso === opt.iso;
                    const isCorrect = opt.iso === currentQuestion.iso;
                    const revealed = selectedIso !== null;

                    let cardStyle =
                      'bg-slate-900/90 border-slate-800 hover:border-emerald-500/60 hover:bg-slate-800/90 active:scale-[0.98]';
                    if (revealed) {
                      if (isCorrect) cardStyle = 'bg-emerald-500/15 border-emerald-500 shadow-lg shadow-emerald-500/15';
                      else if (isSelected) cardStyle = 'bg-rose-500/15 border-rose-500';
                      else cardStyle = 'bg-slate-900/40 border-slate-800/50 opacity-50';
                    }

                    return (
                      <button
                        key={opt.iso}
                        disabled={revealed}
                        onClick={() => handleAnswer(opt)}
                        className={`relative p-3 sm:p-4 rounded-2xl border transition-all flex flex-col items-center justify-center ${cardStyle}`}
                      >
                        <div className="w-full h-24 sm:h-32 flex items-center justify-center">
                          <FlagDisplay item={opt} />
                        </div>

                        {revealed && (
                          <div className="mt-2.5 w-full flex items-center justify-between gap-1.5 pt-2 border-t border-slate-700/60 text-left">
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-slate-100 block truncate">{opt.name}</span>
                              <span className="text-xs text-slate-400 block truncate">{opt.capital}</span>
                            </div>
                            {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                            {isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="bg-slate-900/75 border border-slate-800 rounded-3xl p-5 sm:p-8 flex flex-col items-center justify-center min-h-[230px] sm:min-h-[270px]">
                  <span className="text-xs sm:text-sm font-semibold text-slate-300 text-center mb-4">
                    {challengeType === 'capital'
                      ? 'Qual é a capital do local desta bandeira?'
                      : isCollectionScope
                        ? 'A quem pertence esta imagem?'
                        : scope === 'brazil'
                        ? 'A qual estado brasileiro pertence esta bandeira?'
                        : scope === 'islands'
                          ? 'A qual ilha ou território pertence esta bandeira?'
                          : 'A qual país ou território pertence esta bandeira?'}
                  </span>

                  <div className="w-60 h-40 sm:w-72 sm:h-48 flex items-center justify-center">
                    <FlagDisplay item={currentQuestion} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
                    <span>
                      {isCollectionScope ? 'Coleção' : scope === 'brazil' ? 'Região' : 'Continente'}:{' '}
                      <strong className="text-slate-200">{currentQuestion.continent}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${getDifficultyLabel(currentQuestion.difficulty).color}`}>
                      {getDifficultyLabel(currentQuestion.difficulty).text}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {options.map((opt) => {
                    const isSelected = selectedIso === opt.iso;
                    const isCorrect = opt.iso === currentQuestion.iso;
                    const revealed = selectedIso !== null;

                    let btnStyle =
                      'bg-slate-900/90 border-slate-800 hover:border-sky-500/50 hover:bg-slate-800/90 active:scale-[0.98] text-slate-100';
                    if (revealed) {
                      if (isCorrect) btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-500/10';
                      else if (isSelected) btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-200';
                      else btnStyle = 'bg-slate-900/40 border-slate-800/50 text-slate-500 opacity-60';
                    }

                    return (
                      <button
                        key={opt.iso}
                        disabled={revealed}
                        onClick={() => handleAnswer(opt)}
                        className={`min-h-[60px] p-4 rounded-2xl border text-left font-semibold transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                      >
                        <div className="min-w-0">
                          <div className="text-base leading-snug">
                            {challengeType === 'capital' ? opt.capital : opt.name}
                          </div>
                          {revealed && (
                            <div className="text-xs font-normal opacity-85 mt-0.5 truncate">
                              {challengeType === 'capital'
                                ? `${opt.name} · ${opt.continent}`
                                : `Capital: ${opt.capital} · Pop.: ${opt.population}`}
                            </div>
                          )}
                        </div>
                        {revealed && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                        {revealed && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {selectedIso && (
              <KnowledgeCard
                item={currentQuestion}
                scope={scope}
                showNextButton={mode !== 'blitz'}
                autoAdvancePaused={autoAdvancePaused}
                onTogglePause={() => setAutoAdvancePaused((prev) => !prev)}
                onNext={advanceToNextQuestion}
              />
            )}
          </div>
        )}

        {view === 'gameover' && (
          <div className="max-w-md mx-auto w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 mx-auto flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Award className="w-9 h-9 text-slate-950" />
            </div>

            {champion && (
              <div className="relative -mt-2 mb-1" aria-hidden="true">
                <div className="flex justify-center gap-1.5 text-xl">
                  {['🎉','🏆','🎊','⭐','🎉','🏆','🎊'].map((e, i) => (
                    <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 0.12}s` }}>{e}</span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="text-2xl font-extrabold text-white">{champion ? 'VOCÊ ZEROU! 🏆' : 'Desafio Concluído!'}</h2>
              {champion && (
                <p className="text-amber-300 text-sm font-semibold mt-1">
                  Parabéns, Mestre das Bandeiras e Brasões! Você completou todos os {questions.length} itens
                  {answeredCount > 0 ? ` com ${Math.round((correctCount / answeredCount) * 100)}% de precisão` : ''}
                  {elapsedSecs > 0 ? ` em ${Math.floor(elapsedSecs / 60)}min ${String(elapsedSecs % 60).padStart(2, '0')}s` : ''}!
                </p>
              )}
              <p className="text-slate-400 text-sm mt-1">
                {getChallengeLabel()} · {mode === 'blitz' ? 'Blitz 60s' : mode === 'sudden' ? 'Morte Súbita' : 'Clássico'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 py-4 border-y border-slate-800/80 tabular-nums">
              <div>
                <div className="text-xs text-slate-400">Pontuação</div>
                <div className="text-xl font-extrabold text-sky-400 mt-0.5 font-mono">
                  {score.toLocaleString('pt-BR')}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Acertos</div>
                <div className="text-xl font-extrabold text-emerald-400 mt-0.5 font-mono">
                  {correctCount}/{answeredCount}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Combo</div>
                <div className="text-xl font-extrabold text-orange-400 mt-0.5 font-mono">
                  {bestStreak}x
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                onClick={() => startGame(mode)}
                className="flex-1 min-h-[52px] py-3.5 px-5 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-[0.98] text-white font-semibold flex items-center justify-center gap-2 transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Jogar Novamente
              </button>
              <button
                onClick={() => navigateTab('progress')}
                className="min-h-[52px] py-3.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
              >
                Ver Progresso
              </button>
            </div>
          </div>
        )}

        {view === 'atlas' && (
          <AtlasView
            scope={scope}
            onSwitchScope={handleSwitchScope}
            activeDatabase={activeDatabase}
            atlasItems={atlasItems}
            availableRegions={availableRegions}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            atlasRegion={atlasRegion}
            setAtlasRegion={setAtlasRegion}
            atlasDifficulty={atlasDifficulty}
            setAtlasDifficulty={setAtlasDifficulty}
            masteredSet={masteredSet}
          />
        )}

        {view === 'progress' && (
          <ProgressView
            highScore={highScore}
            progressStats={progressStats}
            achievements={achievements}
            matchHistory={matchHistory}
            onResetAll={resetAllProgress}
            onErrorFeedback={() => haptics.error()}
          />
        )}
      </main>

      {/* BOTTOM TAB BAR FIXA APENAS NO MOBILE */}
      {showBottomNav && (
        <nav
          aria-label="Navegação principal"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-900/90 backdrop-blur-lg border-t border-slate-800/90 safe-bottom"
        >
          <div className="max-w-lg mx-auto grid grid-cols-3 h-14">
            <button
              onClick={() => navigateTab('menu')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                view === 'menu' || view === 'gameover' ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Play className={`w-5 h-5 ${view === 'menu' || view === 'gameover' ? 'fill-current' : ''}`} />
              <span>Jogar</span>
            </button>

            <button
              onClick={() => navigateTab('atlas')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                view === 'atlas' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span>Atlas</span>
            </button>

            <button
              onClick={() => navigateTab('progress')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                view === 'progress' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span>Progresso</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
