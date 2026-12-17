import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function makeSoftDotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.35, "rgba(255,255,255,0.85)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeHeartTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.translate(64, 64);
  g.beginPath();
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    if (i === 0) g.moveTo(x * 3.2, y * 3.2 + 4);
    else g.lineTo(x * 3.2, y * 3.2 + 4);
  }
  g.closePath();
  g.shadowColor = "#ff2d75";
  g.shadowBlur = 16;
  g.fillStyle = "#ffffff";
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeHeartShape(scale = 1) {
  const s = new THREE.Shape();
  const N = 72;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2;
    const x = (16 * Math.pow(Math.sin(t), 3)) / 17;
    const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17;
    if (i === 0) s.moveTo(x * scale, y * scale);
    else s.lineTo(x * scale, y * scale);
  }
  return s;
}

export function makeHeartGeometry() {
  const geo = new THREE.ExtrudeGeometry(makeHeartShape(1), {
    depth: 0.35,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.12,
    bevelSegments: 8,
    curveSegments: 40,
  });
  geo.center();
  return geo;
}

export function makeStarGeometry(outer = 0.5, inner = 0.22) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

/** A six-armed, branched snowflake merged into a single geometry. */
export function makeFlakeGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 6; k++) {
    const arm: THREE.BufferGeometry[] = [];
    const main = new THREE.BoxGeometry(0.1, 1, 0.06);
    main.translate(0, 0.5, 0);
    arm.push(main);
    for (const b of [0.42, 0.72]) {
      for (const side of [-1, 1]) {
        const br = new THREE.BoxGeometry(0.07, b === 0.42 ? 0.42 : 0.3, 0.05);
        br.translate(0, (b === 0.42 ? 0.42 : 0.3) / 2, 0);
        br.rotateZ(side * (Math.PI / 3.1));
        br.translate(0, b, 0);
        arm.push(br);
      }
    }
    const merged = mergeGeometries(arm)!;
    merged.rotateZ((k * Math.PI) / 3);
    parts.push(merged);
  }
  const hex = new THREE.CylinderGeometry(0.17, 0.17, 0.07, 6);
  hex.rotateX(Math.PI / 2);
  parts.push(hex);
  return mergeGeometries(parts)!;
}
