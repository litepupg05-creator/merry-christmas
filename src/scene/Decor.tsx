import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { makeHeartGeometry, makeStarGeometry } from "./helpers";

/* ---------------- Shared geometries ---------------- */
let _heart: THREE.BufferGeometry | null = null;
export const getHeartGeo = () => (_heart ??= makeHeartGeometry());

/* ---------------- Christmas tree ---------------- */
const ORN_COLORS = ["#ff2d6f", "#ffd36e", "#ff8fb8", "#ffffff", "#c9184a"];

export function Tree({
  position,
  scale = 1,
  seed = 1,
  glow = false,
}: {
  position: [number, number, number];
  scale?: number;
  seed?: number;
  glow?: boolean;
}) {
  const bulbs = useRef<THREE.Group>(null);
  const star = useRef<THREE.Mesh>(null);
  const starGeo = useMemo(() => makeStarGeometry(0.55, 0.24), []);

  const tiers = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        r: 1.6 - i * 0.3,
        h: 1.45,
        y: 1.0 + i * 0.85,
      })),
    []
  );

  const items = useMemo(() => {
    let s = seed * 9301;
    const rnd = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    const place = () => {
      const t = tiers[Math.floor(rnd() * tiers.length)];
      const f = 0.12 + rnd() * 0.7;
      const a = rnd() * Math.PI * 2;
      const r = t.r * (1 - f) * 1.03;
      return [Math.cos(a) * r, t.y - t.h / 2 + f * t.h, Math.sin(a) * r] as [number, number, number];
    };
    return {
      orn: Array.from({ length: 22 }, () => ({
        p: place(),
        c: ORN_COLORS[Math.floor(rnd() * ORN_COLORS.length)],
        s: 0.07 + rnd() * 0.05,
      })),
      lights: Array.from({ length: 24 }, () => ({ p: place(), ph: rnd() * 6 })),
    };
  }, [seed, tiers]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    bulbs.current?.children.forEach((m, i) => {
      const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.2 + Math.sin(t * 3 + items.lights[i].ph * 3) * 1.1;
    });
    if (star.current) {
      star.current.rotation.y = t * 0.9;
      star.current.scale.setScalar(1 + Math.sin(t * 3 + seed) * 0.06);
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* trunk */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.25, 0.32, 0.8, 12]} />
        <meshStandardMaterial color="#5a3420" roughness={0.9} />
      </mesh>
      {tiers.map((t, i) => (
        <group key={i}>
          <mesh position={[0, t.y, 0]}>
            <coneGeometry args={[t.r, t.h, 24]} />
            <meshStandardMaterial color={i % 2 ? "#14633f" : "#1b7a4b"} roughness={0.85} />
          </mesh>
          {/* snow cap */}
          <mesh position={[0, t.y + t.h * 0.2, 0]}>
            <coneGeometry args={[t.r * 0.66, t.h * 0.6, 24]} />
            <meshStandardMaterial color="#f4f8ff" roughness={1} />
          </mesh>
        </group>
      ))}
      {items.orn.map((o, i) => (
        <mesh key={i} position={o.p} scale={o.s}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={o.c} metalness={0.7} roughness={0.15} emissive={o.c} emissiveIntensity={0.25} />
        </mesh>
      ))}
      <group ref={bulbs}>
        {items.lights.map((l, i) => (
          <mesh key={i} position={l.p} scale={0.05}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial
              color="#fff4c2"
              emissive={i % 3 === 0 ? "#ff5c9a" : i % 3 === 1 ? "#ffd36e" : "#9ad7ff"}
              emissiveIntensity={1.5}
            />
          </mesh>
        ))}
      </group>
      {/* star */}
      <mesh ref={star} geometry={starGeo} position={[0, 1.0 + 4 * 0.85 + 0.95, 0]}>
        <meshStandardMaterial color="#ffd36e" emissive="#ffb400" emissiveIntensity={1.6} metalness={0.6} roughness={0.2} />
      </mesh>
      {glow && <pointLight position={[0, 4.6, 0.8]} color="#ffb870" intensity={9} distance={9} />}
    </group>
  );
}

/* ---------------- Gift box ---------------- */
export function Gift({
  position,
  color = "#ff2d6f",
  ribbon = "#ffd36e",
  size = 0.6,
  rotY = 0,
}: {
  position: [number, number, number];
  color?: string;
  ribbon?: string;
  size?: number;
  rotY?: number;
}) {
  return (
    <group position={[position[0], position[1] + size / 2, position[2]]} rotation={[0, rotY, 0]}>
      <mesh>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.15} />
      </mesh>
      <mesh>
        <boxGeometry args={[size * 1.02, size * 1.02, size * 0.16]} />
        <meshStandardMaterial color={ribbon} metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh>
        <boxGeometry args={[size * 0.16, size * 1.02, size * 1.02]} />
        <meshStandardMaterial color={ribbon} metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0, size * 0.58, 0]} rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[size * 0.16, size * 0.05, 8, 16]} />
        <meshStandardMaterial color={ribbon} metalness={0.6} roughness={0.25} />
      </mesh>
    </group>
  );
}

/* ---------------- Floating 3D heart ---------------- */
export function Heart3D({
  position,
  scale = 1,
  color = "#ff2d6f",
  speed = 1,
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
  speed?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const t = state.clock.elapsedTime * speed;
    m.rotation.y = Math.sin(t * 0.8) * 0.9;
    const beat = 1 + Math.max(0, Math.sin(t * 3.2)) * 0.07;
    m.scale.setScalar(scale * beat);
  });
  return (
    <Float speed={1.6 * speed} rotationIntensity={0.25} floatIntensity={1.4}>
      <mesh ref={ref} geometry={getHeartGeo()} position={position} scale={scale}>
        <meshPhysicalMaterial
          color={color}
          roughness={0.22}
          metalness={0.15}
          clearcoat={1}
          clearcoatRoughness={0.1}
          emissive={color}
          emissiveIntensity={0.45}
        />
      </mesh>
    </Float>
  );
}

/* ---------------- Cute snowman ---------------- */
export function Snowman({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const head = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (head.current) head.current.rotation.z = Math.sin(s.clock.elapsedTime * 1.4) * 0.06;
  });
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.75, 24, 24]} />
        <meshStandardMaterial color="#fafcff" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshStandardMaterial color="#fafcff" roughness={0.9} />
      </mesh>
      <group ref={head} position={[0, 2.5, 0]}>
        <mesh>
          <sphereGeometry args={[0.4, 24, 24]} />
          <meshStandardMaterial color="#fafcff" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.4, 12]} />
          <meshStandardMaterial color="#ff8a3d" />
        </mesh>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, 0.1, 0.35]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        ))}
        {/* hat */}
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.06, 20]} />
          <meshStandardMaterial color="#c9184a" />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <coneGeometry args={[0.32, 0.5, 20]} />
          <meshStandardMaterial color="#e11d58" />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial color="#fff" />
        </mesh>
      </group>
      {/* scarf */}
      <mesh position={[0, 2.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.1, 10, 24]} />
        <meshStandardMaterial color="#ff4d8d" />
      </mesh>
      {[0.5, 1.0, 1.55].map((y, i) => (
        <mesh key={i} position={[0, y, 0.5 + (i === 2 ? 0.03 : 0.2)]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      ))}
    </group>
  );
}
