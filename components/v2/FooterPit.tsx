'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import SceneEnv from './SceneEnv';

/**
 * Spheres drop into the footer and pile up on its floor when it scrolls into
 * view; the pointer shoves them around. Small rigid-body sim: gravity, floor
 * and walls, sphere-sphere resolution, pointer push. Reduced motion shows the
 * settled pile without the fall.
 */

type Tone = 'accent' | 'ink' | 'light';

const SPEC: [number, Tone][] = [
  [1, 'accent'], [0.8, 'light'], [0.9, 'ink'], [0.65, 'accent'], [0.75, 'light'], [1.05, 'light'],
  [0.55, 'ink'], [0.7, 'accent'], [0.85, 'ink'], [0.6, 'light'], [0.95, 'accent'], [0.5, 'light'],
];

interface Body {
  r: number;
  tone: Tone;
  p: THREE.Vector3;
  v: THREE.Vector3;
}

const n = new THREE.Vector3();
const rel = new THREE.Vector3();

function seeded(i: number) {
  const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
}

function Pit({
  pointerNdc,
  active,
  animate,
}: {
  pointerNdc: React.MutableRefObject<THREE.Vector2 | null>;
  active: boolean;
  animate: boolean;
}) {
  const { viewport, camera, invalidate } = useThree();
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const unit = viewport.height * 0.105;
  const halfW = (viewport.width / 2) * 0.86;
  const floor = -viewport.height / 2 + unit * 0.9;

  const palette = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const make = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 });
    return {
      accent: make(css.getPropertyValue('--accent').trim() || '#1f33f5'),
      ink: make(dark ? '#2b2e3a' : '#15161d'),
      light: make(dark ? '#e4e6ef' : '#c9cffc'),
    };
  }, []);
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 48, 32), []);
  useEffect(
    () => () => {
      geometry.dispose();
      Object.values(palette).forEach((m) => m.dispose());
    },
    [geometry, palette],
  );

  const bodies = useMemo<Body[]>(
    () => SPEC.map(([r, tone]) => ({ r: r * unit, tone, p: new THREE.Vector3(), v: new THREE.Vector3() })),
    [unit],
  );

  const step = (dt: number, pointer: THREE.Vector3 | null) => {
    for (const b of bodies) {
      b.v.y -= viewport.height * 2.4 * dt;
      b.p.addScaledVector(b.v, dt);
      if (b.p.y - b.r < floor) {
        b.p.y = floor + b.r;
        b.v.y *= -0.3;
        b.v.x *= 0.97;
      }
      if (b.p.x - b.r < -halfW) {
        b.p.x = -halfW + b.r;
        b.v.x *= -0.4;
      }
      if (b.p.x + b.r > halfW) {
        b.p.x = halfW - b.r;
        b.v.x *= -0.4;
      }
      b.p.z -= b.p.z * Math.min(1, 4 * dt);
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const c = bodies[j];
          n.copy(c.p).sub(a.p);
          const d = n.length();
          const min = a.r + c.r;
          if (d >= min || d < 1e-5) continue;
          n.divideScalar(d);
          const push = (min - d) * 0.5;
          a.p.addScaledVector(n, -push);
          c.p.addScaledVector(n, push);
          const rv = rel.copy(c.v).sub(a.v).dot(n);
          if (rv < 0) {
            a.v.addScaledVector(n, rv * 0.6);
            c.v.addScaledVector(n, -rv * 0.6);
          }
        }
      }
      for (const b of bodies) {
        if (b.p.y - b.r < floor) b.p.y = floor + b.r;
        b.p.x = Math.min(halfW - b.r, Math.max(-halfW + b.r, b.p.x));
      }
    }
    if (!pointer) return;
    for (const b of bodies) {
      n.copy(b.p).sub(pointer);
      n.z = 0;
      const d = n.length();
      const min = b.r + unit * 0.7;
      if (d >= min || d < 1e-5) continue;
      n.divideScalar(d);
      b.v.addScaledVector(n, (min - d) * 22);
    }
  };

  const drop = (settled: boolean) => {
    bodies.forEach((b, i) => {
      b.v.set(0, 0, 0);
      b.p.set((seeded(i) - 0.5) * viewport.width * 0.8, viewport.height * (0.6 + i * 0.22), (seeded(i + 30) - 0.5) * unit);
    });
    if (settled) for (let s = 0; s < 240; s++) step(1 / 60, null);
    bodies.forEach((b, i) => meshes.current[i]?.position.copy(b.p));
    invalidate();
  };

  const dropped = useRef(false);
  useEffect(() => {
    dropped.current = false;
    if (!animate) drop(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bodies, animate]);

  const ray = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    if (!animate) return;
    if (active && !dropped.current) {
      drop(false);
      dropped.current = true;
    }
    if (!dropped.current) return;
    let pointer: THREE.Vector3 | null = null;
    if (pointerNdc.current) {
      ray.set(pointerNdc.current.x, pointerNdc.current.y, 0.5).unproject(camera).sub(camera.position).normalize();
      pointer = ray.multiplyScalar(-camera.position.z / ray.z).add(camera.position);
    }
    step(Math.min(delta, 1 / 30), pointer);
    bodies.forEach((b, i) => meshes.current[i]?.position.copy(b.p));
  });

  return (
    <group>
      {bodies.map((b, i) => (
        <mesh
          key={i}
          ref={(m) => {
            meshes.current[i] = m;
          }}
          geometry={geometry}
          material={palette[b.tone]}
          scale={b.r}
          position={[0, viewport.height * 2, 0]}
        />
      ))}
    </group>
  );
}

export default function FooterPit() {
  const wrap = useRef<HTMLDivElement>(null);
  const pointerNdc = useRef<THREE.Vector2 | null>(null);
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState(false);
  const [animate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setActive(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (e.clientY < r.top - 80 || e.clientY > r.bottom + 80) {
        pointerNdc.current = null;
        return;
      }
      const v = pointerNdc.current ?? new THREE.Vector2();
      v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      pointerNdc.current = v;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={wrap} className="foot__pit" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 9], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={animate ? (inView ? 'always' : 'never') : 'demand'}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 5]} intensity={1.5} />
        <SceneEnv />
        <Pit pointerNdc={pointerNdc} active={active} animate={animate} />
      </Canvas>
    </div>
  );
}
