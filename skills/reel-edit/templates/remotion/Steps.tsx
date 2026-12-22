// OVERLAY. A list announced before it is explained ("3 steps", "5 mistakes"): numbered cards under the captions,
// their words blurred so the viewer stays for them, one lit up (the most important) on its word.
// props: items[], highlight (index, default last), highlightAt, tag, blur (default true), stagger
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Clear, BrandProvider, useB, prog, back, f, CARD_SHADOW, Brand } from './kit';

export type StepsProps = { duration: number; brand?: Partial<Brand>; items: string[]; highlight?: number; highlightAt?: number; tag?: string; blur?: boolean; stagger?: number };

const Inner: React.FC<StepsProps> = ({ items, highlight, highlightAt, tag = 'Most important', blur = true, stagger = 0.14 }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const n = items.length, gap = 20, w = Math.min(300, (940 - (n - 1) * gap) / n), x0 = (1080 - (n * w + (n - 1) * gap)) / 2;
  const hiIdx = highlight ?? n - 1;
  const hi = highlightAt === undefined ? 0 : prog(fr, highlightAt, 0.35, back(1.6));
  return (
    <Clear>
      {items.map((l, i) => {
        const p = prog(fr, i * stagger, 0.3, back(1.5));
        const lit = i === hiIdx, s = lit ? 1 + 0.1 * hi : 1 - 0.06 * hi;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (w + gap), top: 1225, width: w, height: 190, borderRadius: 30, background: '#fff',
            boxShadow: lit && hi > 0 ? `0 0 0 ${6 * hi}px ${b.bright}, 0 16px 40px rgba(0,81,189,.35)` : CARD_SHADOW,
            opacity: Math.min(1, p * 2) * (lit ? 1 : 1 - 0.35 * hi), transform: `translateY(${(1 - p) * 24}px) scale(${(0.85 + 0.15 * p) * s})`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: lit && hi > 0.5 ? b.primary : b.ink, color: '#fff', fontSize: 36, fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: b.muted, filter: blur ? 'blur(11px)' : 'none', textAlign: 'center', padding: '0 12px' }}>{l}</div>
          </div>
        );
      })}
      {highlightAt !== undefined && tag && (
        <div style={{ position: 'absolute', left: x0 + hiIdx * (w + gap) + w / 2 - 200, top: 1150, width: 400, textAlign: 'center',
          opacity: Math.min(1, hi * 2), transform: `translateY(${(1 - hi) * 16}px) scale(${0.8 + 0.2 * hi})` }}>
          <span style={{ display: 'inline-block', padding: '10px 22px', borderRadius: 999, background: b.bright, color: '#fff', fontSize: 30, fontWeight: 800,
            boxShadow: '0 8px 20px rgba(47,107,255,.4)' }}>{tag}</span>
        </div>
      )}
    </Clear>
  );
};
const Steps: React.FC<StepsProps> = (p) => <BrandProvider brand={p.brand}><Inner {...p} /></BrandProvider>;
export default Steps;
