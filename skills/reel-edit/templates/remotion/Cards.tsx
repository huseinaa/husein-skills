// OVERLAY. Icon cards under the captions, each landing on the word that names it: a cost (time, money), a
// place, a label. Cards with the same `group` share a row; a group leaves when the next group arrives (or at a
// card's `out`). tone: neutral | accent | cost | good. badge: {text, at} (a small tag on the card's corner).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Clear, BrandProvider, useB, prog, back, f, CARD_SHADOW, IconTile, Glyph, tone, Brand } from './kit';

type Card = Glyph & { label: string; at: number; out?: number; group?: number; tone?: string; badge?: { text: string; at: number } };
export type CardsProps = { duration: number; brand?: Partial<Brand>; cards: Card[] };

const Inner: React.FC<CardsProps> = ({ cards }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const cs = cards.map((c, i) => ({ ...c, group: c.group ?? i }));
  const groups = [...new Set(cs.map((c) => c.group))];
  const groupStart = (g: number) => Math.min(...cs.filter((c) => c.group === g).map((c) => c.at));
  return (
    <Clear>
      {cs.map((c, i) => {
        const row = cs.filter((d) => d.group === c.group), k = row.indexOf(c), n = row.length;
        const w = n === 1 ? 700 : n === 2 ? 420 : 300, gap = 40, x0 = (1080 - (n * w + (n - 1) * gap)) / 2;
        const next = groups[groups.indexOf(c.group) + 1];
        const out = c.out ?? (next !== undefined ? groupStart(next) : 1e9);
        const p = prog(fr, c.at, 0.3, back(1.5)), o = prog(fr, out, 0.2);
        const col = tone(b, c.tone);
        const bp = c.badge ? prog(fr, c.badge.at, 0.3, back(1.6)) : 0;
        if (fr >= f(out) + 6) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + k * (w + gap), top: 1240, width: w, height: 150, borderRadius: 30, background: '#fff',
            boxShadow: CARD_SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 38, fontWeight: 800,
            color: c.tone === 'cost' || c.tone === 'bad' ? b.error : b.ink, opacity: Math.min(1, p * 2) * (1 - o),
            transform: `translateY(${(1 - p) * 20}px) scale(${0.85 + 0.15 * p})` }}>
            <IconTile g={c} bg={col} />{c.label}
            {c.badge && (
              <div style={{ position: 'absolute', right: -24, top: -30, padding: '8px 18px', borderRadius: 999, background: b.highlight, color: b.ink,
                fontSize: 28, fontWeight: 800, opacity: Math.min(1, bp * 2), transform: `scale(${0.6 + 0.4 * bp})` }}>{c.badge.text}</div>
            )}
          </div>
        );
      })}
    </Clear>
  );
};
const Cards: React.FC<CardsProps> = (p) => <BrandProvider brand={p.brand}><Inner {...p} /></BrandProvider>;
export default Cards;
