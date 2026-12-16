'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import SceneEnv from './SceneEnv';

/**
 * Faceted gems drifting behind the game section (the game is about
 * collecting gems). One instanced mesh; each gem bobs, spins and is nudged
 * away from the pointer. Reduced motion renders a single still frame.
 */

const COUNT = 30;
const TONES = ['#0a14b8', '#0d0e14', '#2a3dff'];

function seeded(i: number) {
  const x = Math.sin(i * 91.345 + 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function Gems({ pointer, animate }: { pointer: React.MutableRefObject<THREE.Vector2>; animate: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const { viewport, invalidate } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const gems = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, i) => ({
        x: (seeded(i) - 0.5) * viewport.width * 1.05,
        y: (seeded(i + 50) - 0.5) * viewport.height * 1.05,
        z: (seeded(i + 100) - 0.5) * 3 - 0.5,
        s: (0.1 + seeded(i + 150) * 0.22) * (viewport.height / 6),
        spin: (seeded(i + 200) - 0.5) * 1.2,
        phase: seeded(i + 250) * Math.PI * 2,
        bob: 0.08 + seeded(i + 300) * 0.16,
      })),
    [viewport.width, viewport.height],
  );

  const geometry = useMemo(() => {
    const g = new THREE.OctahedronGeometry(1, 0);
    g.scale(1, 1.45, 1);
    return g;
  }, []);
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.12, metalness: 0.2, clearcoat: 1, flatShading: true }),
    [],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  const place = (t: number) => {
    const m = mesh.current;
    if (!m) return;
    const px = pointer.current.x * viewport.width * 0.5;
    const py = pointer.current.y * viewport.height * 0.5;
    const reach = viewport.height * 0.28;
    gems.forEach((g, i) => {
      let x = g.x - pointer.current.x * g.z * 0.25;
      let y = g.y + Math.sin(t * 0.6 + g.phase) * g.bob * viewport.height * 0.4;
      const dx = x - px;
      const dy = y - py;
      const d = Math.hypot(dx, dy);
      if (d < reach && d > 1e-4) {
        const f = (1 - d / reach) ** 2 * viewport.height * 0.18;
        x += (dx / d) * f;
        y += (dy / d) * f;
      }
      dummy.position.set(x, y, g.z);
      dummy.rotation.set(t * g.spin * 0.6 + g.phase, t * g.spin, 0);
      dummy.scale.setScalar(g.s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };

  useEffect(() => {
    const c = new THREE.Color();
    gems.forEach((_, i) => mesh.current?.setColorAt(i, c.set(TONES[i % TONES.length])));
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [gems]);

  useEffect(() => {
    place(0);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gems]);

  useFrame((state) => {
    if (animate) place(state.clock.elapsedTime);
  });

  return <instancedMesh ref={mesh} args={[geometry, material, COUNT]} frustumCulled={false} />;
}

export default function GemField() {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = useRef(new THREE.Vector2(10, 10));
  const [inView, setInView] = useState(false);
  const [animate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '10% 0px' });
    io.observe(el);
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.current.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={wrap} className="scene" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 9], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={animate ? (inView ? 'always' : 'never') : 'demand'}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 5]} intensity={1.4} />
        <SceneEnv />
        <Gems pointer={pointer} animate={animate} />
      </Canvas>
    </div>
  );
}
