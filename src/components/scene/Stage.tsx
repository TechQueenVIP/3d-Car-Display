import { Component, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CameraRig } from './CameraRig';
import { CarModel } from './CarModel';
import { Floor } from './Floor';
import { Studio } from './Studio';
import { useConfigurator } from '../../store/useConfigurator';
import { getCameraFov, getStageOffset, INITIAL_CAMERA } from '../../lib/layout';

function ReadySignal() {
  const setSceneReady = useConfigurator((state) => state.setSceneReady);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        setSceneReady(true);
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [gl, setSceneReady]);

  return null;
}

function SceneContent() {
  const lighting = useConfigurator((state) => state.lighting);
  const width = useThree((state) => state.size.width);
  const stageX = getStageOffset(width);
  const dark = lighting === 'dark-studio';
  const background = dark ? '#07080a' : '#dcd9d2';

  return (
    <>
      <color attach="background" args={[background]} />
      <fog attach="fog" args={[background, 32, 62]} />
      <Studio mode={lighting} stageX={stageX} />
      <Suspense fallback={null}>
        <CarModel stageX={stageX} />
        <ReadySignal />
      </Suspense>
      <Floor stageX={stageX} dark={dark} />
      <CameraRig />
    </>
  );
}

class SceneErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('3D stage failed to initialise', error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function webglAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function Stage() {
  const [failed, setFailed] = useState(() => !webglAvailable());

  const handleError = useCallback(() => {
    setFailed(true);
    useConfigurator.getState().setSceneReady(true);
  }, []);

  useEffect(() => {
    if (failed) useConfigurator.getState().setSceneReady(true);
  }, [failed]);

  const initialFov = typeof window === 'undefined' ? 28 : getCameraFov(window.innerWidth);

  return (
    <div className="absolute inset-0 z-10" aria-hidden="true">
      {!failed && (
        <SceneErrorBoundary onError={handleError}>
          <Canvas
            style={{ position: 'absolute', inset: 0 }}
            className="stage-cursor"
            dpr={[1, 1.75]}
            camera={{
              fov: initialFov,
              near: 0.1,
              far: 140,
              position: INITIAL_CAMERA.position,
            }}
            gl={{
              antialias: true,
              alpha: false,
              stencil: false,
              powerPreference: 'high-performance',
            }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.04;
            }}
          >
            <SceneContent />
          </Canvas>
        </SceneErrorBoundary>
      )}
      {failed && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[220px] z-20 flex justify-center px-6 xl:bottom-[172px]">
          <p className="glass-panel max-w-sm rounded-2xl px-5 py-4 text-center text-xs leading-relaxed text-[color:var(--ink-2)]">
            The live 3D studio needs WebGL, which this browser has disabled. You can still configure
            your GT and send an enquiry below.
          </p>
        </div>
      )}
    </div>
  );
}
