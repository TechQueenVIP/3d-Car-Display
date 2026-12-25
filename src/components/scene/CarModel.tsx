import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getPaint } from '../../data/vehicle';
import { useConfigurator } from '../../store/useConfigurator';

const MODEL_URL = '/models/apex-gt.glb';
const DRACO_PATH = '/draco/';
const AO_URL = '/models/apex-gt-ao.png';

useGLTF.preload(MODEL_URL, DRACO_PATH);

interface WheelSpot {
  key: string;
  center: [number, number, number];
  outerX: number;
  side: -1 | 1;
}

// Wheel centres and outer-face X positions measured from the source mesh.
const WHEEL_SPOTS: WheelSpot[] = [
  { key: 'fl', center: [-0.8426, 0.358, -1.1553], outerX: -0.971, side: -1 },
  { key: 'fr', center: [0.8287, 0.358, -1.1545], outerX: 0.957, side: 1 },
  { key: 'rl', center: [-0.8213, 0.358, 1.495], outerX: -0.963, side: -1 },
  { key: 'rr', center: [0.8244, 0.358, 1.4963], outerX: 0.966, side: 1 },
];

const AERO_GEOMETRY = {
  face: new THREE.CylinderGeometry(0.272, 0.272, 0.03, 72).rotateZ(Math.PI / 2),
  barrel: new THREE.CylinderGeometry(0.293, 0.293, 0.075, 64, 1, true).rotateZ(Math.PI / 2),
  lip: new THREE.TorusGeometry(0.288, 0.013, 16, 96).rotateY(Math.PI / 2),
  blade: new THREE.BoxGeometry(0.018, 0.2, 0.042),
  bladeRing: new THREE.TorusGeometry(0.253, 0.005, 8, 96).rotateY(Math.PI / 2),
  hub: new THREE.CylinderGeometry(0.068, 0.074, 0.056, 48).rotateZ(Math.PI / 2),
  cap: new THREE.CylinderGeometry(0.03, 0.034, 0.02, 40).rotateZ(Math.PI / 2),
  accent: new THREE.TorusGeometry(0.046, 0.006, 10, 56).rotateY(Math.PI / 2),
  caliper: new THREE.TorusGeometry(0.185, 0.042, 10, 22, 1.15).rotateY(Math.PI / 2),
};

const AERO_MATERIALS = {
  face: new THREE.MeshPhysicalMaterial({
    color: '#17191e',
    metalness: 0.95,
    roughness: 0.36,
    clearcoat: 0.3,
    clearcoatRoughness: 0.35,
    envMapIntensity: 1.25,
  }),
  machined: new THREE.MeshStandardMaterial({
    color: '#d4d7dd',
    metalness: 1,
    roughness: 0.2,
    envMapIntensity: 1.35,
  }),
  barrel: new THREE.MeshStandardMaterial({
    color: '#2b2e34',
    metalness: 1,
    roughness: 0.32,
    envMapIntensity: 1.1,
  }),
  cap: new THREE.MeshStandardMaterial({
    color: '#16181c',
    metalness: 0.9,
    roughness: 0.28,
    envMapIntensity: 1.1,
  }),
  accent: new THREE.MeshStandardMaterial({
    color: '#ff5127',
    metalness: 0.45,
    roughness: 0.3,
    emissive: '#3a0d02',
    emissiveIntensity: 0.4,
  }),
  caliper: new THREE.MeshPhysicalMaterial({
    color: '#ff5127',
    metalness: 0.45,
    roughness: 0.26,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.1,
  }),
};

const BLADE_ANGLES = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => (index * Math.PI * 2) / 9);

function AeroWheels() {
  return (
    <>
      {WHEEL_SPOTS.map((spot) => {
        const [, cy, cz] = spot.center;
        const discX = spot.outerX - spot.side * 0.04;
        const bladeX = spot.outerX - spot.side * 0.021;
        const ringX = spot.outerX - spot.side * 0.024;
        const lipX = spot.outerX - spot.side * 0.007;
        const hubX = spot.outerX - spot.side * 0.018;
        const capX = spot.outerX - spot.side * 0.002;
        const accentX = spot.outerX - spot.side * 0.009;
        return (
          <group key={spot.key} position={[0, cy, cz]}>
            <mesh geometry={AERO_GEOMETRY.barrel} material={AERO_MATERIALS.barrel} position={[discX - spot.side * 0.012, 0, 0]} />
            <mesh geometry={AERO_GEOMETRY.face} material={AERO_MATERIALS.face} position={[discX, 0, 0]} />
            <mesh geometry={AERO_GEOMETRY.lip} material={AERO_MATERIALS.machined} position={[lipX, 0, 0]} />
            <mesh geometry={AERO_GEOMETRY.bladeRing} material={AERO_MATERIALS.machined} position={[ringX, 0, 0]} />
            {BLADE_ANGLES.map((angle, index) => (
              <group key={index} rotation-x={angle}>
                <group rotation-x={spot.side * 0.46}>
                  <mesh geometry={AERO_GEOMETRY.blade} material={AERO_MATERIALS.machined} position={[bladeX, 0.165, 0]} />
                </group>
              </group>
            ))}
            <mesh geometry={AERO_GEOMETRY.hub} material={AERO_MATERIALS.machined} position={[hubX, 0, 0]} />
            <mesh geometry={AERO_GEOMETRY.accent} material={AERO_MATERIALS.accent} position={[accentX, 0, 0]} />
            <mesh geometry={AERO_GEOMETRY.cap} material={AERO_MATERIALS.cap} position={[capX, 0, 0]} />
          </group>
        );
      })}
    </>
  );
}

function BrakeCalipers() {
  return (
    <>
      {WHEEL_SPOTS.map((spot) => (
        <group key={spot.key} position={[0, spot.center[1], spot.center[2]]} rotation-x={spot.side === 1 ? 0.35 : 0.9}>
          <mesh
            geometry={AERO_GEOMETRY.caliper}
            material={AERO_MATERIALS.caliper}
            position={[spot.outerX - spot.side * 0.11, 0, 0]}
          />
        </group>
      ))}
    </>
  );
}

export function CarModel({ stageX }: { stageX: number }) {
  const { scene } = useGLTF(MODEL_URL, DRACO_PATH);
  const aoMap = useTexture(AO_URL, (texture) => {
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = 4;
  });
  const paintId = useConfigurator((state) => state.paintId);
  const wheelId = useConfigurator((state) => state.wheelId);
  const lighting = useConfigurator((state) => state.lighting);
  const dark = lighting === 'dark-studio';
  const aeroSelected = wheelId === 'forged-20';

  const initialPaint = getPaint(useConfigurator.getState().paintId);

  const materials = useMemo(() => {
    const paint = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialPaint.hex),
      metalness: initialPaint.metalness,
      roughness: initialPaint.roughness,
      clearcoat: initialPaint.clearcoat,
      clearcoatRoughness: initialPaint.clearcoatRoughness,
      envMapIntensity: 1.35,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e3edf4'),
      metalness: 0,
      roughness: 0.025,
      transmission: 1,
      thickness: 0.02,
      ior: 1.52,
      envMapIntensity: 1.35,
      specularIntensity: 1,
    });
    const trim = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8b919b'),
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 1.25,
    });
    const rim = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d7dae0'),
      metalness: 1,
      roughness: 0.2,
      envMapIntensity: 1.35,
    });
    const tire = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0b0b0d'),
      metalness: 0,
      roughness: 0.86,
      envMapIntensity: 0.55,
    });
    const brake = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#737982'),
      metalness: 1,
      roughness: 0.34,
      envMapIntensity: 1.05,
    });
    const cap = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#191b20'),
      metalness: 0.92,
      roughness: 0.26,
      envMapIntensity: 1.1,
    });
    return { paint, glass, trim, rim, tire, brake, cap };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      // three.js suffixes duplicate glTF node names (centre_1, wheel_2, ...), so match the base name.
      const name = mesh.name.replace(/_\d+$/, '');
      if (name === 'body') mesh.material = materials.paint;
      else if (name === 'glass') mesh.material = materials.glass;
      else if (name === 'trim') mesh.material = materials.trim;
      else if (name === 'tire') mesh.material = materials.tire;
      else if (name === 'brake') mesh.material = materials.brake;
      else if (name === 'centre' || mesh.name === 'steering_centre') {
        mesh.material = materials.cap;
        if (name === 'centre') mesh.visible = !aeroSelected;
      } else if (name === 'wheel') {
        // Stock barrel sits behind the factory spokes; the Aero turbine replaces it entirely.
        mesh.visible = !aeroSelected;
      } else if (name.startsWith('rim_')) {
        mesh.material = materials.rim;
        mesh.visible = !aeroSelected;
      } else if (name === 'nuts') {
        mesh.visible = !aeroSelected;
      }
      if (name === 'yellow_trim' || name === 'blue') mesh.visible = false;
    });
  }, [scene, materials, aeroSelected]);

  const paintTarget = useMemo(() => {
    const finish = getPaint(paintId);
    return {
      color: new THREE.Color(finish.hex),
      metalness: finish.metalness,
      roughness: finish.roughness,
      clearcoat: finish.clearcoat,
      clearcoatRoughness: finish.clearcoatRoughness,
    };
  }, [paintId]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const paint = materials.paint;
    paint.color.lerp(paintTarget.color, 1 - Math.exp(-9 * dt));
    paint.metalness = THREE.MathUtils.damp(paint.metalness, paintTarget.metalness, 7, dt);
    paint.roughness = THREE.MathUtils.damp(paint.roughness, paintTarget.roughness, 7, dt);
    paint.clearcoat = THREE.MathUtils.damp(paint.clearcoat, paintTarget.clearcoat, 7, dt);
    paint.clearcoatRoughness = THREE.MathUtils.damp(
      paint.clearcoatRoughness,
      paintTarget.clearcoatRoughness,
      7,
      dt,
    );
  });

  const aoBlend = useRef<THREE.MeshBasicMaterial>(null);

  return (
    <group position={[stageX, 0, 0]}>
      <primitive object={scene} />
      {aeroSelected ? <AeroWheels /> : <BrakeCalipers />}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0.02]} renderOrder={2}>
        <planeGeometry args={[2.62, 5.2]} />
        <meshBasicMaterial
          ref={aoBlend}
          map={aoMap}
          transparent
          opacity={dark ? 0.85 : 0.58}
          blending={THREE.MultiplyBlending}
          premultipliedAlpha
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
