'use client';

import { memo } from 'react';
import { BackSide, SplineCurve, Vector2 } from 'three';

// 旋转体截面, 坐标依次为半径和高度, 从底部向上.
function profile(points: number[][]) {
  return new SplineCurve(points.map(([r, y]) => new Vector2(r, y))).getPoints(96);
}

const shell = profile([
  [1.51, -2.7], [1.62, -2.03], [1.63, -1.56], [1.55, -0.8],
  [1.38, 0], [1.12, 1.14], [0.96, 2.02], [0.91, 2.78],
  [0.89, 3.24], [0.79, 3.55], [0.58, 3.8], [0.29, 3.95], [0, 4]
]);
const base = profile([
  [0, -4], [1.02, -4], [1.21, -3.97], [1.29, -3.88], [1.31, -3.78],
  [1.37, -3.57], [1.47, -3.09], [1.515, -2.78], [1.51, -2.69],
  [1.43, -2.64], [1.14, -2.59], [0.84, -2.55], [0, -2.54]
]);

// 固定正视图下用视空间法线计算掠射高光, 正面保持通透, 无需逐帧折射采样.
const glassVertex = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
const glassFragment = `
  varying vec3 vNormal;
  void main() {
    vec3 n = normalize(vNormal);
    float edge = pow(1. - max(n.z, 0.), 3.);
    float softbox = exp(-pow(abs(n.x + .81 + n.y * .18) * 12., 2.));
    float strip = exp(-pow(abs(n.x - .90 + n.y * .13) * 27., 2.));
    float highlight = .92 * edge + .15 * softbox + .12 * strip;
    gl_FragColor = vec4(mix(vec3(.30,.37,.45),vec3(.90,.96,1.),highlight), .035 + highlight);
    #include <colorspace_fragment>
  }
`;

const black = { color: '#101218', metalness: 0.38, roughness: 0.24 };
const silver = { color: '#c0c5cf', metalness: 0.92, roughness: 0.19 };

function ControlDial() {
  return (
    <group position={[0, 3.2, 0.72]} rotation={[-0.29, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.64, 0.64, 0.32, 80]} />
        <meshStandardMaterial {...black} />
      </mesh>
      <mesh position-z={0.15}>
        <torusGeometry args={[0.59, 0.035, 12, 80]} />
        <meshStandardMaterial {...silver} />
      </mesh>
      <mesh scale={[0.59, 0.59, 0.13]} position-z={0.13}>
        <sphereGeometry args={[1, 64, 32]} />
        <meshStandardMaterial {...black} />
      </mesh>
      <mesh position-z={0.26}>
        <torusGeometry args={[0.225, 0.018, 12, 64]} />
        <meshStandardMaterial {...silver} />
      </mesh>
      <mesh scale={[0.21, 0.21, 0.073]} position-z={0.25}>
        <sphereGeometry args={[1, 48, 24]} />
        <meshStandardMaterial color="#373940" metalness={0.8} roughness={0.24} />
      </mesh>
      {/* 电源和 +/- 标识 */}
      <mesh position-z={0.325} rotation-z={Math.PI * 0.675}>
        <torusGeometry args={[0.093, 0.012, 8, 40, Math.PI * 1.65]} />
        <meshBasicMaterial color="#fff1df" />
      </mesh>
      <mesh position={[0, 0.074, 0.33]}>
        <boxGeometry args={[0.024, 0.102, 0.01]} />
        <meshBasicMaterial color="#fff1df" />
      </mesh>
      {[-0.4, 0.4].map(x => (
        <mesh key={x} position={[x, 0, 0.24]}>
          <boxGeometry args={[0.14, 0.025, 0.01]} />
          <meshBasicMaterial color="white" />
        </mesh>
      ))}
      <mesh position={[-0.4, 0, 0.24]}>
        <boxGeometry args={[0.025, 0.14, 0.01]} />
        <meshBasicMaterial color="white" />
      </mesh>
      <mesh position={[0, 0.4, 0.24]}>
        <sphereGeometry args={[0.036, 16, 8]} />
        <meshBasicMaterial color="#ff8942" />
      </mesh>
    </group>
  );
}

export default memo(function DeviceHousing() {
  return (
    <>
      <mesh>
        <latheGeometry args={[shell, 96]} />
        <meshStandardMaterial side={BackSide} color="#20252d" roughness={0.46} metalness={0.55} />
      </mesh>
      <mesh>
        <latheGeometry args={[shell, 96]} />
        <shaderMaterial transparent depthWrite={false} vertexShader={glassVertex} fragmentShader={glassFragment} />
      </mesh>
      <ControlDial />
      <mesh>
        <latheGeometry args={[base, 96]} />
        <meshPhysicalMaterial color="#ff6416" roughness={0.31} clearcoat={0.45} clearcoatRoughness={0.22} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={-2.72}>
        <torusGeometry args={[1.505, 0.024, 12, 96]} />
        <meshStandardMaterial color="#ff9149" roughness={0.28} metalness={0.36} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={-3.73}>
        <torusGeometry args={[1.31, 0.049, 16, 96]} />
        <meshStandardMaterial {...silver} />
      </mesh>
    </>
  );
});
