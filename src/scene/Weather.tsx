import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeFlakeGeometry, makeSoftDotTexture } from "./helpers";
import { bus } from "../lib/bus";

/* ---------------- Sky gradient dome ---------------- */
export function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color("#07051f") },
          mid: { value: new THREE.Color("#3a1458") },
          bottom: { value: new THREE.Color("#c2457f") },
        },
        vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 bottom;
          void main(){
            float h = normalize(vP).y;
            vec3 c = mix(bottom, mid, smoothstep(-0.05, 0.28, h));
            c = mix(c, top, smoothstep(0.25, 0.85, h));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    []
  );
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[120, 32, 20]} />
    </mesh>
  );
}

/* ---------------- Moon with glow ---------------- */
export function Moon() {
  const glow = useMemo(() => makeSoftDotTexture(), []);
  return (
    <group position={[-14, 15, -55]}>
      <mesh>
        <sphereGeometry args={[4.2, 48, 48]} />
        <meshBasicMaterial color="#fff3d1" fog={false} toneMapped={false} />
      </mesh>
      {/* craters */}
      {[
        [-1.2, 0.8, 4.0, 0.7],
        [1.4, -0.9, 3.93, 0.9],
        [0.4, 1.9, 3.79, 0.45],
        [-1.8, -1.6, 3.52, 0.55],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <circleGeometry args={[r, 24]} />
          <meshBasicMaterial color="#f1dcae" fog={false} toneMapped={false} transparent opacity={0.7} />
        </mesh>
      ))}
      <sprite scale={[26, 26, 1]} position={[0, 0, -1]}>
        <spriteMaterial map={glow} color="#ffd6ef" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
    </group>
  );
}

/* ---------------- Snowy ground & hills ---------------- */
export function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
        <circleGeometry args={[90, 64]} />
        <meshStandardMaterial color="#e9eeff" roughness={0.95} />
      </mesh>
      {[
        [-22, -1.6, -22, 16, 3.2, 9],
        [20, -1.8, -26, 18, 3.8, 10],
        [0, -2.2, -36, 30, 5, 12],
        [-6, -1.4, -14, 11, 1.8, 5],
        [14, -1.5, -12, 10, 1.6, 5],
      ].map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={i} position={[x, y, z]} scale={[sx, sy, sz]}>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color="#f3f6ff" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------- Fine snow (points) ---------------- */
export function Snow({ count = 2400 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const tex = useMemo(() => makeSoftDotTexture(), []);
  const { positions, speeds, phases } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 70;
      p[i * 3 + 1] = Math.random() * 30;
      p[i * 3 + 2] = -35 + Math.random() * 55;
      s[i] = 0.5 + Math.random() * 1.2;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: p, speeds: s, phases: ph };
  }, [count]);

  useFrame((state, dt) => {
    const pts = ref.current;
    if (!pts) return;
    const arr = pts.geometry.attributes.position.array as Float32Array;
    const t = state.clock.elapsedTime;
    const d = Math.min(dt, 0.05);
    const wind = 0.35 + bus.mouse.x * 0.5;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      arr[ix + 1] -= speeds[i] * d;
      arr[ix] += (Math.sin(t * 0.6 + phases[i]) * 0.4 + wind) * d;
      if (arr[ix + 1] < 0) {
        arr[ix + 1] = 30;
        arr[ix] = (Math.random() - 0.5) * 70;
      }
      if (arr[ix] > 35) arr[ix] = -35;
      if (arr[ix] < -35) arr[ix] = 35;
    }
    pts.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={tex}
        size={0.28}
        color="#ffffff"
        transparent
        opacity={0.95}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/* ---------------- Big 3D snowflakes ---------------- */
export function Flakes({ count = 34 }: { count?: number }) {
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => makeFlakeGeometry(), []);
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 34,
        y: Math.random() * 22,
        z: -12 + Math.random() * 20,
        s: 0.12 + Math.random() * 0.34,
        v: 0.35 + Math.random() * 0.7,
        rx: (Math.random() - 0.5) * 1.4,
        ry: (Math.random() - 0.5) * 1.4,
        rz: (Math.random() - 0.5) * 1.0,
        ph: Math.random() * 6.28,
      })),
    [count]
  );

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const d = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    g.children.forEach((child, i) => {
      const f = data[i];
      f.y -= f.v * d;
      if (f.y < -0.5) {
        f.y = 22;
        f.x = (Math.random() - 0.5) * 34;
      }
      child.position.set(f.x + Math.sin(t * 0.5 + f.ph) * 0.9, f.y, f.z);
      child.rotation.x += f.rx * d;
      child.rotation.y += f.ry * d;
      child.rotation.z += f.rz * d;
    });
  });

  return (
    <group ref={group}>
      {data.map((f, i) => (
        <mesh key={i} geometry={geo} scale={f.s} position={[f.x, f.y, f.z]}>
          <meshStandardMaterial
            color="#ffffff"
            emissive="#a9d4ff"
            emissiveIntensity={0.55}
            roughness={0.25}
            metalness={0.2}
            transparent
            opacity={0.92}
          />
        </mesh>
      ))}
    </group>
  );
}
