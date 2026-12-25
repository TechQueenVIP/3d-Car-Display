import { Environment, Lightformer } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import type { LightingMode } from '../../data/vehicle';

function DarkStudioRig() {
  return (
    <group>
      <Lightformer
        form="rect"
        intensity={6.5}
        color="#ffffff"
        position={[0, 5.4, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[7.5, 2.3, 1]}
      />
      <Lightformer
        form="rect"
        intensity={4.5}
        color="#f4f7ff"
        position={[-3.1, 4.5, 0]}
        rotation={[Math.PI / 2, 0, Math.PI / 2]}
        scale={[9.5, 0.35, 1]}
      />
      <Lightformer
        form="rect"
        intensity={4.5}
        color="#fff1df"
        position={[3.1, 4.5, 0]}
        rotation={[Math.PI / 2, 0, Math.PI / 2]}
        scale={[9.5, 0.35, 1]}
      />
      <Lightformer
        form="rect"
        intensity={6.5}
        color="#b9d0ff"
        position={[-6.6, 2.6, 1.4]}
        target={[0, 0.6, 0]}
        scale={[1.5, 5.6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={7.5}
        color="#ffd3aa"
        position={[6.6, 2.2, -2.2]}
        target={[0, 0.6, 0]}
        scale={[1.3, 4.8, 1]}
      />
      <Lightformer
        form="rect"
        intensity={3.4}
        color="#ffffff"
        position={[0.6, 1.5, -7.6]}
        target={[0, 0.6, 0]}
        scale={[5.2, 0.7, 1]}
      />
      <Lightformer
        form="rect"
        intensity={3.6}
        color="#ffbd96"
        position={[-1.2, 2.9, 7.6]}
        target={[0, 0.6, 0]}
        scale={[5.2, 1.6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={2.6}
        color="#86a8ff"
        position={[-7, 1.1, -3.2]}
        target={[0, 0.5, 0]}
        scale={[0.6, 2, 1]}
      />
      <Lightformer
        form="rect"
        intensity={0.55}
        color="#26313e"
        position={[0, -4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[14, 14, 1]}
      />
    </group>
  );
}

function DaylightRig() {
  return (
    <group>
      <Lightformer
        form="rect"
        intensity={2.5}
        color="#f7faff"
        position={[0, 8, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[18, 18, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.9}
        color="#fffaf0"
        position={[-8, 3.2, -2]}
        target={[0, 0.6, 0]}
        scale={[7, 4, 1]}
      />
      <Lightformer
        form="rect"
        intensity={2.1}
        color="#fff2df"
        position={[8, 3.4, -1]}
        target={[0, 0.6, 0]}
        scale={[6, 4, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.6}
        color="#e6efff"
        position={[0, 4, 9]}
        target={[0, 0.6, 0]}
        scale={[10, 4, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.7}
        color="#ffffff"
        position={[0, 3.5, -10]}
        target={[0, 0.6, 0]}
        scale={[10, 3, 1]}
      />
      <Lightformer
        form="rect"
        intensity={0.95}
        color="#d9d0c2"
        position={[0, -4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[18, 18, 1]}
      />
    </group>
  );
}

export function Studio({ mode, stageX }: { mode: LightingMode; stageX: number }) {
  const dark = mode === 'dark-studio';
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    gl.toneMappingExposure = dark ? 1.04 : 1.0;
  }, [gl, dark]);

  return (
    <>
      <Environment
        key={mode}
        resolution={256}
        frames={1}
        background={false}
        environmentIntensity={dark ? 1.0 : 1.05}
      >
        {dark ? <DarkStudioRig /> : <DaylightRig />}
      </Environment>
      <ambientLight intensity={dark ? 0.04 : 0.28} />
      <directionalLight
        position={[stageX + 4.5, 6.8, -5.2]}
        intensity={dark ? 1.7 : 2.1}
        color={dark ? '#ffffff' : '#fff6e8'}
      />
      <directionalLight
        position={[stageX - 6.2, 3.6, 4.4]}
        intensity={dark ? 1.15 : 0.75}
        color={dark ? '#8fb4ff' : '#e2edff'}
      />
      <pointLight
        position={[stageX - 0.3, 2.8, 5]}
        intensity={dark ? 14 : 5}
        color="#ffb28a"
        distance={12}
        decay={2}
      />
    </>
  );
}
