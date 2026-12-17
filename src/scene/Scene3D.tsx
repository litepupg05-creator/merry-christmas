import { Suspense, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles, Stars } from "@react-three/drei";
import * as THREE from "three";
import { Flakes, Ground, Moon, Sky, Snow } from "./Weather";
import { Gift, Heart3D, Snowman, Tree } from "./Decor";
import SantaSleigh from "./Sleigh";
import { bus } from "../lib/bus";

function CameraRig() {
  const { camera, size } = useThree();
  const look = new THREE.Vector3();

  useEffect(() => {
    const move = (e: PointerEvent) => {
      bus.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      bus.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const scroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bus.scroll = max > 0 ? window.scrollY / max : 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    // pull back on narrow (portrait) screens so the whole scene stays in view
    const baseZ = 12 * Math.pow(Math.max(1, 1.25 / aspect), 0.85);
    const k = 1 - Math.pow(0.001, dt);
    const s = bus.scroll;
    const tx = bus.mouse.x * 1.6 + Math.sin(s * Math.PI * 2) * 2.4;
    const ty = 2.6 + bus.mouse.y * 0.7 + s * 1.2;
    const tz = baseZ - s * 3;
    camera.position.x += (tx - camera.position.x) * k;
    camera.position.y += (ty - camera.position.y) * k;
    camera.position.z += (tz - camera.position.z) * k;
    look.set(0, 3.6 + s * 1.5, 0);
    camera.lookAt(look);
  });
  return null;
}

export default function Scene3D() {
  const low = typeof window !== "undefined" && (window.innerWidth < 700 || bus.reduced);
  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, low ? 1.5 : 1.8]}
        camera={{ position: [0, 2.6, 12], fov: 50, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <fog attach="fog" args={["#5a1d5c", 22, 85]} />
        <Sky />
        <ambientLight intensity={0.85} color="#b8b6ff" />
        <directionalLight position={[-8, 12, 9]} intensity={1.6} color="#ffe3f0" />
        <directionalLight position={[10, 6, -6]} intensity={0.6} color="#8aa4ff" />
        <pointLight position={[0, 4, 7]} intensity={40} distance={30} color="#ff7aae" />

        <Suspense fallback={null}>
          <Stars radius={110} depth={40} count={low ? 1500 : 3500} factor={5} saturation={0.4} fade speed={1.2} />
          <Moon />
          <Ground />

          {/* trees */}
          <Tree position={[-7, 0, -2]} scale={1.25} seed={3} glow />
          <Tree position={[7.2, 0, -3]} scale={1.4} seed={7} glow />
          <Tree position={[-11.5, 0, -8]} scale={1.6} seed={11} />
          <Tree position={[12, 0, -9]} scale={1.7} seed={5} />
          <Tree position={[-3.4, 0, -11]} scale={1.2} seed={13} />
          <Tree position={[3.8, 0, -13]} scale={1.3} seed={17} />
          <Tree position={[-17, 0, -14]} scale={2} seed={19} />
          <Tree position={[18, 0, -15]} scale={2} seed={23} />

          {/* cozy details */}
          <Snowman position={[-4.4, 0, 1.6]} scale={0.8} />
          <Gift position={[-6.2, 0, 1.2]} size={0.7} color="#ff2d6f" rotY={0.3} />
          <Gift position={[-5.5, 0, 2.2]} size={0.45} color="#7c3aed" ribbon="#ffffff" rotY={-0.4} />
          <Gift position={[6.2, 0, 1.4]} size={0.8} color="#ffd36e" ribbon="#e11d48" rotY={0.5} />
          <Gift position={[7.4, 0, 2.1]} size={0.5} color="#ff8fb8" ribbon="#ffd36e" rotY={-0.2} />
          <Gift position={[5.4, 0, 2.5]} size={0.4} color="#2dd4bf" ribbon="#fff" rotY={0.9} />

          {/* floating love */}
          <Heart3D position={[-4.2, 6.8, -3]} scale={0.9} speed={1} />
          <Heart3D position={[4.6, 7.6, -4]} scale={1.2} color="#ff4d8d" speed={0.8} />
          <Heart3D position={[0.5, 9.8, -8]} scale={1.5} color="#e11d58" speed={0.7} />
          <Heart3D position={[-9, 8.4, -7]} scale={1.1} color="#ff7aae" speed={1.2} />
          <Heart3D position={[9.4, 5.2, -5]} scale={0.8} color="#ff2d6f" speed={1.1} />
          <Heart3D position={[-2, 4.4, 2]} scale={0.38} color="#ff8fb8" speed={1.4} />
          <Heart3D position={[2.8, 3.6, 3]} scale={0.32} color="#ff2d6f" speed={1.3} />
          <Heart3D position={[-12, 5, -3]} scale={0.7} color="#ff4d8d" speed={0.9} />

          <Sparkles count={low ? 60 : 140} scale={[26, 9, 14]} position={[0, 5, -3]} size={5} speed={0.35} color="#ffd6e8" opacity={0.9} />
          <Sparkles count={low ? 30 : 70} scale={[18, 6, 8]} position={[0, 3, 2]} size={3} speed={0.5} color="#ffe9a8" />

          <Snow count={low ? 1100 : 2600} />
          <Flakes count={low ? 16 : 34} />
          <SantaSleigh />
        </Suspense>

        <CameraRig />
      </Canvas>
      {/* soft vignette for readability */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(7,5,31,0.55)_100%)]" />
    </div>
  );
}
