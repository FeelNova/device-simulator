'use client';

import { memo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, MathUtils, MeshStandardMaterial, Vector2 } from 'three';
import type { RhythmFrame } from '@/lib/rhythm/mockGenerator';
import DeviceHousing from './DeviceHousing';

const steel = { color: '#d3d9e2', metalness: 0.89, roughness: 0.21 };
const copper = { color: '#ff9d56', metalness: 0.81, roughness: 0.23 };
const graphite = { color: '#383c45', metalness: 0.68, roughness: 0.3 };
const sides = [-1, 1];

const Shaft = memo(function Shaft({ y, radius, length, finish = steel }: {
  y: number;
  radius: number;
  length: number;
  finish?: typeof steel;
}) {
  const bevel = Math.min(length * 0.22, radius * 0.12);
  const h = length / 2;
  const points = [
    new Vector2(0, -h), new Vector2(radius - bevel, -h),
    new Vector2(radius, -h + bevel), new Vector2(radius, h - bevel),
    new Vector2(radius - bevel, h), new Vector2(0, h)
  ];
  return (
    <mesh position-y={y}>
      <latheGeometry args={[points, 48]} />
      <meshStandardMaterial {...finish} />
    </mesh>
  );
});

// 电路板上的五段指示灯让低幅震动在小屏幕上也能辨认.
const VibrationMeter = memo(function VibrationMeter({ level }: { level: number }) {
  return (
    <group position={[0, 2.2, 0.125]}>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position-y={(i - 2) * 0.06}>
          <boxGeometry args={[0.28, 0.031, 0.01]} />
          <meshBasicMaterial color={i < level ? '#ff9c51' : '#3c424c'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
});

const motorProfile = Array.from({ length: 49 }, (_, i) =>
  new Vector2(i % 2 ? 0.208 : 0.18, 0.94 + i * 0.012)
);

const Drive = memo(function Drive() {
  return (
    <>
      <mesh position={[0, 2.23, -0.09]}>
        <boxGeometry args={[1.02, 0.84, 0.19]} />
        <meshStandardMaterial {...graphite} />
      </mesh>
      <mesh position={[0, 2.2, 0.045]}>
        <boxGeometry args={[0.51, 0.48, 0.12]} />
        <meshStandardMaterial {...steel} />
      </mesh>
      <mesh position={[0, 2.2, 0.11]}>
        <boxGeometry args={[0.405, 0.38, 0.016]} />
        <meshStandardMaterial {...graphite} />
      </mesh>
      {sides.map(side => (
        <group key={side}>
          <mesh position={[side * 0.46, 2.21, 0.015]}>
            <boxGeometry args={[0.037, 0.65, 0.054]} />
            <meshStandardMaterial {...copper} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[side * 0.33, 1.99 + i * 0.06, 0.04]}>
              <boxGeometry args={[0.15, 0.032, 0.05]} />
              <meshStandardMaterial {...copper} />
            </mesh>
          ))}
          <group position-x={side * 0.46}>
            <Shaft y={1.27} radius={0.085} length={0.94} />
            <Shaft y={1.64} radius={0.106} length={0.13} finish={graphite} />
            <Shaft y={1.55} radius={0.099} length={0.05} finish={copper} />
            <Shaft y={0.86} radius={0.099} length={0.13} finish={graphite} />
          </group>
        </group>
      ))}
      <Shaft y={1.78} radius={0.58} length={0.12} finish={graphite} />
      <Shaft y={1.6} radius={0.3} length={0.24} />
      <mesh>
        <latheGeometry args={[motorProfile, 48]} />
        <meshStandardMaterial {...graphite} />
      </mesh>
      <Shaft y={0.895} radius={0.263} length={0.19} />
      <Shaft y={0.79} radius={0.22} length={0.055} finish={copper} />
    </>
  );
});

const Carriage = memo(function Carriage() {
  return (
    <>
      <mesh>
        <boxGeometry args={[0.92, 0.134, 0.16]} />
        <meshStandardMaterial {...steel} />
      </mesh>
      {sides.map(side => (
        <group key={side} position-x={side * 0.46}>
          <Shaft y={0} radius={0.106} length={0.23} />
          <Shaft y={0.09} radius={0.108} length={0.038} finish={copper} />
        </group>
      ))}
      <Shaft y={0} radius={0.348} length={0.32} />
      <Shaft y={0.15} radius={0.33} length={0.062} finish={copper} />
      <Shaft y={-0.165} radius={0.31} length={0.067} finish={graphite} />
      <Shaft y={-0.22} radius={0.3} length={0.058} finish={copper} />
    </>
  );
});

// 用同一连续截面生成软套. 每个褶皱的波谷加深, 保留压缩时的层次.
const folds = 10;
const segments = 72;
const bellows = Array.from({ length: folds * 12 + 1 }, (_, i) => {
  const t = i / (folds * 12);
  const rib = (1 - Math.cos(t * folds * 2 * Math.PI)) / 2;
  const taper = MathUtils.smoothstep(t, 0.54, 1);
  const radius = 0.72 + 0.23 * Math.exp(-t * 22) - 0.46 * taper + 0.118 * rib * (1 - 0.55 * taper);
  return new Vector2(radius, t);
});
const shades = new Float32Array((segments + 1) * bellows.length * 3);
for (let i = 0; i < shades.length / 3; i++) {
  const t = (i % bellows.length) / (bellows.length - 1);
  const angle = Math.floor(i / bellows.length) * 2 * Math.PI / segments;
  const occlusion = (1 - 0.4 * Math.exp(-t * 24)) * (0.8 + 0.2 * Math.cos(angle));
  const shade = (0.81 - 0.19 * Math.cos(t * folds * 2 * Math.PI)) * occlusion;
  shades.fill(shade, i * 3, i * 3 + 3);
}

const sleeveBase = -2.6;
const shaftTop = 0.82;
function unit(value: number | undefined, fallback: number) {
  return value !== undefined && Number.isFinite(value) ? MathUtils.clamp(value, 0, 1) : fallback;
}

export default function RhythmDeviceScene({ frame, active }: { frame: RhythmFrame | null; active: boolean }) {
  const scale = useThree(({ viewport }) => Math.min(viewport.height / 9.1, viewport.width / 3.9));
  const sleeve = useRef<Group>(null);
  const carriage = useRef<Group>(null);
  const pistons = useRef<Group>(null);
  const indicator = useRef<MeshStandardMaterial>(null);
  const phase = useRef(0);
  const vibration = active ? unit(frame?.rotation, 0) : 0;

  useFrame((_, delta) => {
    if (!sleeve.current || !carriage.current || !pistons.current || !indicator.current) return;
    // 直接使用规划器给出的连续位置, 不重复计算方向、速度或增益.
    const y = MathUtils.lerp(-0.81, 0.53, unit(frame?.stroke, 0.5));
    carriage.current.position.y = y;
    pistons.current.position.y = y;
    pistons.current.scale.y = shaftTop - y;

    // rotation 是震动强度. 累积相位避免强度切换时发生跳变.
    phase.current = (phase.current + Math.min(delta, 0.05) * (32 + 52 * vibration)) % (2 * Math.PI);
    const oscillation = vibration * Math.sin(phase.current);
    const width = 1 + (0.5 - unit(frame?.suck, 0.5)) * 0.32 + oscillation * 0.042;
    const height = y - 0.22 - sleeveBase;
    // 剪切量随高度增加, 底座保持固定.
    sleeve.current.matrix.set(
      width, 0.072 * oscillation, 0, 0,
      0, height, 0, sleeveBase,
      0, 0, width, 0,
      0, 0, 0, 1
    );
    sleeve.current.matrixWorldNeedsUpdate = true;
    indicator.current.emissiveIntensity = active ? 0.5 + unit(frame?.intensity, 0) + vibration * 1.5 : 0;
  });

  return (
    <group scale={scale}>
      <DeviceHousing />
      <Drive />
      <VibrationMeter level={Math.ceil(vibration * 5)} />
      <group ref={pistons}>
        <Shaft y={0.5} radius={0.14} length={1} />
        {sides.map(side => (
          <group key={side} position-x={side * 0.46}>
            <Shaft y={0.5} radius={0.053} length={1} />
          </group>
        ))}
      </group>
      <group ref={carriage}>
        <Carriage />
        <mesh position={[0, 0, 0.347]}>
          <boxGeometry args={[0.29, 0.052, 0.014]} />
          <meshStandardMaterial ref={indicator} color="#ff792d" emissive="#ff5900" />
        </mesh>
      </group>
      <group ref={sleeve} matrixAutoUpdate={false}>
        <mesh>
          <latheGeometry args={[bellows, segments]}>
            <bufferAttribute attach="attributes-color" args={[shades, 3]} />
          </latheGeometry>
          <meshStandardMaterial color="#f3f3f6" vertexColors roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}
