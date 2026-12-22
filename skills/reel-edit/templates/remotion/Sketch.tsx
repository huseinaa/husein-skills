// FULL FRAME (face box on top). A hand-drawn story beat: pencil on notebook paper, wobbly "boiling" lines, a stick
// figure of the speaker, things drawn in around them on their words (windows of the tools they juggled, with real
// logos), a red scribble of chaos with a hand-written label, an optional tear-off calendar for a time jump.
// Use it for a story or a "before" with no real footage. Drawn, never an AI image of the speaker.
// props: figure {at, label, sub, labelUntil, stressAt, glasses, beard}, items [{title, logo, at, lines, badge}],
// chaos {at, label, shakeAt}, calendar {months[], year, label, until}
import React from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame, Easing, staticFile, random } from 'remotion';
import { BrandProvider, useB, f, CL, Brand } from './kit';

type Item = { title: string; logo?: string; at: number; lines?: 'chat' | 'grid' | 'doc' | 'cal'; badge?: string };
export type SketchProps = {
  duration: number; brand?: Partial<Brand>;
  figure?: { at?: number; label?: string; sub?: string; labelUntil?: number; stressAt?: number; glasses?: boolean; beard?: boolean };
  items?: Item[]; chaos?: { at: number; label?: string; shakeAt?: number };
  calendar?: { months: string[]; year?: string; label?: string; until: number };
};
const PEN = '#2B2F3A', PAPER = '#FBFAF5';
const SLOTS = [[50, 630, 420, 240], [610, 630, 420, 240], [40, 920, 340, 220], [700, 920, 340, 220], [40, 1420, 340, 200], [700, 1420, 340, 200]];

const useP = (at: number, dur = 0.45, ease = Easing.out(Easing.cubic)) => {
  const fr = useCurrentFrame();
  return interpolate(fr, [f(at), f(at + dur)], [0, 1], { ...CL, easing: ease });
};
const Wobble: React.FC = () => {
  const seed = Math.floor(useCurrentFrame() / 4) % 6;
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }}>
      <filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={2} seed={seed} /><feDisplacementMap in="SourceGraphic" scale={5} /></filter>
    </svg>
  );
};

const Inside: React.FC<{ kind: string; W: number; p: number }> = ({ kind, W, p }) => {
  const top = 64;
  const L = (x1: number, y1: number, x2: number, y2: number, k: number) => (
    <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={PEN} strokeWidth={3} strokeLinecap="round" pathLength={1}
      strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, p * 2 - k * 0.15))} opacity={0.55} />
  );
  if (kind === 'grid') {
    const out = [];
    for (let i = 0; i < 4; i++) out.push(L(20, top + 20 + i * 36, W - 20, top + 20 + i * 36, i));
    for (let j = 1; j < 4; j++) out.push(L((W / 4) * j, top + 10, (W / 4) * j, top + 130, 4 + j));
    return <>{out}</>;
  }
  if (kind === 'cal') {
    const out = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) {
      const k = i * 5 + j;
      out.push(<rect key={k} x={24 + j * 60} y={top + 14 + i * 40} width={44} height={28} rx={6} fill="none" stroke={PEN} strokeWidth={2.5} opacity={p > k / 15 ? 0.5 : 0} />);
    }
    return <>{out}</>;
  }
  if (kind === 'chat') return <>{[0, 1, 2].map((i) => <rect key={i} x={i % 2 ? W - 220 : 22} y={top + 14 + i * 46} width={198} height={34} rx={17} fill="none" stroke={PEN} strokeWidth={3} opacity={p > i / 3 ? 0.55 : 0} />)}</>;
  return <>{[0, 1, 2, 3].map((i) => L(22, top + 22 + i * 32, W - 40 - (i % 2) * 90, top + 22 + i * 32, i))}</>;
};

const Window: React.FC<{ it: Item; slot: number[]; shake: number }> = ({ it, slot, shake }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const [x, y, w, h] = slot;
  const p = useP(it.at, 0.55);
  const bd = useP(it.at + 0.45, 0.3, Easing.out(Easing.back(2.2)));
  const jx = shake * (random(`${it.title}x${fr}`) - 0.5) * 14, jy = shake * (random(`${it.title}y${fr}`) - 0.5) * 10;
  const rot = (random(it.title) - 0.5) * 4;
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x + jx, top: y + jy, width: w, height: h, transform: `rotate(${rot}deg) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 2) }}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible', filter: 'url(#pencil)' }}>
        <rect x={4} y={4} width={w - 8} height={h - 8} rx={18} fill="#fff" stroke={PEN} strokeWidth={4.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <line x1={6} y1={58} x2={w - 6} y2={58} stroke={PEN} strokeWidth={3.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <Inside kind={it.lines || 'doc'} W={w} p={p} />
      </svg>
      <div style={{ position: 'absolute', left: 20, top: 8, height: 46, display: 'flex', alignItems: 'center', gap: 10, fontFamily: b.hand, fontWeight: 700, fontSize: 40, color: PEN, opacity: Math.min(1, p * 1.6) }}>
        {it.logo && <Img src={staticFile(`logos/${it.logo}`)} style={{ width: 32, height: 32, objectFit: 'contain' }} />}{it.title}
      </div>
      {it.badge && (
        <div style={{ position: 'absolute', right: -14, top: -16, minWidth: 54, height: 54, padding: '0 10px', borderRadius: 27, background: '#E5484D', color: '#fff',
          fontFamily: b.hand, fontWeight: 700, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${bd})` }}>{it.badge}</div>
      )}
    </div>
  );
};

const Figure: React.FC<{ at: number; stressAt?: number; glasses?: boolean; beard?: boolean }> = ({ at, stressAt, glasses = true, beard = true }) => {
  const fr = useCurrentFrame();
  const p = useP(at, 0.8);
  const panic = stressAt === undefined ? 0 : useP(stressAt, 0.35);
  const draw = (k: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - Math.min(1, Math.max(0, p * 1.6 - k * 0.12)) });
  const bob = Math.sin(fr / 5) * 3 * (1 + panic);
  const cx = 540, hy = 1060 + bob;
  const arm = (side: 1 | -1) => {
    const sx = cx + side * 78, sy = hy + 138;
    const mx = cx + side * interpolate(panic, [0, 1], [128, 140]), my = interpolate(panic, [0, 1], [hy + 205, hy + 60]);
    const ex = cx + side * interpolate(panic, [0, 1], [112, 58]), ey = interpolate(panic, [0, 1], [hy + 285, hy - 34]);
    return `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`;
  };
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: 'url(#pencil)' }}>
      <g fill="none" stroke={PEN} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={cx} cy={hy} r={62} {...draw(0)} />
        <path d={`M ${cx - 58} ${hy - 22} Q ${cx - 40} ${hy - 82} ${cx} ${hy - 70} Q ${cx + 44} ${hy - 84} ${cx + 58} ${hy - 22}`} {...draw(1)} />
        {glasses && <><circle cx={cx - 24} cy={hy - 2} r={17} strokeWidth={4.5} {...draw(2)} /><circle cx={cx + 24} cy={hy - 2} r={17} strokeWidth={4.5} {...draw(2)} />
          <line x1={cx - 7} y1={hy - 2} x2={cx + 7} y2={hy - 2} strokeWidth={4} {...draw(2)} /></>}
        <path d={panic < 0.5 ? `M ${cx - 18} ${hy + 30} Q ${cx} ${hy + 42} ${cx + 18} ${hy + 30}` : `M ${cx - 20} ${hy + 36} q 7 -8 13 0 q 7 8 13 0 q 7 -8 14 0`} strokeWidth={4.5} {...draw(3)} />
        {beard && <path d={`M ${cx - 50} ${hy + 22} Q ${cx} ${hy + 92} ${cx + 50} ${hy + 22}`} strokeWidth={4} opacity={0.6} {...draw(3)} />}
        <path d={`M ${cx - 95} ${hy + 280} Q ${cx - 100} ${hy + 120} ${cx} ${hy + 112} Q ${cx + 100} ${hy + 120} ${cx + 95} ${hy + 280}`} {...draw(4)} />
        <line x1={cx - 14} y1={hy + 120} x2={cx - 18} y2={hy + 175} strokeWidth={4} {...draw(5)} />
        <line x1={cx + 14} y1={hy + 120} x2={cx + 18} y2={hy + 175} strokeWidth={4} {...draw(5)} />
        <path d={arm(-1)} {...draw(5)} /><path d={arm(1)} {...draw(5)} />
      </g>
    </svg>
  );
};

const Strings: React.FC<{ items: Item[] }> = ({ items }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: 'url(#pencil)' }}>
    {items.map((it, i) => {
      const p = useP(it.at + 0.2, 0.4);
      const [x, y, w, h] = SLOTS[i % SLOTS.length], tx = x + w / 2, ty = y > 1000 ? y : y + h - 4;
      return <path key={i} d={`M 540 990 Q ${(540 + tx) / 2} ${Math.min(990, ty) - 40} ${tx} ${ty}`} fill="none" stroke={PEN} strokeWidth={3} strokeDasharray="10 12" opacity={0.45 * p} />;
    })}
  </svg>
);

const Chaos: React.FC<{ at: number; label?: string; shakeAt?: number }> = ({ at, label, shakeAt }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const p = useP(at, 0.5), m = shakeAt === undefined ? 0 : useP(shakeAt, 0.4);
  let d = 'M 410 905';
  for (let i = 0; i < 26; i++) { const t = i / 25; d += ` L ${410 + t * 260 + (random(`c${i}`) - 0.5) * 30} ${905 + (i % 2 ? -26 : 26) + (random(`d${i}`) - 0.5) * 14}`; }
  const spin = (fr - f(at)) * 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, p * 2) }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: 'url(#pencil)' }}>
        <path d={d} fill="none" stroke="#E5484D" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(${Math.sin(spin / 20) * 3 * (1 + m)} 540 905)`} />
      </svg>
      {label && <div style={{ position: 'absolute', left: 0, right: 0, top: 762, textAlign: 'center', fontFamily: b.hand, fontWeight: 700, fontSize: 70, color: '#E5484D', transform: `scale(${0.8 + 0.2 * p}) rotate(-4deg)` }}>{label}</div>}
    </div>
  );
};

const Calendar: React.FC<{ months: string[]; year?: string; label?: string; until: number }> = ({ months, year, label, until }) => {
  const fr = useCurrentFrame();
  const b = useB();
  const t = fr / 30;
  const k = Math.max(0, Math.min(months.length - 1, Math.floor((t - 0.12) / 0.15) + 1));
  const flip = interpolate(t, [0.12 + (k - 1) * 0.15, 0.12 + (k - 1) * 0.15 + 0.12], [1, 0], CL);
  const p = useP(0, 0.35), words = useP(0.45, 0.4), ring = useP(Math.min(0.95, until - 0.4), 0.35);
  const go = useP(until - 0.3, 0.45, Easing.inOut(Easing.cubic));
  const x = interpolate(go, [0, 1], [540, 900]), y = interpolate(go, [0, 1], [800, 1250]), sc = interpolate(go, [0, 1], [1, 0.42]);
  return (
    <div style={{ position: 'absolute', left: x - 170, top: y - 200, width: 340, height: 460, transform: `scale(${sc * (0.9 + 0.1 * p)}) rotate(${-3 + go * 6}deg)`, opacity: Math.min(1, p * 2) }}>
      <svg width={340} height={360} style={{ position: 'absolute', inset: 0, overflow: 'visible', filter: 'url(#pencil)' }}>
        <rect x={6} y={30} width={328} height={322} rx={26} fill="#fff" stroke={PEN} strokeWidth={5} />
        <path d="M 6 110 L 334 110" stroke={PEN} strokeWidth={4} />
        <rect x={8} y={32} width={324} height={76} rx={22} fill="#E5484D" opacity={0.9} />
        {[90, 170, 250].map((c) => <rect key={c} x={c - 7} y={8} width={14} height={46} rx={7} fill="#fff" stroke={PEN} strokeWidth={4} />)}
        <ellipse cx={170} cy={232} rx={142} ry={92} fill="none" stroke="#E5484D" strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-6 170 232)" />
      </svg>
      {year && <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', fontFamily: b.hand, fontWeight: 700, fontSize: 44, color: '#fff' }}>{year}</div>}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', fontFamily: b.hand, fontWeight: 700, fontSize: 150, color: PEN, lineHeight: 1,
        transform: `perspective(500px) rotateX(${flip * 80}deg)`, transformOrigin: 'center top' }}>{months[k]}</div>
      {label && <div style={{ position: 'absolute', left: -60, right: -60, top: 372, textAlign: 'center', fontFamily: b.hand, fontWeight: 700, fontSize: 70, color: '#E5484D',
        opacity: words, transform: `rotate(-3deg) translateY(${(1 - words) * 16}px)` }}>{label}</div>}
    </div>
  );
};

const Label: React.FC<{ at: number; until?: number; label: string; sub?: string }> = ({ at, until, label, sub }) => {
  const b = useB();
  const p = useP(at + 0.35, 0.4), out = until === undefined ? 0 : useP(until - 0.2, 0.3);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p * (1 - out) }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: 'url(#pencil)' }}>
        <path d="M 330 1010 Q 400 960 462 1030" fill="none" stroke={PEN} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <path d="M 446 1012 L 464 1034 L 438 1040" fill="none" stroke={PEN} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={p} />
      </svg>
      <div style={{ position: 'absolute', left: 60, top: 1010, width: 330, textAlign: 'center', fontFamily: b.hand, fontWeight: 700, fontSize: 54, color: PEN, lineHeight: 1.05, transform: 'rotate(-4deg)' }}>
        {label}{sub && <><br /><span style={{ fontSize: 42, color: '#E5484D' }}>{sub}</span></>}
      </div>
    </div>
  );
};

const Inner: React.FC<SketchProps> = ({ figure, items = [], chaos, calendar }) => {
  const shake = chaos?.shakeAt === undefined ? 0 : useP(chaos.shakeAt, 0.3);
  const figAt = figure?.at ?? (calendar ? calendar.until : 0);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Wobble />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 40 }).map((_, i) => <line key={i} x1={0} y1={40 + i * 48} x2={1080} y2={40 + i * 48} stroke="#DCE4F2" strokeWidth={2} />)}
      </svg>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.92)', transformOrigin: '540px 960px' }}>
        {items.length > 0 && <Strings items={items} />}
        {calendar && <Calendar {...calendar} />}
        {figure && <Figure at={figAt} stressAt={figure.stressAt} glasses={figure.glasses} beard={figure.beard} />}
        {figure?.label && <Label at={figAt} until={figure.labelUntil ?? items[0]?.at} label={figure.label} sub={figure.sub} />}
        {items.map((it, i) => <Window key={i} it={it} slot={SLOTS[i % SLOTS.length]} shake={shake} />)}
        {chaos && <Chaos {...chaos} />}
      </div>
    </AbsoluteFill>
  );
};
const Sketch: React.FC<SketchProps> = (p) => <BrandProvider brand={p.brand}><Inner {...p} /></BrandProvider>;
export default Sketch;
