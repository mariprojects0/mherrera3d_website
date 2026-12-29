"use client";
// The logo of the entrance in 3D, breathing: a slow, soft wingbeat and nothing else.
// On phones, where it is small, the first wingbeat comes a little sooner and opens a little more.
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { lerp, smooth } from "@/lib/math";

const HALF = Math.tan((12 * Math.PI) / 180); // half of the 24° lens
const MODEL = "/logo/logo_3d.glb";
const BEAT = 6.5; //   seconds for one wingbeat
const REACH = 0.42; // how far the wings open, as a share of the full animation
const HELLO = { beat: 4.4, reach: 0.52, from: 2.5, to: 7 }; // phones: the first wingbeat, and between which seconds it calms down
useGLTF.preload(MODEL, false, false);

function Studio() {
  return (
    <Environment frames={1} resolution={256}>
      <color attach="background" args={["#1c1815"]} />
      <Lightformer intensity={7} color="#fff4e6" scale={[9, 4, 1]} position={[0, 8, 4]} target={[0, 0, 0]} />
      <Lightformer intensity={3.2} color="#fff4e6" scale={[3, 9, 1]} position={[-8, 1, 4]} target={[0, 0, 0]} />
      <Lightformer intensity={4.5} color="#ffe9d2" scale={[2, 9, 1]} position={[8, 1, 2]} target={[0, 0, 0]} />
      <Lightformer intensity={0.75} color="#fff4e6" scale={[12, 7, 1]} position={[0, 1, 11]} target={[0, 0, 0]} />
      <Lightformer intensity={0.8} color="#d9dcff" scale={[10, 2, 1]} position={[0, -8, 3]} target={[0, 0, 0]} />
    </Environment>
  );
}

function Owl() {
  const { scene, animations } = useGLTF(MODEL, false, false);
  const turn = useRef<THREE.Group>(null!), clock = useRef(0), beats = useRef(0), narrow = useThree((s) => s.size.width < s.size.height);

  const rig = useMemo(() => {
    scene.traverse((o) => { o.frustumCulled = false; });
    const mixer = new THREE.AnimationMixer(scene), clip = THREE.AnimationClip.findByName(animations, "Idle");
    const action = mixer.clipAction(clip).play();
    action.time = 0; mixer.update(0);
    // the resting pose is the exact logo; the wingbeat is measured from it
    const bones: [THREE.Object3D, THREE.Quaternion][] = [];
    scene.traverse((o) => { if (/^(wing|feather)/.test(o.name)) bones.push([o, o.quaternion.clone()]); });
    return { mixer, action, bones };
  }, [scene, animations]);
  const calm = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05), { mixer, action, bones } = rig;
    clock.current += step;
    const hello = narrow ? 1 - smooth(HELLO.from, HELLO.to, clock.current) : 0;
    const t = calm ? 0 : clock.current; // for people who ask for less motion the logo stays in its place, and only the wings breathe
    beats.current += step / lerp(BEAT, HELLO.beat, hello);
    action.time = 1.6 + (beats.current % 1) * 1.75; // one full beat of the animation, which loops cleanly
    mixer.update(0);
    const reach = lerp(REACH, HELLO.reach, hello) * Math.min(1, clock.current / (narrow ? 1.2 : 2.5));
    for (const [b, rest] of bones) b.quaternion.slerpQuaternions(rest, b.quaternion.clone(), reach);
    turn.current.rotation.set(Math.sin(t * 0.45) * 0.03, Math.sin(t * 0.32) * 0.13, 0);
  });

  return <group ref={turn} scale={narrow ? 0.86 : 0.8}><primitive object={scene} position={[0, 0.12, 0]} /></group>;
}

function Lens() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera, aspect = size.width / size.height;
    cam.fov = 24; cam.aspect = aspect;
    cam.position.set(0, 0, Math.max(3.4 / (2 * HALF * aspect), 3.3 / (2 * HALF)) + 0.3);
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function OwlLayer({ awake, onReady }: { awake: boolean; onReady: () => void }) {
  return (
    <Canvas frameloop={awake ? "always" : "never"} dpr={[1, 2]} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.3; }}>
      <Lens />
      <directionalLight position={[-2, 5, 6]} intensity={1.4} color="#fff1e0" />
      <Suspense fallback={null}><Studio /><Owl /><Ready onReady={onReady} /></Suspense>
    </Canvas>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => { onReady(); }, [onReady]);
  return null;
}
