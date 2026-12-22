// FULL FRAME (face box on top). An order of work: optional "X first" mock crossed out, then rows that land and get
// checked on their words, all checked on "all done", and an optional last row that stays locked until its word.
// props: heading (text, *accent*), cross {label, at, until}, rows [{label, icon, at, doneAt}], allDoneAt,
// last {label, icon, at, unlockAt}
import React from 'react';
import { useCurrentFrame } from 'remotion';
import * as Lucide from 'lucide-react';
import { Ground, Head, BrandProvider, useB, prog, back, f, SHADOW, Icon, Glyph, Brand } from './kit';

type Row = Glyph & { label: string; at: number; doneAt?: number };
export type ChecklistProps = {
  duration: number; brand?: Partial<Brand>; heading: string; cross?: { label: string; at: number; until: number };
  rows: Row[]; allDoneAt?: number; last?: Glyph & { label: string; at: number; unlockAt: number };
};

const RowView: React.FC<{ n: number; r: Glyph & { label: string; at: number }; done: number; lock?: number; y: number }> = ({ n, r, done, lock, y }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const p = prog(fr, r.at, 0.28);
  const locked = lock !== undefined && lock < 0.5;
  const Check = (Lucide as any).Check, Lock = (Lucide as any).Lock;
  return (
    <div style={{ position: 'absolute', left: 120, right: 120, top: y, height: 112, borderRadius: 26, background: '#fff', boxShadow: SHADOW,
      border: `3px solid ${done > 0.5 ? b.good : b.line}`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px',
      opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 18}px) scale(${0.9 + 0.1 * p})` }}>
      <div style={{ fontSize: 30, fontWeight: 800, color: b.muted, width: 30 }}>{n}</div>
      <div style={{ width: 62, height: 62, borderRadius: 18, background: locked ? b.line : b.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon g={{ icon: 'Circle', ...r }} size={34} color={locked ? b.muted : '#fff'} />
      </div>
      <div style={{ flex: 1, fontSize: 42, fontWeight: 800, color: locked ? b.muted : b.ink }}>{r.label}</div>
      {locked ? <Lock size={40} color={b.muted} /> : (
        <div style={{ width: 56, height: 56, borderRadius: 28, background: b.good, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: done, transform: `scale(${0.5 + 0.5 * done})` }}><Check size={36} strokeWidth={3.4} /></div>
      )}
    </div>
  );
};

const Inner: React.FC<ChecklistProps> = ({ heading, cross, rows, allDoneAt, last }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const all = allDoneAt === undefined ? 0 : prog(fr, allDoneAt, 0.3, back(1.4));
  const X = (Lucide as any).X;
  const firstRow = Math.min(...rows.map((r) => r.at));
  const cp = cross ? prog(fr, cross.at, 0.3) : 0, cx = cross ? prog(fr, cross.at + 0.35, 0.3, back(1.4)) : 0, co = cross ? prog(fr, cross.until, 0.25) : 1;
  return (
    <Ground>
      <Head states={[{ at: 0, text: heading }]} />
      {cross && fr < f(cross.until) + 8 && (
        <div style={{ position: 'absolute', left: 240, top: 790, width: 600, height: 400, borderRadius: 34, background: '#fff', boxShadow: SHADOW,
          opacity: Math.min(1, cp * 2) * (1 - co), transform: `scale(${0.9 + 0.1 * cp})`, padding: 30 }}>
          <div style={{ display: 'flex', gap: 10 }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: 18, height: 18, borderRadius: 9, background: b.line }} />)}</div>
          <div style={{ marginTop: 26, height: 60, borderRadius: 14, background: '#EEF3FF' }} />
          <div style={{ display: 'flex', gap: 18, marginTop: 20 }}>{[0, 1, 2].map((k) => <div key={k} style={{ flex: 1, height: 160, borderRadius: 16, background: '#F2F4F7' }} />)}</div>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: cx }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 30px', borderRadius: 999, background: b.error, color: '#fff', fontSize: 40,
              fontWeight: 800, transform: `scale(${0.6 + 0.4 * cx}) rotate(-4deg)`, boxShadow: '0 10px 26px rgba(217,45,32,.35)' }}><X size={42} strokeWidth={3.4} />{cross.label}</div>
          </div>
        </div>
      )}
      {fr >= f(firstRow) && (
        <>
          {rows.map((r, i) => (
            <RowView key={i} n={i + 1} r={r} y={760 + i * 132} done={Math.max(r.doneAt === undefined ? 0 : prog(fr, r.doneAt, 0.3, back(1.4)), all)} />
          ))}
          {last && <RowView n={rows.length + 1} r={last} y={760 + rows.length * 132} done={prog(fr, last.unlockAt + 0.2, 0.3, back(1.4))} lock={prog(fr, last.unlockAt, 0.3)} />}
        </>
      )}
    </Ground>
  );
};
const Checklist: React.FC<ChecklistProps> = (p) => <BrandProvider brand={p.brand}><Inner {...p} /></BrandProvider>;
export default Checklist;
