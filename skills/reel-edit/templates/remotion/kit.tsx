// Shared pieces for the reel-edit animation templates. Not a composition.
// Every template is drawn on a 1080x1920 canvas and rendered at 4/3 (1440x2560, the reel master size).
// Layout zones on 1080x1920: top pills live around y 200; a full-frame template leaves y 279 to 591 in the
// middle for the speaker's face box and draws from y 640 to 1330; captions sit at ~y 1114 (over the face) or
// ~y 1388 (over a full-frame template); overlay cards sit under the captions, y 1200 to 1430.
import React, { createContext, useContext } from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame, Easing, staticFile, continueRender, delayRender, random } from 'remotion';
import * as Lucide from 'lucide-react';

export type Brand = {
  ink: string; muted: string; primary: string; bright: string; error: string; good: string; highlight: string;
  line: string; panel: string; font: string; hand: string;
};
export const DEFAULT_BRAND: Brand = {
  ink: '#080B14', muted: '#5F6571', primary: '#0051BD', bright: '#2F6BFF', error: '#D92D20', good: '#12B76A',
  highlight: '#FFD43B', line: '#E4E7EC', panel: '#F7F8FA', font: 'ReelSans', hand: 'ReelHand',
};

// fonts are files in public/fonts (animate.py puts them there); never Google Fonts at render time
const FACES: [string, string, string][] = [
  ['ReelSans', 'sans-400.woff2', '400'], ['ReelSans', 'sans-600.woff2', '600'], ['ReelSans', 'sans-700.woff2', '700'],
  ['ReelSans', 'sans-800.woff2', '800'], ['ReelHand', 'hand-600.woff2', '600'], ['ReelHand', 'hand-700.woff2', '700'],
];
if (typeof document !== 'undefined' && !(window as any).__reelFonts) {
  (window as any).__reelFonts = true;
  const h = delayRender('reel fonts');
  Promise.all(FACES.map(([fam, file, w]) => new FontFace(fam, `url(${staticFile(`fonts/${file}`)})`, { weight: w }).load()
    .then((ff) => (document as any).fonts.add(ff)).catch(() => null))).then(() => continueRender(h));
}

const BrandCtx = createContext<Brand>(DEFAULT_BRAND);
export const useB = () => useContext(BrandCtx);
export const BrandProvider: React.FC<{ brand?: Partial<Brand>; children: React.ReactNode }> = ({ brand, children }) => (
  <BrandCtx.Provider value={{ ...DEFAULT_BRAND, ...(brand || {}) }}>{children}</BrandCtx.Provider>
);

export const FPS = 30;
export const f = (s: number) => Math.round(s * FPS);
export const CL = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
export const easeOut = Easing.out(Easing.cubic);
export const back = (k = 1.5) => Easing.out(Easing.back(k));
export const SHADOW = '0 16px 42px rgba(0,81,189,.14), 0 2px 8px rgba(8,11,20,.07)';
export const CARD_SHADOW = '0 14px 36px rgba(8,11,20,.28)';

export const useP = (at: number, dur = 0.3, ease = easeOut) => {
  const fr = useCurrentFrame();
  return interpolate(fr, [f(at), f(at + dur)], [0, 1], { ...CL, easing: ease });
};
export const prog = (fr: number, at: number, dur = 0.3, ease = easeOut) => interpolate(fr, [f(at), f(at + dur)], [0, 1], { ...CL, easing: ease });
export const pop = (p: number) => ({ opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 20}px) scale(${0.85 + 0.15 * p})` });
export const jitter = (seed: string, fr: number, amt: number) =>
  [(random(`${seed}x${Math.floor(fr / 2)}`) - 0.5) * amt, (random(`${seed}y${Math.floor(fr / 2)}`) - 0.5) * amt];

// "*word*" in a string = that word in the bright brand colour
export const Accent: React.FC<{ text: string; color?: string }> = ({ text, color }) => {
  const b = useB();
  return <>{text.split('*').map((s, i) => (i % 2 ? <span key={i} style={{ color: color || b.bright }}>{s}</span> : <span key={i}>{s}</span>))}</>;
};

// an icon (lucide name, e.g. "Clock") or a logo file in public/logos
export type Glyph = { icon?: string; logo?: string };
export const Icon: React.FC<{ g: Glyph; size: number; color?: string; stroke?: number; fill?: string }> = ({ g, size, color = '#fff', stroke = 2.6, fill }) => {
  if (g.logo) return <Img src={staticFile(`logos/${g.logo}`)} style={{ width: size, height: size, objectFit: 'contain' }} />;
  const C = (Lucide as any)[g.icon || 'Circle'] || (Lucide as any).Circle;
  return <C size={size} color={color} strokeWidth={stroke} fill={fill || 'none'} />;
};
export const tone = (b: Brand, t?: string) => (t === 'cost' || t === 'bad' ? b.error : t === 'good' ? b.good : t === 'accent' ? b.bright : b.primary);

export const IconTile: React.FC<{ g: Glyph; bg?: string; size?: number }> = ({ g, bg, size = 64 }) => {
  const b = useB();
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.28, background: g.logo ? '#fff' : bg || b.primary, display: 'flex',
      alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      <Icon g={g} size={g.logo ? size * 0.9 : size * 0.6} />
    </div>
  );
};

// light ground for full-frame templates: opaque from frame one (a fade from transparent flashes dark over the clip)
export const Ground: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const b = useB();
  return (
    <AbsoluteFill style={{ fontFamily: b.font, background: `radial-gradient(900px 700px at 50% 45%, rgba(47,107,255,.10), transparent 70%), ${b.panel}` }}>
      {children}
    </AbsoluteFill>
  );
};
// transparent ground for overlays laid over the speaker's full-screen clip
export const Clear: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const b = useB();
  return <AbsoluteFill style={{ fontFamily: b.font, background: 'transparent' }}>{children}</AbsoluteFill>;
};

// a heading in the drawing area; states change in place on their words: [{at, text}]
export type HeadState = { at: number; text: string };
export const Head: React.FC<{ states: HeadState[]; y?: number; size?: number; vars?: Record<string, string> }> = ({ states, y = 640, size = 58, vars = {} }) => {
  const fr = useCurrentFrame();
  const b = useB();
  if (!states?.length) return null;
  let k = -1;
  states.forEach((s, i) => { if (fr >= f(s.at)) k = i; });
  if (k < 0) return null;
  const p = k === 0 && states[0].at <= 0 ? 1 : prog(fr, states[k].at, 0.25);
  let text = states[k].text;
  Object.entries(vars).forEach(([key, v]) => { text = text.split(`{${key}}`).join(v); });
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', fontSize: size, fontWeight: 800, color: b.ink, letterSpacing: -1, ...pop(p) }}>
      <Accent text={text} />
    </div>
  );
};
