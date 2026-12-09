import type { MutableRefObject } from 'react';
import {
  COUNTRIES_DB,
  TERRITORIES_DB,
  BRAZIL_STATES_DB,
  type FlagItem
} from '../knowledge-base/flagsDatabase';

export const TOTAL_FLAGS_COUNT =
  COUNTRIES_DB.length + TERRITORIES_DB.length + BRAZIL_STATES_DB.length;

export const getItemKey = (item: Pick<FlagItem, 'iso' | 'isBrazilState'> | null | undefined): string =>
  item?.isBrazilState ? `br-${item.iso.toLowerCase()}` : String(item?.iso || '').toLowerCase();

export function fisherYatesShuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickBalancedCorrectSlot(slotHistory: number[]): number {
  const counts = [0, 0, 0, 0];
  slotHistory.forEach((s) => {
    if (s >= 0 && s < 4) counts[s]++;
  });

  const len = slotHistory.length;
  const lastSlot = len >= 1 ? slotHistory[len - 1] : -1;
  const secondLastSlot = len >= 2 ? slotHistory[len - 2] : -1;
  const forbiddenSlot = lastSlot !== -1 && lastSlot === secondLastSlot ? lastSlot : -1;

  let candidates = [0, 1, 2, 3].filter((idx) => idx !== forbiddenSlot);
  if (candidates.length === 0) candidates = [0, 1, 2, 3];

  const minCount = Math.min(...candidates.map((idx) => counts[idx]));
  const weightedPool: number[] = [];
  candidates.forEach((idx) => {
    const diff = counts[idx] - minCount;
    const weight = diff === 0 ? 5 : diff === 1 ? 2 : 1;
    for (let w = 0; w < weight; w++) {
      weightedPool.push(idx);
    }
  });

  return weightedPool[Math.floor(Math.random() * weightedPool.length)];
}

export function generateOptions(
  correctItem: FlagItem,
  pool: FlagItem[],
  fullDb: FlagItem[],
  slotHistoryRef: MutableRefObject<number[]>
): FlagItem[] {
  const sameContext = pool.filter(
    (c) => c.iso !== correctItem.iso && c.continent === correctItem.continent
  );
  const sameRegionAll = fullDb.filter(
    (c) =>
      c.iso !== correctItem.iso &&
      c.continent === correctItem.continent &&
      !sameContext.some((s) => s.iso === c.iso)
  );
  const others = fullDb.filter(
    (c) =>
      c.iso !== correctItem.iso &&
      !sameContext.some((s) => s.iso === c.iso) &&
      !sameRegionAll.some((s) => s.iso === c.iso)
  );

  const distractors = [
    ...fisherYatesShuffle(sameContext),
    ...fisherYatesShuffle(sameRegionAll),
    ...fisherYatesShuffle(others),
  ].slice(0, 3);

  const shuffledDistractors = fisherYatesShuffle(distractors);
  const targetSlot = pickBalancedCorrectSlot(slotHistoryRef.current);
  slotHistoryRef.current = [...slotHistoryRef.current, targetSlot];

  const finalOptions = [...shuffledDistractors];
  finalOptions.splice(targetSlot, 0, correctItem);

  return finalOptions;
}

export function getDifficultyLabel(level: 1 | 2 | 3) {
  if (level === 1) return { text: 'Fácil', color: 'text-emerald-400' };
  if (level === 2) return { text: 'Médio', color: 'text-amber-400' };
  return { text: 'Difícil', color: 'text-rose-400' };
}
