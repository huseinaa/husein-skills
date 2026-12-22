// OVERLAY. A short chain under the captions, A -> B -> C (problem -> software -> solution), each card on its word.
// items: [{label, icon|logo, tone, at}], 2 to 3 (4 fits at a smaller size).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import * as Lucide from 'lucide-react';
import { Clear, BrandProvider, useB, prog, back, CARD_SHADOW, Icon, Glyph, tone, Brand } from './kit';

type Item = Glyph & { label: string; at: number; tone?: string };
export type FlowProps = { duration: number; brand?: Partial<Brand>; items: Item[] };

const Inner: React.FC<FlowProps> = ({ items }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const n = items.length, gap = 60, w = n >= 4 ? 210 : 280, x0 = (1080 - (n * w + (n - 1) * gap)) / 2;
  const Arrow = (Lucide as any).ArrowRight;
  return (
    <Clear>
      {items.map((c, i) => {
        const p = prog(fr, c.at, 0.3, back(1.6)), col = tone(b, c.tone);
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: x0 + i * (w + gap), top: 1220, width: w, height: 200, borderRadius: 30, background: '#fff',
              boxShadow: CARD_SHADOW, border: `4px solid ${col}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 14, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 24}px) scale(${0.8 + 0.2 * p})` }}>
              <Icon g={c} size={58} color={col} />
              <div style={{ fontSize: n >= 4 ? 32 : 38, fontWeight: 800, color: b.ink, textAlign: 'center' }}>{c.label}</div>
            </div>
            {i > 0 && (
              <div style={{ position: 'absolute', left: x0 + i * (w + gap) - gap / 2 - 24, top: 1296, opacity: Math.min(1, p * 2), color: '#fff',
                filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.45))' }}><Arrow size={48} strokeWidth={3.4} /></div>
            )}
          </React.Fragment>
        );
      })}
    </Clear>
  );
};
const Flow: React.FC<FlowProps> = (p) => <BrandProvider brand={p.brand}><Inner {...p} /></BrandProvider>;
export default Flow;
