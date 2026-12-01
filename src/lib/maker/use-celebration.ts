'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Celebration } from '@/src/components/maker/CelebrationOverlay';

export function useCelebration() {
  const [active, setActive] = useState<Celebration | null>(null);
  const activeRef = useRef<Celebration | null>(null);
  const queueRef = useRef<Celebration[]>([]);
  const audioRef = useRef<AudioContext | null>(null);

  const unlockSound = useCallback(() => {
    try {
      const audio = audioRef.current ?? new AudioContext();
      audioRef.current = audio;
      if (audio.state === 'suspended') void audio.resume();
      return audio;
    } catch { return null; }
  }, []);

  const playSound = useCallback(() => {
    const audio = unlockSound();
    if (!audio || audio.state !== 'running') return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.14;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = index === notes.length - 1 ? 'sine' : 'triangle';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.13, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (index === notes.length - 1 ? 0.85 : 0.3));
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + (index === notes.length - 1 ? 0.9 : 0.34));
    });
  }, [unlockSound]);

  const enqueue = useCallback((celebration: Celebration) => {
    if (activeRef.current) queueRef.current.push(celebration);
    else { activeRef.current = celebration; setActive(celebration); }
  }, []);

  useEffect(() => {
    if (!active) return;
    playSound();
    const timer = window.setTimeout(() => {
      const next = queueRef.current.shift() ?? null;
      activeRef.current = next;
      setActive(next);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [active, playSound]);

  return { active, enqueue, unlockSound };
}
