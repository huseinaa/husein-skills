// FULL FRAME (face box on top). A pile of tools that become one product: tool tiles pop in one by one, get a
// monthly bill, scatter into a mess, money and time drain; then they fly together into the product's logo and its
// features land under it. Use the first half, the second half (startMessy) or both.
// props: heading [{at, text}] ("{n}" = tools shown so far), tools [{name, icon|logo}], toolsAt, toolStep,
// billsAt, billText, messAt, drains [{label, icon, at}], startMessy, mergeAt, product {logo, at}, chips [{label, icon, at}]
import React from 'react';
import { Img, useCurrentFrame, interpolate, Easing, staticFile, random } from 'remotion';
import { Ground, Head, HeadState, BrandProvider, useB, prog, back, f, CL, SHADOW, Icon, IconTile, Glyph, jitter, Brand } from './kit';

type Tool = Glyph & { name: string };
export type MergeProps = {
  duration: number; brand?: Partial<Brand>; heading?: HeadState[]; tools: Tool[]; toolsAt?: number; toolStep?: number;
  billsAt?: number; billText?: string; messAt?: number; drains?: (Glyph & { label: string; at: number })[];
  startMessy?: boolean; mergeAt?: number; product?: { logo: string; at: number }; chips?: (Glyph & { label: string; at: number })[];
};

const TW = 196, TH = 196;
const grid = (n: number) => {
  const top = Math.min(4, n), bot = n - top, out: [number, number][] = [];
  const row = (k: number, y: number) => { const g = 240, x0 = 540 - ((k - 1) * g) / 2; for (let i = 0; i < k; i++) out.push([x0 + i * g, y]); };
  row(top, 850); if (bot > 0) row(bot, 1095);
  return out;
};
const mess = (n: number, g: [number, number][]) => g.map(([x, y], i) => [
  Math.max(130, Math.min(950, x + (i % 2 ? 1 : -1) * (20 + random(`mx${i}`) * 40))), Math.max(835, Math.min(1140, y + (random(`my${i}`) - 0.5) * 60)), (i % 2 ? 1 : -1) * (5 + random(`mr${i}`) * 8),
] as [number, number, number]);

const Tile: React.FC<{ t: Tool; x: number; y: number; rot: number; scale: number; opacity: number; badge: number; badgeText: string }> = ({ t, x, y, rot, scale, opacity, badge, badgeText }) => {
  const b = useB();
  return (
    <div style={{ position: 'absolute', left: x - TW / 2, top: y - TH / 2, width: TW, height: TH, borderRadius: 34, background: '#fff', boxShadow: SHADOW,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, opacity, transform: `rotate(${rot}deg) scale(${scale})` }}>
      {t.logo ? <Icon g={t} size={92} /> : <IconTile g={t} size={92} />}
      <div style={{ fontSize: 25, fontWeight: 700, color: b.ink, whiteSpace: 'nowrap' }}>{t.name}</div>
      {badge > 0 && (
        <div style={{ position: 'absolute', right: -16, top: -16, padding: '8px 14px', borderRadius: 999, background: b.error, color: '#fff', fontSize: 24, fontWeight: 800,
          boxShadow: '0 6px 16px rgba(217,45,32,.3)', opacity: Math.min(1, badge * 2), transform: `scale(${0.6 + 0.4 * badge})` }}>{badgeText}</div>
      )}
    </div>
  );
};

const Inner: React.FC<MergeProps> = (p) => {
  const fr = useCurrentFrame();
  const b = useB();
  const { tools, toolsAt = 0, toolStep = 0.16, billsAt, billText = '$/mo', messAt, drains = [], startMessy, mergeAt, product, chips = [] } = p;
  const G = grid(tools.length), M = mess(tools.length, G);
  const m = startMessy ? 1 : messAt === undefined ? 0 : interpolate(fr, [f(messAt), f(messAt + 0.55)], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.4)) });
  const shake = !startMessy && messAt !== undefined ? prog(fr, messAt, 0.3) : 0;
  const shown = tools.filter((_, i) => fr >= f(toolsAt + i * (startMessy ? 0.04 : toolStep))).length;
  const lp = product ? prog(fr, product.at, 0.4, back(1.7)) : 0;
  const ring = product ? prog(fr, product.at, 0.8) : 0;
  const up = chips.length ? prog(fr, chips[0].at - 0.3, 0.45, Easing.inOut(Easing.cubic)) : 0;
  const C = { x: 540, y: 960 }, ly = C.y - 150 * up;
  return (
    <Ground>
      <Head states={p.heading || []} vars={{ n: String(Math.max(1, shown)) }} />
      {tools.map((t, i) => {
        const at = toolsAt + i * (startMessy ? 0.04 : toolStep);
        const pp = prog(fr, at, startMessy ? 0.25 : 0.28, back(1.6));
        const bill = billsAt === undefined ? 0 : prog(fr, billsAt + i * 0.1, 0.22);
        const [gx, gy] = G[i], [mx, my, mr] = M[i];
        const [jx, jy] = jitter(t.name, fr, 7 * shake);
        let x = gx + (mx - gx) * m + jx, y = gy + (my - gy) * m + jy, rot = mr * m, sc = pp, op = Math.min(1, pp * 2);
        if (mergeAt !== undefined) {
          const k = prog(fr, mergeAt + i * 0.05, 0.5, Easing.in(Easing.cubic));
          x += (C.x - x) * k; y += (C.y - y) * k; rot *= 1 - k; sc *= 1 - 0.65 * k; op *= 1 - interpolate(k, [0.75, 1], [0, 1], CL);
        }
        return <Tile key={t.name} t={t} x={x} y={y} rot={rot} scale={sc} opacity={op} badge={bill} badgeText={billText} />;
      })}
      {drains.map((d, i) => {
        const pp = prog(fr, d.at, 0.3, back(1.5));
        const n = drains.length, x = 540 + (i - (n - 1) / 2) * 380 - 100;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 1262, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 26px', borderRadius: 999,
            background: '#FDECEA', color: b.error, fontSize: 36, fontWeight: 800, opacity: Math.min(1, pp * 2), transform: `translateY(${(1 - pp) * 18}px)` }}>
            <Icon g={d} size={38} color={b.error} stroke={3} />{d.label}
          </div>
        );
      })}
      {product && lp > 0 && (
        <>
          <div style={{ position: 'absolute', left: C.x - 260 - 120 * ring, top: ly - 130 - 60 * ring, width: 520 + 240 * ring, height: 260 + 120 * ring,
            borderRadius: 999, border: `4px solid ${b.bright}`, opacity: 0.5 * (1 - ring) }} />
          <div style={{ position: 'absolute', left: C.x - 330, top: ly - 95, width: 660, height: 190, borderRadius: 40, background: '#fff', boxShadow: SHADOW,
            display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, lp * 2), transform: `scale(${0.5 + 0.5 * lp})` }}>
            <Img src={staticFile(`logos/${product.logo}`)} style={{ maxWidth: 520, maxHeight: 130, objectFit: 'contain' }} />
          </div>
        </>
      )}
      {chips.length > 0 && (
        <div style={{ position: 'absolute', left: 90, right: 90, top: 1010, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
          {chips.map((c, i) => {
            const pp = prog(fr, c.at, 0.28);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '24px 28px', borderRadius: 26, background: '#fff', boxShadow: SHADOW,
                fontSize: 40, fontWeight: 800, color: b.ink, opacity: Math.min(1, pp * 2), transform: `translateY(${(1 - pp) * 18}px) scale(${0.85 + 0.15 * pp})` }}>
                <IconTile g={c} size={62} />{c.label}
              </div>
            );
          })}
        </div>
      )}
    </Ground>
  );
};
const Merge: React.FC<MergeProps> = (p) => <BrandProvider brand={p.brand}><Inner {...p} /></BrandProvider>;
export default Merge;
