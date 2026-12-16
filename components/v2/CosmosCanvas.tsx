'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';

/**
 * Full-screen shader universe: a lensed black hole with a swirling accretion
 * disk (Doppler-brighter on one side), a thin photon ring, quasar jets along
 * the poles, parallax star layers, and a faint nebula. `progress` (0..1,
 * driven by the pinned scroll section) zooms the camera into the hole and
 * pumps up the jets. Everything is procedural: no textures to load.
 */

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uProg;
  uniform vec2 uRes;
  uniform vec2 uPtr;
  uniform vec3 uAccent;
  uniform float uLite;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
  }

  vec3 stars(vec2 p, float scale, float seed) {
    vec2 g = p * scale;
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash(id + seed);
    vec2 off = (vec2(hash(id + seed + 1.7), hash(id + seed + 3.1)) - 0.5) * 0.7;
    float d = length(f - off);
    float size = mix(0.025, 0.09, h * h);
    float tw = 0.65 + 0.35 * sin(uTime * (1.0 + h * 4.0) + h * 40.0);
    float s = smoothstep(size, 0.0, d) * step(0.52, h) * tw;
    vec3 tint = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.95, 0.86), hash(id + 9.0));
    return tint * s * (1.0 + 3.0 * step(0.965, h));
  }

  void main() {
    vec2 uv = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float zoom = mix(1.75, 0.62, smoothstep(0.0, 1.0, uProg));
    vec2 p = (uv - vec2(0.0, 0.02) - uPtr * 0.015) * zoom;
    float r = length(p);
    float rs = 0.115;

    // light bends toward the hole: look the background up at a deflected point
    vec2 dir = p / max(r, 1e-4);
    vec2 bp = p - dir * (rs * rs * 2.4) / max(r, rs * 0.55);

    vec3 col = vec3(0.006, 0.008, 0.026);
    float neb = fbm(bp * 2.2 + uTime * 0.015) * fbm(bp * 3.4 - 5.0);
    col += uAccent * neb * 0.4 * smoothstep(1.6, 0.0, length(bp));

    vec2 sp = bp + uPtr * 0.03;
    col += stars(sp, 13.0, 1.0);
    col += stars(sp * 1.7 + 3.0, 24.0, 7.0) * 0.8;
    if (uLite < 0.5) col += stars(sp * 0.55 + 8.0, 7.0, 13.0) * 1.3;

    // photon ring: lensed light hugging the shadow, strongest above and below
    float ring = exp(-pow((r - rs * 1.2) / (rs * 0.035), 2.0));
    float vert = 0.12 + 1.3 * pow(abs(p.y) / max(r, 1e-3), 2.4);
    col += vec3(0.85, 0.93, 1.0) * ring * vert * 2.2;
    col += uAccent * exp(-pow((r - rs * 1.3) / (rs * 0.35), 2.0)) * 0.35;

    // quasar jets along the poles, knots streaming outward
    float ay = abs(p.y);
    float w = 0.006 + ay * 0.065;
    float jet = exp(-pow(p.x / w, 2.0)) * exp(-ay * 1.5) * smoothstep(rs * 0.6, rs * 1.9, ay);
    jet *= 0.55 + 0.9 * fbm(vec2(p.x * 14.0, ay * 3.2 - uTime * 2.2));
    vec3 jetCol = mix(uAccent * 2.4, vec3(0.92, 0.96, 1.0), exp(-ay * 3.0));
    col += jetCol * jet * (0.5 + 1.4 * uProg) * 1.4;

    // the shadow
    col *= smoothstep(rs * 0.98, rs * 1.03, r);

    // accretion disk: tilted band; the far half hides behind the hole
    vec2 q = vec2(p.x, p.y / 0.26);
    float rq = length(q);
    float inner = rs * 1.5;
    float outer = rs * 5.4;
    float band = smoothstep(inner, inner * 1.12, rq) * smoothstep(outer, outer * 0.55, rq);
    float ang = atan(q.y, q.x) - uTime * 0.55 / (rq / rs + 0.6);
    float tex = fbm(vec2(cos(ang), sin(ang)) * 2.6 + rq / rs * 1.4);
    float heat = clamp(1.0 - (rq - inner) / (outer - inner), 0.0, 1.0);
    float dop = 0.5 + 0.8 * (-q.x / max(rq, 1e-3));
    vec3 diskCol = mix(uAccent * 1.7, vec3(1.0, 0.97, 0.92), pow(heat, 1.6));
    vec3 disk = diskCol * (0.2 + 2.1 * tex * tex) * max(dop, 0.1) * band * 2.0;
    float hidden = (p.y > 0.0) ? smoothstep(rs * 0.98, rs * 1.03, r) : 1.0;
    col += disk * hidden;

    // overall glow, then tone-map so hot spots bloom instead of clipping
    col += uAccent * 0.05 / (r + 0.2);
    col = 1.0 - exp(-col * 1.15);
    col = pow(col, vec3(0.95));

    // soft vignette
    col *= 1.0 - 0.45 * dot(vUv - 0.5, vUv - 0.5) * 2.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Universe({
  progress,
  pointer,
  animate,
}: {
  progress: React.MutableRefObject<number>;
  pointer: React.MutableRefObject<THREE.Vector2>;
  animate: boolean;
}) {
  const { size, invalidate } = useThree();
  const mat = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(() => {
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#1f33f5';
    return {
      uTime: { value: 0 },
      uProg: { value: 0.35 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uPtr: { value: new THREE.Vector2() },
      uAccent: { value: new THREE.Color(accent).multiplyScalar(0.9) },
      uLite: { value: window.innerWidth < 768 ? 1 : 0 },
    };
  }, []);

  useEffect(() => {
    uniforms.uRes.value.set(size.width, size.height);
    invalidate();
  }, [size, uniforms, invalidate]);

  useFrame((state, delta) => {
    const u = uniforms;
    if (!animate) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uProg.value = THREE.MathUtils.damp(u.uProg.value, progress.current, 4, Math.min(delta, 1 / 30));
    u.uPtr.value.lerp(pointer.current, 0.05);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} depthTest={false} depthWrite={false} />
    </mesh>
  );
}

export default function CosmosCanvas({ progress }: { progress: React.MutableRefObject<number> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = useRef(new THREE.Vector2());
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [animate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '15% 0px' });
    io.observe(el);
    const onMove = (e: PointerEvent) => pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={wrap} className="cosmos__canvas" style={{ opacity: ready ? 1 : 0 }} aria-hidden="true">
      <Canvas
        flat
        dpr={[1, window.innerWidth < 768 ? 1 : 1.25]}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        frameloop={animate ? (inView ? 'always' : 'never') : 'demand'}
        onCreated={() => setReady(true)}
      >
        <Universe progress={progress} pointer={pointer} animate={animate} />
      </Canvas>
    </div>
  );
}
