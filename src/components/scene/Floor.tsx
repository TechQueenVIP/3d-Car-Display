import { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useThree } from '@react-three/fiber';

interface FloorProps {
  stageX: number;
  dark: boolean;
}

export function Floor({ stageX, dark }: FloorProps) {
  const width = useThree((state) => state.size.width);
  const compact = width < 768;
  const medium = width < 1280;

  const settings = useMemo(
    () => ({
      resolution: compact ? 256 : medium ? 384 : 512,
      blur: (compact ? [160, 64] : medium ? [300, 110] : [420, 150]) as [number, number],
      mixBlur: compact ? 0.85 : 1,
      mixStrength: dark ? 2.3 : 0.72,
      mixContrast: dark ? 1 : 0.86,
      roughness: dark ? 0.76 : 0.88,
      metalness: dark ? 0.58 : 0.08,
      mirror: dark ? 0.42 : 0.2,
    }),
    [compact, medium, dark],
  );

  const ringColor = dark ? '#f4f1e9' : '#111316';

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[stageX, -0.002, 0]}>
        <circleGeometry args={[46, 96]} />
        <MeshReflectorMaterial
          resolution={settings.resolution}
          blur={settings.blur}
          mixBlur={settings.mixBlur}
          mixStrength={settings.mixStrength}
          mixContrast={settings.mixContrast}
          roughness={settings.roughness}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={dark ? '#090a0c' : '#d5d2cb'}
          metalness={settings.metalness}
          mirror={settings.mirror}
        />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position={[stageX, 0.008, 0.06]}>
        <ringGeometry args={[3.35, 3.365, 160]} />
        <meshBasicMaterial color={ringColor} transparent opacity={dark ? 0.17 : 0.2} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[stageX, 0.008, 0.06]}>
        <ringGeometry args={[4.25, 4.262, 160]} />
        <meshBasicMaterial color={ringColor} transparent opacity={dark ? 0.07 : 0.09} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[stageX, 0.009, -3.3]}>
        <ringGeometry args={[0.038, 0.06, 32]} />
        <meshBasicMaterial color="#ff5127" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}
