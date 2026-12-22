// OVERLAY. "What solves this problem?": a problem card and an empty dashed card with a "?"; on the word that
// answers it, the empty card fills with the solution and an arrow joins them.
// props: problem {label, icon|logo}, solution {label, icon|logo}, emptyAt (default 0.15), solveAt
import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';
import * as Lucide from 'lucide-react';
import { Clear, BrandProvider, useB, prog, back, f, CL, CARD_SHADOW, Icon, Glyph, Brand } from './kit';

type Side = Glyph & { label: string };
export type ProblemSolutionProps = { duration: number; brand?: Partial<Brand>; problem: Side; solution: Side; emptyAt?: number; solveAt: number };

const Inner: React.FC<ProblemSolutionProps> = ({ problem, solution, emptyAt = 0.15, solveAt }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const p = prog(fr, 0, 0.3, back(1.6)), q = prog(fr, emptyAt, 0.3, back(1.6)), s = prog(fr, solveAt, 0.35, back(1.6));
  const arrow = prog(fr, solveAt, 0.3);
  const glow = 0.5 + 0.5 * Math.sin((fr - f(solveAt)) / 4);
  const Y = 1215, W = 360, H = 210;
  const base: React.CSSProperties = { position: 'absolute', top: Y, width: W, height: H, borderRadius: 32, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 40, fontWeight: 800, color: b.ink, textAlign: 'center' };
  const Arrow = (Lucide as any).ArrowRight;
  return (
    <Clear>
      <div style={{ ...base, left: 110, background: '#fff', border: `4px solid ${b.error}`, boxShadow: CARD_SHADOW,
        opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 24}px) scale(${0.8 + 0.2 * p})` }}>
        <Icon g={{ icon: 'Puzzle', ...problem }} size={64} color={b.error} stroke={2.4} />{problem.label}
      </div>
      <div style={{ position: 'absolute', left: 110 + W + 14, top: Y + H / 2 - 30, opacity: arrow, color: '#fff',
        filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.45))', clipPath: `inset(0 ${(1 - arrow) * 100}% 0 0)` }}>
        <Arrow size={60} strokeWidth={3.4} />
      </div>
      <div style={{ ...base, left: 610, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 24}px) scale(${0.8 + 0.2 * q})`,
        background: s > 0.01 ? '#fff' : 'rgba(255,255,255,.55)', border: s > 0.01 ? `4px solid ${b.bright}` : '4px dashed #fff',
        boxShadow: s > 0.01 ? `0 0 ${24 + 18 * glow}px rgba(47,107,255,.55), ${CARD_SHADOW}` : '0 10px 26px rgba(8,11,20,.18)' }}>
        {s > 0.01 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 2) }}>
            <Icon g={{ icon: 'Lightbulb', ...solution }} size={64} color="#F5B800" fill={solution.logo || solution.icon ? undefined : '#FFD43B'} stroke={2.2} />
            {solution.label}
          </div>
        ) : <div style={{ fontSize: 110, fontWeight: 800, color: '#fff', textShadow: '0 3px 10px rgba(0,0,0,.35)' }}>?</div>}
      </div>
    </Clear>
  );
};
const ProblemSolution: React.FC<ProblemSolutionProps> = (p) => <BrandProvider brand={p.brand}><Inner {...p} /></BrandProvider>;
export default ProblemSolution;
