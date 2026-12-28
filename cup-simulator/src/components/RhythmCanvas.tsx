'use client';

import { memo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import RhythmDeviceScene from './RhythmDeviceScene';
import type { RhythmFrame } from '@/lib/rhythm/mockGenerator';

interface RhythmCanvasProps {
  frame: RhythmFrame | null;
  active?: boolean;
}

// 本地生成一次摄影棚反射贴图, 让金属导轨在固定视角下也有清晰的明暗分界.
const Studio = memo(function Studio() {
  return (
    <>
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#242731']} />
        <Lightformer position={[-4, 2, 3]} scale={[2.5, 10, 1]} intensity={4} />
        <Lightformer position={[3, 1, 4]} scale={[1, 9, 1]} intensity={2.5} />
        <Lightformer position={[4, 1, -2]} scale={[3, 8, 1]} intensity={4} />
        <Lightformer position={[0, 5, 0]} scale={[6, 4, 1]} intensity={3} />
        <Lightformer position={[-3, -2, -3]} scale={[2, 6, 1]} intensity={2} color="#ffb482" />
      </Environment>
      <directionalLight position={[-4, 6, 4]} intensity={1.8} />
      <directionalLight position={[4, 2, 2]} color="#c3d8ff" intensity={0.65} />
    </>
  );
});

export default function RhythmCanvas({ frame, active = false }: RhythmCanvasProps) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg border border-white/10"
      style={{ background: 'radial-gradient(ellipse at 50% 44%, #37404b 0%, #1b2028 48%, #0b0e13 95%)' }}>
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse 23% 2.9% at 50% 94%, #000d, transparent), radial-gradient(ellipse 48% 9% at 50% 94%, #ff833024, transparent)'
      }} />
      <Canvas
        orthographic
        camera={{ position: [0, 1.2, 12], zoom: 50, near: 0.1, far: 50 }}
        frameloop={active ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <Studio />
        <RhythmDeviceScene frame={frame} active={active} />
      </Canvas>
    </div>
  );
}
