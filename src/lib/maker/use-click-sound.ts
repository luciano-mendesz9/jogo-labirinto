'use client';
import { useCallback, useRef } from 'react';
export function useClickSound() {
  const context = useRef<AudioContext | null>(null);
  return useCallback((pitch=520) => {
    try {
      const audio=context.current ?? new AudioContext(); context.current=audio;
      if (audio.state==='suspended') void audio.resume();
      const oscillator=audio.createOscillator(), gain=audio.createGain();
      oscillator.type='triangle'; oscillator.frequency.setValueAtTime(pitch,audio.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(pitch*0.7,audio.currentTime+0.085);
      gain.gain.setValueAtTime(0.08,audio.currentTime); gain.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+0.1);
      oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime+0.1);
    } catch { /* Audio might be blocked until a user gesture. */ }
  },[]);
}
