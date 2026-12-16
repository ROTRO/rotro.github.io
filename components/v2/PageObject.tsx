'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import SceneEnv from './SceneEnv';

export type ObjectKind = 'knot' | 'rings' | 'cubes' | 'orb';

/**
 * One glossy hero object per page, chosen by `kind`. Every object eases
 * toward the pointer, keeps a slow idle spin, and turns with page scroll so
 * it never sits dead. Reduced motion renders a single still frame.
 */

function useMaterials() {
  return useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const make = (color: string) =>
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08 });
    return {
      accent: make(css.getPropertyValue('--accent').trim() || '#1f33f5'),
      ink: make(dark ? '#2b2e3a' : '#15161d'),
      light: make(dark ? '#e4e6ef' : '#c9cffc'),
    };
  }, []);
}

function seeded(i: number) {
  const x = Math.sin(i * 63.7 + 1.3) * 43758.5453;
  return x - Math.floor(x);
}

function Rig({ kind, animate, pointer }: { kind: ObjectKind; animate: boolean; pointer: React.MutableRefObject<THREE.Vector2> }) {
  const mats = useMaterials();
  const root = useRef<THREE.Group>(null);
  const parts = useRef<(THREE.Object3D | null)[]>([]);
  const { viewport, invalidate } = useThree();
  const size = Math.min(viewport.width, viewport.height) * (kind === 'knot' ? 0.26 : 0.34);

  const geo = useMemo(() => {
    switch (kind) {
      case 'knot':
        return [new THREE.TorusKnotGeometry(1, 0.34, 240, 36, 2, 3)];
      case 'rings':
        return [new THREE.TorusGeometry(1.15, 0.12, 40, 120), new THREE.TorusGeometry(0.85, 0.12, 40, 120), new THREE.TorusGeometry(0.55, 0.12, 40, 120), new THREE.SphereGeometry(0.24, 40, 28)];
      case 'cubes':
        return Array.from({ length: 7 }, () => new RoundedBoxGeometry(1, 1, 1, 6, 0.14));
      case 'orb':
        return [new THREE.SphereGeometry(1, 64, 48), new THREE.SphereGeometry(0.2, 32, 24), new THREE.SphereGeometry(0.15, 32, 24), new THREE.SphereGeometry(0.11, 32, 24)];
    }
  }, [kind]);
  useEffect(() => () => geo.forEach((g) => g.dispose()), [geo]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  const tones: (keyof typeof mats)[] =
    kind === 'knot' ? ['accent'] : kind === 'rings' ? ['accent', 'ink', 'light', 'accent'] : kind === 'cubes' ? ['accent', 'ink', 'light', 'accent', 'light', 'ink', 'accent'] : ['accent', 'ink', 'light', 'ink'];

  const spin = useRef({ x: 0, y: 0 });
  const apply = (t: number, dt: number) => {
    const g = root.current;
    if (!g) return;
    const scroll = window.scrollY * 0.0016;
    spin.current.x = THREE.MathUtils.damp(spin.current.x, -pointer.current.y * 0.55, 3, dt);
    spin.current.y = THREE.MathUtils.damp(spin.current.y, pointer.current.x * 0.8, 3, dt);
    g.rotation.set(spin.current.x + scroll * 0.6, spin.current.y + t * 0.22 + scroll, 0);

    parts.current.forEach((m, i) => {
      if (!m) return;
      if (kind === 'rings') {
        if (i < 3) m.rotation.set(t * (0.5 + i * 0.28) * (i % 2 ? -1 : 1), t * (0.35 + i * 0.22), i * 0.9);
      } else if (kind === 'cubes') {
        const a = seeded(i) * Math.PI * 2;
        const r = 0.9 + seeded(i + 9) * 0.9;
        m.position.set(Math.cos(a + t * 0.25 * (i % 2 ? 1 : -1)) * r, Math.sin(a * 1.7 + t * 0.3) * r * 0.8, Math.sin(a + t * 0.2) * 0.8);
        m.rotation.set(t * (0.4 + seeded(i + 3)), t * (0.3 + seeded(i + 5)), 0);
      } else if (kind === 'orb' && i > 0) {
        const a = t * (0.9 - i * 0.18) + i * 2.1;
        m.position.set(Math.cos(a) * (1.7 + i * 0.28), Math.sin(a * 0.8) * 0.7 * i, Math.sin(a) * (1.7 + i * 0.28));
      }
    });
  };

  useEffect(() => {
    apply(0.6, 0);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, size]);

  useFrame((state, delta) => {
    if (animate) apply(state.clock.elapsedTime, Math.min(delta, 1 / 30));
  });

  const scaleFor = (i: number) => (kind === 'cubes' ? 0.38 + seeded(i + 21) * 0.4 : 1);

  return (
    <group ref={root} scale={size}>
      {geo.map((g, i) => (
        <mesh
          key={i}
          ref={(m) => {
            parts.current[i] = m;
          }}
          geometry={g}
          material={mats[tones[i] ?? 'accent']}
          scale={scaleFor(i)}
        />
      ))}
    </group>
  );
}

export default function PageObject({ kind }: { kind: ObjectKind }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = useRef(new THREE.Vector2());
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  const [animate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    const onMove = (e: PointerEvent) => pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={wrap} className="obj3d" style={{ opacity: ready ? 1 : 0 }} aria-hidden="true">
      <Canvas
        flat
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 9], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={animate ? (inView ? 'always' : 'never') : 'demand'}
        onCreated={() => setReady(true)}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 5]} intensity={1.6} />
        <directionalLight position={[-5, -2, 3]} intensity={0.4} />
        <SceneEnv />
        <Rig kind={kind} animate={animate} pointer={pointer} />
      </Canvas>
    </div>
  );
}
