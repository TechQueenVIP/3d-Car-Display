import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { easing } from 'maath';
import { useConfigurator } from '../../store/useConfigurator';
import {
  CAMERA_POSES,
  DESKTOP_MIN_WIDTH,
  getCameraFov,
  getCameraPose,
  getMaxCameraDistance,
  getPanelReserve,
  getStageOffset,
} from '../../lib/layout';
import { usePrefersReducedMotion } from '../../lib/media';

const UP = new THREE.Vector3(0, 1, 0);
const SWAY_AMPLITUDE = THREE.MathUtils.degToRad(16);
const SWAY_SPEED = 0.3;

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const preset = useConfigurator((state) => state.cameraPreset);
  const cameraRequest = useConfigurator((state) => state.cameraRequest);
  const autoRotate = useConfigurator((state) => state.autoRotate);
  const setAutoRotate = useConfigurator((state) => state.setAutoRotate);
  const reducedMotion = usePrefersReducedMotion();

  const goalPosition = useRef(new THREE.Vector3());
  const goalTarget = useRef(new THREE.Vector3());
  const swayClock = useRef(0);
  const offset = useRef(new THREE.Vector3());
  const transitioning = useRef(false);
  const initialized = useRef(false);

  const stageX = getStageOffset(width);

  useEffect(() => {
    camera.fov = getCameraFov(width);
    const shiftX = preset === 'hero' ? 0 : getPanelReserve(width) / 2;
    let shiftY = 0;
    if (preset !== 'hero' && width < 768) {
      // On phones the bottom sheet covers the lower viewport, so lift the car into the free area.
      shiftY = Math.round(height * 0.05);
    } else if (preset === 'hero' && width >= 768 && width < DESKTOP_MIN_WIDTH) {
      // On tablets the copy sits top-left, so ease the hero car down out of its way.
      shiftY = -Math.round(height * 0.055);
    }
    if (shiftX !== 0 || shiftY !== 0) camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }, [camera, width, height, preset]);

  useEffect(() => {
    const { position, target } = getCameraPose(preset, stageX, width, height);
    goalPosition.current.copy(position);
    goalTarget.current.copy(target);
    const controls = controlsRef.current;

    if (!initialized.current || reducedMotion || !controls) {
      camera.position.copy(position);
      camera.lookAt(target);
      if (controls) {
        controls.target.copy(target);
        controls.update();
      }
      initialized.current = true;
      transitioning.current = false;
      return;
    }
    transitioning.current = true;
  }, [preset, cameraRequest, stageX, width, height, camera, reducedMotion]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const dt = Math.min(delta, 0.05);

    if (transitioning.current) {
      easing.damp3(camera.position, goalPosition.current, 0.34, dt);
      easing.damp3(controls.target, goalTarget.current, 0.34, dt);
      camera.lookAt(controls.target);
      if (
        camera.position.distanceTo(goalPosition.current) < 0.02 &&
        controls.target.distanceTo(goalTarget.current) < 0.02
      ) {
        camera.position.copy(goalPosition.current);
        controls.target.copy(goalTarget.current);
        transitioning.current = false;
      }
    } else if (autoRotate && !reducedMotion && preset === 'hero') {
      // Gentle turntable sway around the hero angle keeps the car clear of the hero copy and panel.
      swayClock.current += dt;
      const baseAzimuth = THREE.MathUtils.degToRad(CAMERA_POSES.hero.azimuth);
      const desired = baseAzimuth + Math.sin(swayClock.current * SWAY_SPEED) * SWAY_AMPLITUDE;
      offset.current.copy(camera.position).sub(controls.target);
      const current = Math.atan2(offset.current.x, offset.current.z);
      const diff = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
      const step = THREE.MathUtils.clamp(diff * (1 - Math.exp(-2.4 * dt)), -0.012, 0.012);
      offset.current.applyAxisAngle(UP, step);
      camera.position.copy(controls.target).add(offset.current);
    }
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.62}
      zoomSpeed={0.68}
      autoRotate={autoRotate && !reducedMotion && preset !== 'hero'}
      autoRotateSpeed={0.5}
      minDistance={3.1}
      maxDistance={getMaxCameraDistance(width)}
      minPolarAngle={0.24}
      maxPolarAngle={Math.PI / 2 - 0.05}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      }}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
      onStart={() => {
        transitioning.current = false;
        if (useConfigurator.getState().autoRotate) setAutoRotate(false);
      }}
    />
  );
}
