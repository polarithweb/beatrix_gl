import React, { useEffect, useState } from 'react';

const INTRO_STORAGE_KEY = 'beatrix_hello_gamerz_intro_v1';
const INTRO_DURATION_MS = 1150;

interface LightTail {
  id: string;
  top: string;
  width: string;
  height: string;
  delay: string;
  duration: string;
  variant: 'crimson' | 'white' | 'ember';
}

const LIGHT_TAILS: LightTail[] = [
  { id: 'tail-1', top: '12%', width: '48vw', height: '2px', delay: '0ms', duration: '920ms', variant: 'crimson' },
  { id: 'tail-2', top: '23%', width: '64vw', height: '3px', delay: '35ms', duration: '860ms', variant: 'white' },
  { id: 'tail-3', top: '34%', width: '40vw', height: '1.5px', delay: '70ms', duration: '950ms', variant: 'ember' },
  { id: 'tail-4', top: '44%', width: '78vw', height: '4px', delay: '20ms', duration: '980ms', variant: 'crimson' },
  { id: 'tail-5', top: '49%', width: '85vw', height: '2px', delay: '0ms', duration: '900ms', variant: 'white' },
  { id: 'tail-6', top: '53%', width: '72vw', height: '3px', delay: '45ms', duration: '940ms', variant: 'crimson' },
  { id: 'tail-7', top: '61%', width: '56vw', height: '2px', delay: '85ms', duration: '880ms', variant: 'white' },
  { id: 'tail-8', top: '72%', width: '68vw', height: '3px', delay: '30ms', duration: '960ms', variant: 'ember' },
  { id: 'tail-9', top: '81%', width: '52vw', height: '2px', delay: '60ms', duration: '910ms', variant: 'crimson' },
  { id: 'tail-10', top: '89%', width: '62vw', height: '1.5px', delay: '15ms', duration: '970ms', variant: 'white' },
];

export const HardtekkRushIntro: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        return false;
      }
      const alreadySeen = window.localStorage.getItem(INTRO_STORAGE_KEY);
      if (alreadySeen) return false;
      window.localStorage.setItem(INTRO_STORAGE_KEY, '1');
      return true;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, INTRO_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
    >
      {/* Translucent Dark Hardtekk Rush Veil */}
      <div
        className="animate-hardtekk-rush-veil absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(127, 29, 29, 0.34) 0%, rgba(5, 5, 8, 0.88) 72%)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
      />

      {/* High-Velocity Background Rush Light Tails */}
      <div className="absolute inset-0 overflow-hidden">
        {LIGHT_TAILS.map((tail) => {
          const background =
            tail.variant === 'white'
              ? 'linear-gradient(90deg, transparent 0%, rgba(239, 68, 68, 0.65) 42%, rgba(255, 255, 255, 0.98) 92%, #ffffff 100%)'
              : tail.variant === 'ember'
              ? 'linear-gradient(90deg, transparent 0%, rgba(185, 28, 28, 0.55) 45%, rgba(252, 165, 165, 0.96) 94%, #ffffff 100%)'
              : 'linear-gradient(90deg, transparent 0%, rgba(153, 27, 27, 0.5) 38%, rgba(239, 68, 68, 0.98) 92%, #fecaca 100%)';

          const glow =
            tail.variant === 'white'
              ? '0 0 18px rgba(255, 255, 255, 0.85), 0 0 32px rgba(239, 68, 68, 0.75)'
              : '0 0 18px rgba(239, 68, 68, 0.9), 0 0 36px rgba(220, 38, 38, 0.65)';

          return (
            <div
              key={tail.id}
              className="animate-hardtekk-light-tail absolute left-0"
              style={
                {
                  top: tail.top,
                  width: tail.width,
                  height: tail.height,
                  background,
                  boxShadow: glow,
                  '--tail-delay': tail.delay,
                  '--tail-duration': tail.duration,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>

      {/* Rushing Center Typography: Hello Gamerz!! */}
      <div className="animate-hardtekk-rush-text relative z-10 px-6 text-center select-none">
        <span
          className="font-hardtekk block font-black text-2xl sm:text-5xl md:text-6xl lg:text-7xl text-white tracking-wider whitespace-nowrap"
          style={{
            textShadow:
              '0 0 24px rgba(239, 68, 68, 0.95), 0 0 48px rgba(220, 38, 38, 0.75), -14px 0 26px rgba(239, 68, 68, 0.55), 0 6px 18px rgba(0, 0, 0, 0.95)',
          }}
        >
          Hello Gamerz!!
        </span>
      </div>
    </div>
  );
};
