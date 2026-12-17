import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { bus } from "../lib/bus";
import { getHeartGeo } from "./Decor";
import { makeHeartTexture, makeSoftDotTexture } from "./helpers";

/* ====================== Reindeer ====================== */
function Reindeer({ lead = false, phase = 0 }: { lead?: boolean; phase?: number }) {
  const root = useRef<THREE.Group>(null);
  const legs = useRef<THREE.Group[]>([]);
  const head = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 9 + phase;
    legs.current.forEach((l, i) => {
      if (l) l.rotation.z = Math.sin(t + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.8 : 0)) * 0.75;
    });
    if (root.current) root.current.position.y = Math.sin(t * 1) * 0.05;
    if (head.current) head.current.rotation.z = Math.sin(t * 0.5) * 0.08;
  });

  const fur = "#9a6234";
  const legPos: [number, number, number][] = [
    [0.32, -0.1, 0.13],
    [0.32, -0.1, -0.13],
    [-0.32, -0.1, 0.13],
    [-0.32, -0.1, -0.13],
  ];

  return (
    <group ref={root}>
      {/* body */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.22, 0.75, 6, 14]} />
        <meshStandardMaterial color={fur} roughness={0.85} />
      </mesh>
      {/* chest patch */}
      <mesh position={[0.35, -0.05, 0]} scale={[1, 1, 1]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color="#f1dcc0" roughness={0.9} />
      </mesh>
      {/* neck */}
      <mesh position={[0.57, 0.3, 0]} rotation={[0, 0, -0.75]}>
        <capsuleGeometry args={[0.12, 0.28, 4, 10]} />
        <meshStandardMaterial color={fur} roughness={0.85} />
      </mesh>
      <group ref={head} position={[0.78, 0.55, 0]}>
        <mesh scale={[1.15, 0.9, 0.9]}>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshStandardMaterial color={fur} roughness={0.85} />
        </mesh>
        <mesh position={[0.17, -0.04, 0]} scale={[1.1, 0.8, 0.8]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#c99a68" roughness={0.9} />
        </mesh>
        <mesh position={[0.27, -0.02, 0]}>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial
            color={lead ? "#ff1744" : "#2a1a14"}
            emissive={lead ? "#ff1744" : "#000"}
            emissiveIntensity={lead ? 2.4 : 0}
          />
        </mesh>
        {lead && <pointLight color="#ff3355" intensity={2.5} distance={3} position={[0.35, 0, 0]} />}
        {[0.08, -0.08].map((z) => (
          <mesh key={z} position={[0.1, 0.05, z * 1.1]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#120a08" />
          </mesh>
        ))}
        {/* ears */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[-0.05, 0.14, s * 0.15]} rotation={[s * 0.9, 0, 0.3]}>
            <coneGeometry args={[0.05, 0.16, 8]} />
            <meshStandardMaterial color={fur} />
          </mesh>
        ))}
        {/* antlers */}
        {[1, -1].map((s) => (
          <group key={s} position={[-0.02, 0.15, s * 0.07]} rotation={[s * 0.35, 0, 0.25]}>
            <mesh position={[0, 0.17, 0]}>
              <cylinderGeometry args={[0.012, 0.02, 0.34, 6]} />
              <meshStandardMaterial color="#e6caa0" />
            </mesh>
            <mesh position={[0.07, 0.2, 0]} rotation={[0, 0, -0.9]}>
              <cylinderGeometry args={[0.008, 0.014, 0.18, 6]} />
              <meshStandardMaterial color="#e6caa0" />
            </mesh>
            <mesh position={[-0.05, 0.3, 0]} rotation={[0, 0, 0.8]}>
              <cylinderGeometry args={[0.008, 0.012, 0.16, 6]} />
              <meshStandardMaterial color="#e6caa0" />
            </mesh>
          </group>
        ))}
      </group>
      {/* legs */}
      {legPos.map((p, i) => (
        <group
          key={i}
          position={p}
          ref={(el) => {
            if (el) legs.current[i] = el;
          }}
        >
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.045, 0.032, 0.5, 8]} />
            <meshStandardMaterial color="#7d4b25" roughness={0.9} />
          </mesh>
          <mesh position={[0.01, -0.5, 0]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#2a1a14" />
          </mesh>
        </group>
      ))}
      {/* tail */}
      <mesh position={[-0.55, 0.14, 0]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      {/* harness + bell */}
      <mesh position={[0.18, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.23, 0.028, 8, 20]} />
        <meshStandardMaterial color="#e11d48" />
      </mesh>
      <mesh position={[0.18, -0.24, 0]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color="#ffd36e" metalness={0.9} roughness={0.2} emissive="#ffb400" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

/* ====================== Sleigh + Santa ====================== */
function Rope({ x1, x2, y, z }: { x1: number; x2: number; y: number; z: number }) {
  return (
    <mesh position={[(x1 + x2) / 2, y, z]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, x2 - x1, 6]} />
      <meshStandardMaterial color="#ffd36e" metalness={0.8} roughness={0.3} emissive="#ffb400" emissiveIntensity={0.3} />
    </mesh>
  );
}

function SantaAndSleigh({ arm, heart }: { arm: React.RefObject<THREE.Group | null>; heart: React.RefObject<THREE.Mesh | null> }) {
  const red = "#d90f3c";
  const gold = { color: "#ffd36e", metalness: 0.85, roughness: 0.25 } as const;
  return (
    <group>
      {/* floor, sides, back, dash */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.7, 0.12, 0.8]} />
        <meshStandardMaterial color="#7a0a26" roughness={0.6} />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[0, 0.27, s * 0.4]}>
            <boxGeometry args={[1.7, 0.42, 0.07]} />
            <meshStandardMaterial color={red} roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.5, s * 0.4]}>
            <boxGeometry args={[1.74, 0.06, 0.1]} />
            <meshStandardMaterial {...gold} />
          </mesh>
          {/* runner + posts */}
          <mesh position={[0, -0.17, s * 0.32]}>
            <boxGeometry args={[2.1, 0.07, 0.07]} />
            <meshStandardMaterial {...gold} />
          </mesh>
          {[-0.6, 0.6].map((x) => (
            <mesh key={x} position={[x, -0.06, s * 0.32]}>
              <boxGeometry args={[0.06, 0.22, 0.06]} />
              <meshStandardMaterial {...gold} />
            </mesh>
          ))}
          <mesh position={[1.05, 0.13, s * 0.32]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.3, 0.036, 8, 16, Math.PI / 2]} />
            <meshStandardMaterial {...gold} />
          </mesh>
          <mesh position={[-1.05, 0.13, s * 0.32]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.3, 0.036, 8, 16, Math.PI / 2]} />
            <meshStandardMaterial {...gold} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.85, 0.42, 0]}>
        <boxGeometry args={[0.1, 0.8, 0.84]} />
        <meshStandardMaterial color={red} roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0.82, 0.3, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.1, 0.55, 0.84]} />
        <meshStandardMaterial color={red} roughness={0.35} metalness={0.2} />
      </mesh>

      {/* Santa */}
      <group position={[0.05, 0, 0]}>
        <mesh position={[0, 0.52, 0]} scale={[1, 1.1, 1]}>
          <sphereGeometry args={[0.33, 20, 20]} />
          <meshStandardMaterial color="#e11d48" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.33, 0.04, 8, 24]} />
          <meshStandardMaterial color="#1a1013" />
        </mesh>
        <mesh position={[0.33, 0.5, 0]}>
          <boxGeometry args={[0.04, 0.11, 0.12]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        {/* head */}
        <mesh position={[0.03, 1.02, 0]}>
          <sphereGeometry args={[0.2, 20, 20]} />
          <meshStandardMaterial color="#ffcfb0" roughness={0.6} />
        </mesh>
        <mesh position={[0.1, 0.9, 0]} scale={[1, 0.95, 1.05]}>
          <sphereGeometry args={[0.19, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={1} />
        </mesh>
        <mesh position={[0.22, 1.02, 0]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#ff8fa8" />
        </mesh>
        {[0.075, -0.075].map((z) => (
          <mesh key={z} position={[0.19, 1.09, z]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        ))}
        {/* hat */}
        <mesh position={[0.02, 1.15, 0]} rotation={[0, 0, 0.1]}>
          <torusGeometry args={[0.19, 0.06, 8, 20]} />
          <meshStandardMaterial color="#fff" roughness={1} />
        </mesh>
        <mesh position={[-0.07, 1.4, 0]} rotation={[0, 0, 0.45]}>
          <coneGeometry args={[0.2, 0.55, 16]} />
          <meshStandardMaterial color="#e11d48" roughness={0.7} />
        </mesh>
        <mesh position={[-0.24, 1.6, 0]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#fff" roughness={1} />
        </mesh>
        {/* arms */}
        <group ref={arm} position={[0.02, 0.72, 0.31]}>
          <mesh position={[0, 0.2, 0.03]} rotation={[0.2, 0, 0]}>
            <capsuleGeometry args={[0.065, 0.28, 4, 8]} />
            <meshStandardMaterial color="#e11d48" />
          </mesh>
          <mesh position={[0, 0.43, 0.06]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color="#fff" />
          </mesh>
        </group>
        <mesh position={[0.25, 0.58, -0.3]} rotation={[0.2, 0, -1.0]}>
          <capsuleGeometry args={[0.065, 0.28, 4, 8]} />
          <meshStandardMaterial color="#e11d48" />
        </mesh>
      </group>

      {/* sack of gifts */}
      <mesh position={[-0.55, 0.42, 0]} scale={[1, 1.1, 1]}>
        <sphereGeometry args={[0.36, 18, 18]} />
        <meshStandardMaterial color="#9a6a3a" roughness={1} />
      </mesh>
      <mesh position={[-0.52, 0.8, 0.1]} rotation={[0.2, 0.4, 0.2]}>
        <boxGeometry args={[0.24, 0.24, 0.24]} />
        <meshStandardMaterial color="#ff4d8d" roughness={0.4} />
      </mesh>
      <mesh position={[-0.62, 0.78, -0.12]} rotation={[0.1, -0.5, 0]}>
        <boxGeometry args={[0.2, 0.2, 0.2]} />
        <meshStandardMaterial color="#ffd36e" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* glowing love heart */}
      <mesh ref={heart} geometry={getHeartGeo()} position={[-0.45, 1.65, 0]} scale={0.3}>
        <meshStandardMaterial color="#ff2d6f" emissive="#ff1259" emissiveIntensity={1.6} roughness={0.2} />
      </mesh>
      <pointLight position={[-0.4, 1.5, 0.4]} color="#ff5c9a" intensity={5} distance={7} />

      {/* ropes */}
      <Rope x1={1.0} x2={3.9} y={0.45} z={0.28} />
      <Rope x1={1.0} x2={3.9} y={0.45} z={-0.28} />
      <Rope x1={3.8} x2={5.3} y={0.45} z={0} />

      {/* reindeer team */}
      {[
        { x: 2.5, z: 0.3, ph: 0 },
        { x: 2.5, z: -0.3, ph: 1.5 },
        { x: 4.0, z: 0.3, ph: 3 },
        { x: 4.0, z: -0.3, ph: 4.4 },
      ].map((r, i) => (
        <group key={i} position={[r.x, 0.5, r.z]}>
          <Reindeer phase={r.ph} />
        </group>
      ))}
      <group position={[5.5, 0.55, 0]}>
        <Reindeer lead phase={2.2} />
      </group>
    </group>
  );
}

/* ====================== Sparkle / heart trail ====================== */
function Trail({
  target,
  texture,
  colors,
  size,
  rate,
  life = 1.8,
  gravity = 0.4,
}: {
  target: React.RefObject<THREE.Group | null>;
  texture: THREE.Texture;
  colors: string[];
  size: number;
  rate: number;
  life?: number;
  gravity?: number;
}) {
  const N = 160;
  const pts = useRef<THREE.Points>(null);
  const store = useMemo(() => {
    const palette = colors.map((c) => new THREE.Color(c));
    return {
      pos: new Float32Array(N * 3).fill(-9999),
      col: new Float32Array(N * 3),
      base: new Float32Array(N * 3),
      vel: new Float32Array(N * 3),
      life: new Float32Array(N),
      palette,
      cursor: 0,
      acc: 0,
      tmp: new THREE.Vector3(),
    };
  }, [colors]);

  useFrame((_, dt) => {
    const g = target.current;
    const p = pts.current;
    if (!p) return;
    const d = Math.min(dt, 0.05);
    const s = store;

    if (g && g.visible) {
      s.acc += d * rate;
      while (s.acc >= 1) {
        s.acc -= 1;
        const i = s.cursor++ % N;
        g.updateMatrixWorld();
        s.tmp.set(-1.1 + Math.random() * 0.4, 0.3 + Math.random() * 0.6, (Math.random() - 0.5) * 0.7);
        g.localToWorld(s.tmp);
        s.pos[i * 3] = s.tmp.x;
        s.pos[i * 3 + 1] = s.tmp.y;
        s.pos[i * 3 + 2] = s.tmp.z;
        s.vel[i * 3] = (Math.random() - 0.5) * 0.6;
        s.vel[i * 3 + 1] = (Math.random() - 0.3) * 0.5;
        s.vel[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
        s.life[i] = life * (0.6 + Math.random() * 0.4);
        const c = s.palette[Math.floor(Math.random() * s.palette.length)];
        s.base[i * 3] = c.r;
        s.base[i * 3 + 1] = c.g;
        s.base[i * 3 + 2] = c.b;
      }
    }

    for (let i = 0; i < N; i++) {
      if (s.life[i] <= 0) {
        s.col[i * 3] = s.col[i * 3 + 1] = s.col[i * 3 + 2] = 0;
        continue;
      }
      s.life[i] -= d;
      s.pos[i * 3] += s.vel[i * 3] * d;
      s.pos[i * 3 + 1] += s.vel[i * 3 + 1] * d;
      s.pos[i * 3 + 2] += s.vel[i * 3 + 2] * d;
      s.vel[i * 3 + 1] -= gravity * d;
      const f = Math.max(0, Math.min(1, s.life[i] / life));
      s.col[i * 3] = s.base[i * 3] * f;
      s.col[i * 3 + 1] = s.base[i * 3 + 1] * f;
      s.col[i * 3 + 2] = s.base[i * 3 + 2] * f;
    }
    p.geometry.attributes.position.needsUpdate = true;
    p.geometry.attributes.color.needsUpdate = true;
  });

  return (
    <points ref={pts} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[store.pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[store.col, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={size}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/* ====================== Flight controller ====================== */
const GOLD = ["#ffd36e", "#fff2b8", "#ffffff"];
const PINK = ["#ff4d8d", "#ff7aae", "#ff2d6f"];

export default function SantaSleigh() {
  const root = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const heart = useRef<THREE.Mesh>(null);
  const { camera, size } = useThree();
  const dot = useMemo(() => makeSoftDotTexture(), []);
  const heartTex = useMemo(() => makeHeartTexture(), []);
  const goldColors = useMemo(() => GOLD, []);
  const pinkColors = useMemo(() => PINK, []);

  const st = useRef({
    p: 1,
    dir: 1,
    wait: 1.2,
    z: -6,
    y: 6,
    sc: 0.75,
    speed: 1 / 18,
    calls: 0,
  });

  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    const s = st.current;
    const d = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;

    if (bus.sleighCalls !== s.calls) {
      s.calls = bus.sleighCalls;
      s.p = 0;
      s.dir = -s.dir;
      s.z = 1.5;
      s.y = 4.2;
      s.sc = 1.0;
      s.speed = 1 / 9;
    } else if (s.p >= 1) {
      g.visible = false;
      s.wait -= d;
      if (s.wait > 0) return;
      s.p = 0;
      s.dir = -s.dir;
      s.z = -10 + Math.random() * 5;
      s.y = 5.5 + Math.random() * 3.5;
      s.sc = 0.75;
      s.speed = 1 / (17 + Math.random() * 5);
    }

    s.p += d * s.speed;
    if (s.p >= 1) {
      s.p = 1;
      s.wait = 3 + Math.random() * 3;
      g.visible = false;
      return;
    }

    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const dist = Math.max(4, persp.position.z - s.z);
    const halfW = Math.tan(THREE.MathUtils.degToRad(persp.fov / 2)) * dist * aspect + 7.5 * s.sc;
    const x = s.dir * (-halfW + 2 * halfW * s.p);
    const y = s.y + Math.sin(s.p * Math.PI * 3) * 0.6 + Math.sin(t * 1.7) * 0.12;

    g.visible = true;
    g.position.set(x, y, s.z);
    g.scale.setScalar(s.sc);
    g.rotation.y = s.dir === 1 ? 0 : Math.PI;
    g.rotation.z = Math.cos(s.p * Math.PI * 3) * 0.07;

    if (arm.current) arm.current.rotation.z = 0.2 + Math.sin(t * 5) * 0.35;
    if (heart.current) {
      heart.current.rotation.y = t * 1.5;
      heart.current.scale.setScalar(0.3 * (1 + Math.max(0, Math.sin(t * 4)) * 0.15));
    }
  });

  return (
    <>
      <group ref={root} visible={false}>
        <SantaAndSleigh arm={arm} heart={heart} />
      </group>
      <Trail target={root} texture={dot} colors={goldColors} size={0.55} rate={55} />
      <Trail target={root} texture={heartTex} colors={pinkColors} size={0.7} rate={9} life={2.6} gravity={0.15} />
    </>
  );
}
