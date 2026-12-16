'use client';

import { useEffect, useRef } from 'react';

/**
 * Hero backdrop for the hidden pixel-art theme (see HiddenThemes): a dusk
 * landscape drawn pixel by pixel on a small canvas and scaled up with
 * nearest-neighbour sampling. Dithered sky, setting sun, three mountain
 * ranges, a lake, pine banks and a cabin; stars, clouds, birds, fireflies
 * and the sun's reflection animate at a low frame rate.
 *
 * Everything is generated in code (no image files). The canvas is always in
 * the DOM but `display: none`, and nothing is drawn, unless the theme is on.
 */

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// 4x4 ordered-dither thresholds
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

const SKY = ['#150c2e', '#24113f', '#3b1858', '#5e2170', '#8e2f7a', '#c2446f', '#e96a52', '#f99a45', '#ffc857', '#ffe9a0'].map(hex);
const SUN = ['#fff6c9', '#ffe07a', '#ffb84d', '#ff8f4a'].map(hex);
const INK = hex('#120a22');
const INK_HI = hex('#2a1842');
const WATER_TINT = hex('#1d1440');

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tri = (x: number, period: number, phase: number) => 1 - Math.abs((((x / period + phase) % 2) + 2) % 2 - 1);

interface Scene {
  W: number;
  H: number;
  hz: number;
  sunX: number;
  base: ImageData;
  stars: { x: number; y: number; p: number; big: boolean }[];
  flies: { x: number; y: number; p: number }[];
}

function build(ctx: CanvasRenderingContext2D, W: number, H: number): Scene {
  const base = ctx.createImageData(W, H);
  const d = base.data;
  const put = (x: number, y: number, c: RGB) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  };
  const rand = rng(7);
  const hz = Math.floor(H * 0.66);
  const sunX = Math.floor(W * (W > H ? 0.7 : 0.62));
  const sunY = hz - Math.floor(H * 0.13);
  const sunR = Math.max(10, Math.floor(Math.min(H * 0.2, W * 0.28)));

  // sky: banded gradient, bands blended with ordered dither
  for (let y = 0; y < hz; y++) {
    const t = Math.pow(y / hz, 0.9) * (SKY.length - 1);
    const i = Math.floor(t);
    const f = t - i;
    for (let x = 0; x < W; x++) put(x, y, SKY[Math.min(SKY.length - 1, f > bayer(x, y) ? i + 1 : i)]);
  }

  // sun with a dithered halo
  for (let y = sunY - sunR * 2; y < hz; y++) {
    for (let x = sunX - sunR * 2; x <= sunX + sunR * 2; x++) {
      const dist = Math.hypot(x - sunX, y - sunY);
      if (dist <= sunR) {
        const v = (y - (sunY - sunR)) / (sunR * 2);
        put(x, y, SUN[Math.min(SUN.length - 1, Math.floor(v * SUN.length + (bayer(x, y) - 0.5) * 0.6))] ?? SUN[0]);
      } else if (dist < sunR * 1.7 && bayer(x, y) < (1 - (dist - sunR) / (sunR * 0.7)) * 0.55) {
        put(x, y, SKY[9]);
      }
    }
  }

  // three mountain ranges, far to near; right-facing slopes catch the light
  const ranges: { h: (x: number) => number; body: RGB; lit: RGB; mist: RGB | null }[] = [
    {
      h: (x) => H * (0.13 + 0.15 * (0.6 * tri(x, 46, 0.3) + 0.3 * tri(x, 19, 0.9) + 0.1 * tri(x, 7, 0.2))),
      body: hex('#7a3b7e'), lit: hex('#c0607f'), mist: hex('#c2446f'),
    },
    {
      h: (x) => H * (0.06 + 0.13 * (0.55 * tri(x, 34, 1.1) + 0.3 * tri(x, 13, 0.4) + 0.15 * tri(x, 5, 0.7))),
      body: hex('#4a2462'), lit: hex('#7c3878'), mist: hex('#7a3b7e'),
    },
    {
      h: (x) => H * (0.02 + 0.07 * (0.6 * tri(x, 58, 0.6) + 0.4 * tri(x, 11, 0.1))),
      body: hex('#2a1640'), lit: hex('#44225a'), mist: null,
    },
  ];
  for (const r of ranges) {
    for (let x = 0; x < W; x++) {
      const top = hz - Math.round(r.h(x));
      const falling = r.h(x + 1) < r.h(x);
      for (let y = top; y < hz; y++) {
        const depth = y - top;
        const fade = depth / Math.max(1, hz - top);
        let c = r.body;
        if (falling && depth < 5 && bayer(x, y) > depth / 6) c = r.lit;
        else if (r.mist && fade > 0.45 && bayer(x, y) < (fade - 0.45) * 1.3) c = r.mist;
        put(x, y, c);
      }
    }
  }

  // lake: squashed, darkened mirror of everything above the horizon
  for (let y = hz; y < H; y++) {
    const k = y - hz;
    const srcY = Math.max(0, hz - 1 - Math.floor(k * 1.5));
    const shift = k % 4 === 2 ? 1 : k % 7 === 5 ? -1 : 0;
    const dark = 0.5 - Math.min(0.2, k / (H * 1.2));
    for (let x = 0; x < W; x++) {
      const sx = Math.min(W - 1, Math.max(0, x + shift));
      const i = (srcY * W + sx) * 4;
      put(x, y, [
        Math.round(d[i] * dark + WATER_TINT[0] * (1 - dark)),
        Math.round(d[i + 1] * dark + WATER_TINT[1] * (1 - dark)),
        Math.round(d[i + 2] * dark + WATER_TINT[2] * (1 - dark)),
      ]);
    }
  }
  for (let x = 0; x < W; x++) if (bayer(x, 0) > 0.5) put(x, hz, hex('#c2446f'));

  // foreground banks
  const bank = (x: number) => {
    const l = Math.max(0, 1 - x / (W * 0.3));
    const r = Math.max(0, (x - W * 0.74) / (W * 0.26));
    return Math.round(H * (0.2 * l * l + 0.26 * r * r) + 2 * tri(x, 9, 0) * Math.max(l, r));
  };
  for (let x = 0; x < W; x++) {
    const g = bank(x);
    for (let y = H - g; y < H; y++) put(x, y, y === H - g && bayer(x, y) > 0.5 ? INK_HI : INK);
  }
  const pine = (cx: number, h: number) => {
    const foot = H - bank(cx);
    for (let i = 0; i < h; i++) {
      const y = foot - h + i;
      const half = i > h - 3 ? 0 : Math.floor(((i % 6) + 1) * 0.55 + i / 6);
      for (let x = cx - half; x <= cx + half; x++) put(x, y, x === cx + half && half > 1 && i % 6 === 5 ? INK_HI : INK);
    }
  };
  const pines = Math.max(6, Math.round(W / 16));
  for (let n = 0; n < pines; n++) {
    const left = n % 2 === 0;
    const x = Math.floor(left ? rand() * W * 0.24 : W * (0.8 + rand() * 0.2));
    pine(x, Math.floor(H * (0.1 + rand() * 0.12)));
  }

  // cabin on the right bank, two lit windows
  const cx = Math.floor(W * 0.9);
  if (W > 120) {
    const foot = H - bank(cx);
    const cw = 13, ch = 8;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) put(cx + x, foot - ch + y, INK);
    for (let i = 0; i < 6; i++) for (let x = 5 - i; x < cw - 5 + i; x++) put(cx + x, foot - ch - 6 + i, INK);
    const win = hex('#ffc857');
    for (const wx of [2, 8]) for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) put(cx + wx + x, foot - ch + 2 + y, y === 0 ? hex('#fff0b8') : win);
    for (let y = 0; y < 4; y++) put(cx + cw - 3, foot - ch - 7 + y, INK);
  }

  const stars = Array.from({ length: Math.round((W * H) / 520) }, () => ({
    x: Math.floor(rand() * W),
    y: Math.floor(rand() * hz * 0.5),
    p: rand() * 6.28,
    big: rand() > 0.9,
  }));
  const flies = Array.from({ length: Math.max(5, Math.round(W / 26)) }, () => {
    const left = rand() > 0.5;
    return { x: Math.floor(left ? rand() * W * 0.26 : W * (0.76 + rand() * 0.24)), y: Math.floor(H * (0.74 + rand() * 0.2)), p: rand() * 6.28 };
  });

  return { W, H, hz, sunX, base, stars, flies };
}

const CLOUD = [
  [5, 6], [2, 13], [0, 20], [1, 24], [4, 17],
];
const CLOUD_COL = ['#f99a45', '#e96a52', '#c2446f', '#8e2f7a', '#5e2170'];

function frame(ctx: CanvasRenderingContext2D, s: Scene, t: number) {
  const { W, H, hz } = s;
  ctx.putImageData(s.base, 0, 0);

  for (const st of s.stars) {
    const v = Math.sin(t * 1.6 + st.p);
    if (v < -0.4) continue;
    ctx.fillStyle = v > 0.6 ? '#fff8e0' : '#d9b8e8';
    ctx.fillRect(st.x, st.y, 1, 1);
    if (st.big && v > 0.75) {
      ctx.fillRect(st.x - 1, st.y, 3, 1);
      ctx.fillRect(st.x, st.y - 1, 1, 3);
    }
  }

  // clouds drift left to right at different heights and speeds
  for (let n = 0; n < 4; n++) {
    const span = W + 60;
    const x = Math.floor(((n * 97 + t * (1.4 + n * 0.5)) % span + span) % span) - 30;
    const y = Math.floor(hz * (0.16 + n * 0.11));
    CLOUD.forEach(([off, w], row) => {
      ctx.fillStyle = CLOUD_COL[row];
      const grow = n % 2 ? 4 : 0;
      ctx.fillRect(x + off - grow / 2, y + row * 2, w + grow, 2);
    });
  }

  // birds
  ctx.fillStyle = '#150c2e';
  for (let n = 0; n < 3; n++) {
    const span = W + 40;
    const x = W - Math.floor(((t * 5 + n * 11) % span + span) % span) + 20;
    const y = Math.floor(hz * 0.3) + n * 5 + Math.round(Math.sin(t * 0.7 + n) * 2);
    const up = Math.floor(t * 4 + n) % 2 === 0;
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect(x - 1, y + (up ? -1 : 1), 1, 1);
    ctx.fillRect(x + 1, y + (up ? -1 : 1), 1, 1);
    ctx.fillRect(x - 2, y + (up ? -2 : 1), 1, 1);
    ctx.fillRect(x + 2, y + (up ? -2 : 1), 1, 1);
  }

  // the sun's reflection: flickering dashes that widen toward the viewer
  for (let y = hz + 2; y < H; y += 2) {
    const k = y - hz;
    const w = Math.round(3 + k * 0.5 + Math.sin(t * 2.2 + y * 1.3) * 3);
    if (w < 1) continue;
    const dx = Math.round(Math.sin(t * 1.1 + y * 0.7) * 2);
    ctx.fillStyle = k % 6 < 2 ? '#fff0b8' : '#ffc857';
    ctx.fillRect(s.sunX - Math.floor(w / 2) + dx, y, w, 1);
  }

  for (const f of s.flies) {
    if (Math.sin(t * 2.4 + f.p) < 0.35) continue;
    ctx.fillStyle = '#e6ff8a';
    ctx.fillRect(f.x + Math.round(Math.sin(t * 0.6 + f.p) * 3), f.y + Math.round(Math.cos(t * 0.45 + f.p) * 2), 1, 1);
  }
}

export default function PixelScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;

    const root = document.documentElement;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scene: Scene | null = null;
    let raf = 0;
    let last = 0;
    let visible = true;

    const active = () => root.dataset.theme === 'pixel';
    const layout = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      const px = Math.max(3, Math.round(h / 190));
      const W = Math.ceil(w / px);
      const H = Math.ceil(h / px);
      if (scene && scene.W === W && scene.H === H) return;
      canvas.width = W;
      canvas.height = H;
      canvas.style.width = `${W * px}px`;
      canvas.style.height = `${H * px}px`;
      scene = build(ctx, W, H);
      frame(ctx, scene, performance.now() / 1000);
    };
    const tick = (now: number) => {
      raf = 0;
      if (!active() || !visible || document.hidden) return;
      if (now - last > 100 && scene) {
        last = now;
        frame(ctx, scene, now / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      if (!active()) return;
      layout();
      if (!still && !raf) raf = requestAnimationFrame(tick);
    };

    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    const ro = new ResizeObserver(sync);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(host);
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      mo.disconnect();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="px" />;
}
