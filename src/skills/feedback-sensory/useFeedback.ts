import { useRef, useCallback } from 'react';

export function useSoundEffects(muted: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (freqs: number[], type: OscillatorType = 'sine', duration = 0.15, gainVal = 0.12) => {
      if (muted) return;
      try {
        if (!ctxRef.current) {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }

        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
          gain.gain.setValueAtTime(gainVal, ctx.currentTime + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.08);
          osc.stop(ctx.currentTime + idx * 0.08 + duration);
        });
      } catch {
        // Ignora restrições de autoplay
      }
    },
    [muted]
  );

  return {
    playCorrect: () => playTone([523.25, 659.25, 783.99], 'triangle', 0.18, 0.14),
    playWrong: () => playTone([220, 175], 'sawtooth', 0.25, 0.12),
    playClick: () => playTone([600], 'sine', 0.05, 0.06),
    playTick: () => playTone([880], 'sine', 0.04, 0.05),
    playVictory: () => playTone([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.28, 0.15),
  };
}

export function useHaptics(enabled: boolean) {
  const vibrate = useCallback(
    (pattern: number | number[]) => {
      if (!enabled) return;
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch {
        // Navegador sem suporte a vibração
      }
    },
    [enabled]
  );

  return {
    impactLight: () => vibrate(12),
    success: () => vibrate([20, 40, 35]),
    error: () => vibrate([70, 35, 70]),
    victory: () => vibrate([30, 50, 30, 50, 90]),
  };
}
