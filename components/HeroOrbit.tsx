'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';

/**
 * Hero scene: the night side of a planet seen from orbit, its surface lit by
 * city lights joined into a network of arcs, with a slowly rotating wireframe
 * neural network floating to the right of the headline.
 *
 * Everything is procedural (no texture downloads). Mounted only via HeroFx,
 * which gates on reduced-motion / coarse pointer / small screens / Save-Data;
 * the CSS `.cine__bg` planet underneath is what those visitors see.
 */

const INDIGO = '#6c7bff';
const AURORA = '#3dffc4';

/* ---------- shared GLSL noise ---------- */
const NOISE = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.03 + 11.7;
      a *= 0.5;
    }
    return v;
  }
`;

/* ---------- planet ----------
   Drawn on a viewport-filling quad as an orthographic sphere: each fragment
   inside the disc is turned into a surface normal, then rotated into the
   planet's own frame to sample land and city lights. A real perspective
   sphere this large would only ever be seen at a grazing angle, which
   flattens the lights into the horizon; this keeps them face-on. */
const earthVertex = /* glsl */ `
  varying vec2 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xy;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const earthFragment = /* glsl */ `
  uniform vec3 uIndigo;
  uniform vec3 uAurora;
  uniform float uTime;
  uniform vec2 uCenter;
  uniform float uRadius;
  uniform mat3 uRotInv;
  varying vec2 vWorld;
  ${NOISE}

  void main() {
    vec2 p = (vWorld - uCenter) / uRadius;
    float r = length(p);

    // atmosphere: a tight aurora line on the limb, falling off into indigo
    float d = max(r - 1.0, 0.0) * uRadius;
    float glow = exp(-d * 16.0) * 0.7 + exp(-d * 1.8) * 0.2;
    vec3 air = mix(uIndigo, uAurora, exp(-d * 5.0));

    if (r >= 1.0) {
      gl_FragColor = vec4(air, glow);
      return;
    }

    vec3 n = vec3(p, sqrt(1.0 - r * r));
    vec3 o = uRotInv * n;

    // continents: low-frequency fbm thresholded into land / ocean
    float h = fbm(o * 2.6 + 4.0);
    float land = smoothstep(0.44, 0.49, h);
    float coast = land * (1.0 - smoothstep(0.49, 0.57, h));

    // city lights: fine grain gathered into metropolitan clusters, land only
    float cluster = smoothstep(0.34, 0.62, fbm(o * 13.0 + 20.0));
    float grain = noise(o * 300.0);
    float fine = noise(o * 760.0);
    float cities = smoothstep(0.62, 0.95, grain) * cluster * 0.8;
    cities += smoothstep(0.78, 1.0, fine) * (0.25 + cluster) * 0.7;
    // lit corridors between clusters: thin ridges of a mid-frequency field
    float ridge = 1.0 - abs(noise(o * 34.0) * 2.0 - 1.0);
    cities += smoothstep(0.955, 1.0, ridge) * smoothstep(0.2, 0.6, cluster) * 0.45;
    cities = min(cities, 1.0) * land * (0.7 + coast * 1.0);
    cities *= 0.86 + 0.14 * sin(uTime * 1.3 + grain * 40.0);
    // foreshortening toward the limb
    cities *= smoothstep(0.0, 0.3, n.z);

    vec3 ocean = vec3(0.012, 0.018, 0.050);
    vec3 ground = vec3(0.030, 0.040, 0.105);
    vec3 col = mix(ocean, ground, land);

    // lights: white-mint cores with an indigo halo
    vec3 lightCol = mix(uIndigo, mix(uAurora, vec3(1.0), 0.35), smoothstep(0.15, 0.9, cities));
    col += lightCol * cities * 1.9;

    // limb: the atmosphere thickens toward the edge of the disc
    float rim = pow(1.0 - n.z, 4.0);
    col += mix(uIndigo, uAurora, smoothstep(0.5, 1.0, rim)) * rim * 0.6;

    // soften the silhouette into the glow outside it
    float edge = 1.0 - smoothstep(1.0 - 0.1 / uRadius, 1.0, r);
    gl_FragColor = vec4(mix(air * glow, col, edge), 1.0);
  }
`;

/* arcs + hub cities: unit-sphere geometry, rotated and flattened the same way */
const orbitalVertex = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform mat3 uRot;
  uniform vec2 uCenter;
  uniform float uRadius;
  uniform float uPx;
  uniform float uTime;
  varying float vFront;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    vec3 q = uRot * position;
    vFront = q.z;
    vColor = aColor;
    vTw = 0.75 + 0.25 * sin(uTime * 1.6 + position.x * 17.0 + position.y * 13.0);
    gl_PointSize = aSize * uPx * vTw * 3.6;
    gl_Position = projectionMatrix * viewMatrix * vec4(q.xy * uRadius + uCenter, 0.02, 1.0);
  }
`;
const arcFragment = /* glsl */ `
  uniform vec3 uAurora;
  varying float vFront;
  void main() {
    if (vFront < 0.0) discard;
    gl_FragColor = vec4(uAurora, 0.42 * smoothstep(0.0, 0.3, vFront));
  }
`;
const hubFragment = /* glsl */ `
  varying float vFront;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    if (vFront < 0.0) discard;
    float r = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.22, 0.0, r);
    float a = (core + smoothstep(0.5, 0.0, r) * 0.55) * vTw * smoothstep(0.0, 0.3, vFront);
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.7), a);
  }
`;

/* ---------- round glowing points (network nodes, stars) ---------- */
const pointVertex = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uPx;
  uniform float uTime;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vTw = 0.75 + 0.25 * sin(uTime * 1.6 + position.x * 7.0 + position.y * 5.0);
    gl_PointSize = aSize * uPx * vTw * (36.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const pointFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vTw;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.22, 0.0, r);
    float glow = smoothstep(0.5, 0.0, r) * 0.55;
    float a = (core + glow) * vTw;
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.7), a);
  }
`;

/** Deterministic PRNG so the scene looks the same on every visit. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function usePointMaterialUniforms() {
  return useMemo(
    () => ({
      uTime: { value: 0 },
      uPx: { value: Math.min(window.devicePixelRatio, 1.5) },
    }),
    []
  );
}

/* ---------- planet + city-light network ---------- */
const TILT = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.55, 0, -0.22));

function Planet() {
  const { viewport } = useThree();
  const spin = useRef(0);
  const scratch = useMemo(() => ({ m4: new THREE.Matrix4(), y: new THREE.Matrix4() }), []);

  // One uniform set shared by the surface, the arcs and the hubs so they
  // always rotate and resize together.
  const uniforms = useMemo(
    () => ({
      uIndigo: { value: new THREE.Color(INDIGO) },
      uAurora: { value: new THREE.Color(AURORA) },
      uTime: { value: 0 },
      uPx: { value: Math.min(window.devicePixelRatio, 1.5) },
      uCenter: { value: new THREE.Vector2() },
      uRadius: { value: 1 },
      uRot: { value: new THREE.Matrix3() },
      uRotInv: { value: new THREE.Matrix3() },
    }),
    []
  );

  // Hub cities scattered over the unit sphere, joined to their nearest
  // neighbours by raised great-circle arcs.
  const { arcs, hubs, hubSizes, hubColors } = useMemo(() => {
    const rand = mulberry32(7);
    const count = 260;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      pts.push(new THREE.Vector3(s * Math.cos(th), u, s * Math.sin(th)));
    }

    const SEG = 20;
    const line: number[] = [];
    const seen = new Set<string>();
    pts.forEach((a, i) => {
      const near = pts
        .map((b, j) => ({ j, d: a.distanceTo(b) }))
        .filter((x) => x.j !== i && x.d < 0.5)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3);
      near.forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        const b = pts[j];
        const lift = 0.012 + a.distanceTo(b) * 0.07;
        let prev: THREE.Vector3 | null = null;
        for (let k = 0; k <= SEG; k++) {
          const t = k / SEG;
          const p = a.clone().lerp(b, t).normalize().multiplyScalar(1.001 + Math.sin(Math.PI * t) * lift);
          if (prev) line.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
          prev = p;
        }
      });
    });

    const hubPos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const cols = new Float32Array(count * 3);
    const ca = new THREE.Color(AURORA);
    const ci = new THREE.Color(INDIGO);
    pts.forEach((p, i) => {
      hubPos.set([p.x, p.y, p.z], i * 3);
      sizes[i] = 2.4 + rand() * 3;
      const c = ca.clone().lerp(ci, rand() * 0.55);
      cols.set([c.r, c.g, c.b], i * 3);
    });

    return { arcs: new Float32Array(line), hubs: hubPos, hubSizes: sizes, hubColors: cols };
  }, []);

  // Sized from the viewport so the limb always arcs across the lower half of
  // the hero, whatever the aspect ratio.
  const radius = Math.max(viewport.width * 0.9, viewport.height * 1.3);
  uniforms.uRadius.value = radius;
  // portrait screens are mostly text, so the limb sits lower there
  const portrait = viewport.width < viewport.height;
  uniforms.uCenter.value.set(viewport.width * 0.08, -viewport.height / 2 + viewport.height * (portrait ? 0.24 : 0.41) - radius);

  useFrame((state, delta) => {
    spin.current += delta * 0.012;
    scratch.m4.copy(TILT).multiply(scratch.y.makeRotationY(spin.current));
    uniforms.uRot.value.setFromMatrix4(scratch.m4);
    uniforms.uRotInv.value.copy(uniforms.uRot.value).transpose();
    uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <>
      <mesh scale={[viewport.width, viewport.height, 1]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial vertexShader={earthVertex} fragmentShader={earthFragment} uniforms={uniforms} transparent depthWrite={false} />
      </mesh>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[arcs, 3]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={orbitalVertex}
          fragmentShader={arcFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[hubs, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[hubSizes, 1]} />
          <bufferAttribute attach="attributes-aColor" args={[hubColors, 3]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={orbitalVertex}
          fragmentShader={hubFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

/* ---------- rotating wireframe neural network ---------- */
function NeuralNet({ pointer }: { pointer: React.MutableRefObject<THREE.Vector2> }) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();
  const uniforms = usePointMaterialUniforms();

  const { nodes, sizes, nodeColors, edges, edgeColors } = useMemo(() => {
    const rand = mulberry32(21);
    const ca = new THREE.Color(AURORA);
    const ci = new THREE.Color(INDIGO);
    const pts: THREE.Vector3[] = [];
    // layered like a network: nodes sit on concentric shells
    const shells = [
      { r: 0.42, n: 8 },
      { r: 0.82, n: 22 },
      { r: 1.2, n: 38 },
    ];
    shells.forEach(({ r, n }) => {
      for (let i = 0; i < n; i++) {
        const y = 1 - ((i + 0.5) / n) * 2;
        const s = Math.sqrt(1 - y * y);
        const th = i * 2.399963 + rand() * 0.5;
        pts.push(
          new THREE.Vector3(Math.cos(th) * s, y, Math.sin(th) * s).multiplyScalar(r * (0.92 + rand() * 0.16))
        );
      }
    });

    const colorAt = (p: THREE.Vector3) => ci.clone().lerp(ca, THREE.MathUtils.clamp(p.y / 2.4 + 0.5, 0, 1));
    const nodePos = new Float32Array(pts.length * 3);
    const nodeSize = new Float32Array(pts.length);
    const nodeCol = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => {
      nodePos.set([p.x, p.y, p.z], i * 3);
      nodeSize[i] = 3.4 + rand() * 3.2;
      const c = colorAt(p);
      nodeCol.set([c.r, c.g, c.b], i * 3);
    });

    const ePos: number[] = [];
    const eCol: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) > 0.62) continue;
        const a = colorAt(pts[i]);
        const b = colorAt(pts[j]);
        ePos.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        eCol.push(a.r, a.g, a.b, b.r, b.g, b.b);
      }
    }

    return {
      nodes: nodePos,
      sizes: nodeSize,
      nodeColors: nodeCol,
      edges: new Float32Array(ePos),
      edgeColors: new Float32Array(eCol),
    };
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += delta * 0.16;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.28 + pointer.current.y * 0.25, 0.04);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, pointer.current.x * -0.18, 0.04);
    g.position.y = baseY + Math.sin(state.clock.elapsedTime * 0.5) * 0.12;
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  // right of the headline; scaled down on narrow viewports so it never crosses the copy
  // On portrait screens there is no room beside the headline, so it sits
  // smaller in the top-right corner, behind the scrim.
  const portrait = viewport.width < viewport.height;
  const scale = portrait ? viewport.width * 0.3 : Math.min(viewport.width * 0.15, viewport.height * 0.27);
  const baseX = viewport.width * (portrait ? 0.24 : 0.27);
  const baseY = viewport.height * (portrait ? 0.27 : 0.07);

  return (
    <group ref={group} position={[baseX, baseY, 1.5]} scale={scale}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[edges, 3]} />
          <bufferAttribute attach="attributes-color" args={[edgeColors, 3]} />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodes, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
          <bufferAttribute attach="attributes-aColor" args={[nodeColors, 3]} />
        </bufferGeometry>
        <shaderMaterial
          ref={mat}
          vertexShader={pointVertex}
          fragmentShader={pointFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

/* ---------- star field ---------- */
function Stars() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();
  const uniforms = usePointMaterialUniforms();

  const { pos, sizes, cols } = useMemo(() => {
    const rand = mulberry32(99);
    const n = 320;
    const p = new Float32Array(n * 3);
    const s = new Float32Array(n);
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p.set([(rand() - 0.5) * 2, (rand() - 0.5) * 2, 0], i * 3);
      s[i] = 0.5 + rand() * 1.3;
      const tint = rand();
      c.set([0.7 + tint * 0.3, 0.78 + tint * 0.2, 1], i * 3);
    }
    return { pos: p, sizes: s, cols: c };
  }, []);

  useFrame((state) => {
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime * 0.6;
  });

  return (
    <points position={[0, 0, -3]} scale={[viewport.width * 1.4, viewport.height * 1.4, 1]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aColor" args={[cols, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        vertexShader={pointVertex}
        fragmentShader={pointFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function HeroOrbit({ lite = false }: { lite?: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef(new THREE.Vector2(0, 0));
  const [running, setRunning] = useState(true);

  // Pause the render loop when the hero is off-screen or the tab is hidden.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let inView = true;
    const sync = () => setRunning(inView && !document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  // Pointer tracked on the whole hero section (the canvas is pointer-events:none).
  useEffect(() => {
    const hero = document.querySelector('.cine');
    if (!hero) return;
    const onMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      pointer.current.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        ((e.clientY - rect.top) / rect.height) * 2 - 1
      );
    };
    hero.addEventListener('pointermove', onMove as EventListener, { passive: true });
    return () => hero.removeEventListener('pointermove', onMove as EventListener);
  }, []);

  return (
    <div ref={wrapRef} className="cine__fx" aria-hidden="true">
      <Canvas
        frameloop={running ? 'always' : 'never'}
        dpr={lite ? 1 : [1, 1.5]}
        gl={{ antialias: !lite, alpha: true, powerPreference: lite ? 'default' : 'high-performance' }}
        camera={{ position: [0, 0, 10], fov: 38, near: 0.1, far: 400 }}
      >
        <Stars />
        <Planet />
        <NeuralNet pointer={pointer} />
      </Canvas>
    </div>
  );
}
