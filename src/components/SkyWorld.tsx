import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky, Clouds, Cloud } from '@react-three/drei';
import * as THREE from 'three';

function lerpColor(a: string, b: string, t: number) {
  return new THREE.Color(a).lerp(new THREE.Color(b), t);
}

type SkyUniformMaterial = THREE.ShaderMaterial & {
  uniforms: {
    rayleigh: { value: number };
    turbidity: { value: number };
    mieCoefficient: { value: number };
    sunPosition: { value: THREE.Vector3 };
  };
};

export function SkyWorld({ scrollRef }: { scrollRef: React.MutableRefObject<number> }) {
  const cloudsRef = useRef<THREE.Group>(null);
  const skyRef = useRef<React.ElementRef<typeof Sky>>(null);
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const accentRef = useRef<THREE.PointLight>(null);
  const bgColor = useMemo(() => new THREE.Color('#76a8d8'), []);
  const morningSky = useMemo(() => new THREE.Color('#78a9d5'), []);
  const afternoonSky = useMemo(() => new THREE.Color('#5d9bd2'), []);
  const nightSky = useMemo(() => new THREE.Color('#050a18'), []);
  const nightBlue = useMemo(() => new THREE.Color('#a9bbff'), []);
  const darkAmbient = useMemo(() => new THREE.Color('#3f588f'), []);
  const cloudWarm = useMemo(() => new THREE.Color('#ffddb8'), []);
  const cloudBright = useMemo(() => new THREE.Color('#eaf4ff'), []);
  const cloudSunset = useMemo(() => new THREE.Color('#ffbe9b'), []);
  const cloudNight = useMemo(() => new THREE.Color('#8aa0c8'), []);
  const sunsetSky = useMemo(() => new THREE.Color('#9c6258'), []);
  const tempCloudColor = useMemo(() => new THREE.Color(), []);

  useFrame((_state, delta) => {
    const s = scrollRef.current;

    const morningToAfternoon = THREE.MathUtils.smoothstep(s, 0.42, 0.68);
    const afternoonToSunset = THREE.MathUtils.smoothstep(s, 0.76, 0.9);
    const sunsetToNight = THREE.MathUtils.smoothstep(s, 0.93, 1.0);
    const dayToNight = THREE.MathUtils.smoothstep(s, 0.9, 1.0);

    if (s <= 0.76) {
      bgColor.lerpColors(morningSky, afternoonSky, morningToAfternoon);
    } else if (s <= 0.93) {
      bgColor.lerpColors(afternoonSky, sunsetSky, afternoonToSunset);
    } else {
      bgColor.lerpColors(sunsetSky, nightSky, sunsetToNight);
    }

    if (skyRef.current) {
      const skyMaterial = skyRef.current.material as SkyUniformMaterial;
      const rayleigh = THREE.MathUtils.lerp(1.9, 0.3, dayToNight);
      skyMaterial.uniforms.rayleigh.value = rayleigh;
      skyMaterial.uniforms.turbidity.value = THREE.MathUtils.lerp(7.4, 2.0, dayToNight);
      skyMaterial.uniforms.mieCoefficient.value = THREE.MathUtils.lerp(0.0055, 0.0018, dayToNight);
      skyMaterial.uniforms.sunPosition.value.set(0.26, THREE.MathUtils.lerp(0.38, -1.15, THREE.MathUtils.smoothstep(s, 0.12, 1.0)), -1.8);
    }

    if (dirLightRef.current) {
      const morning = lerpColor('#d4c4a4', '#f0e4d3', morningToAfternoon);
      const sunset = lerpColor('#f0e4d3', '#ffb184', afternoonToSunset);
      const finalColor = morning.lerp(sunset, afternoonToSunset).lerp(nightBlue, sunsetToNight);
      dirLightRef.current.color.copy(finalColor);
      dirLightRef.current.intensity = THREE.MathUtils.lerp(0.64, 0.16, dayToNight);
      dirLightRef.current.position.set(8, THREE.MathUtils.lerp(13, 3, THREE.MathUtils.smoothstep(s, 0.12, 1.0)), 4);
    }

    if (ambientRef.current) {
      const dayAmb = lerpColor('#9db6d6', '#d6e4f4', morningToAfternoon);
      const sunsetAmb = lerpColor('#d6e4f4', '#ffccb7', afternoonToSunset);
      const finalAmb = dayAmb.lerp(sunsetAmb, afternoonToSunset).lerp(darkAmbient, sunsetToNight);
      ambientRef.current.color.copy(finalAmb);
      ambientRef.current.intensity = THREE.MathUtils.lerp(0.3, 0.16, dayToNight);
    }

    if (accentRef.current) {
      const color = lerpColor('#ffc98f', '#7eb2ff', dayToNight);
      accentRef.current.color.copy(color);
      accentRef.current.intensity = THREE.MathUtils.lerp(0.16, 0.38, dayToNight);
    }

    if (cloudsRef.current) {
      const cloudVisibility = THREE.MathUtils.lerp(1, 0.28, dayToNight);
      cloudsRef.current.rotation.y += delta * 0.011;
      cloudsRef.current.position.y = THREE.MathUtils.damp(cloudsRef.current.position.y, -s * 2.2, 2.4, delta);
      cloudsRef.current.position.x = Math.sin(_state.clock.elapsedTime * 0.04) * 1.8;

      cloudsRef.current.traverse((child) => {
        if ('material' in child && child.material) {
          const mat = child.material as THREE.Material & { opacity?: number; color?: THREE.Color; transparent?: boolean };
          if (typeof mat.opacity === 'number') {
            const asAny = mat as THREE.Material & { userData: { baseOpacity?: number } };
            if (!asAny.userData.baseOpacity) {
              asAny.userData.baseOpacity = mat.opacity;
            }
            mat.transparent = true;
            mat.opacity = asAny.userData.baseOpacity * cloudVisibility;
          }
          if (mat.color) {
            mat.color
              .copy(tempCloudColor.copy(cloudWarm).lerp(cloudBright, morningToAfternoon))
              .lerp(cloudSunset, afternoonToSunset)
              .lerp(cloudNight, sunsetToNight);
          }
        }
      });
    }
  });

  return (
    <>
      <color attach="background" args={[bgColor]} />

      <ambientLight ref={ambientRef} intensity={0.32} color="#c6ddff" />
      <directionalLight ref={dirLightRef} position={[8, 12, 4]} intensity={0.78} color="#ffe1b3" />
      <pointLight ref={accentRef} position={[-12, 5, -6]} intensity={0.2} color="#ffc98f" />

      <Sky
        ref={skyRef}
        distance={450000}
        sunPosition={[0.3, 0.35, -1.8]}
        inclination={0}
        azimuth={0.2}
        mieCoefficient={0.006}
        mieDirectionalG={0.8}
        rayleigh={2.2}
        turbidity={8}
      />

      <group ref={cloudsRef}>
        <Clouds material={THREE.MeshBasicMaterial} limit={420} range={180}>
          <Cloud position={[0, 12, -30]} volume={50} opacity={0.6} bounds={[120, 24, 120]} color="#ffddb8" speed={0.18} />
          <Cloud position={[35, 6, -45]} volume={40} opacity={0.5} bounds={[90, 18, 90]} color="#f3ead9" speed={0.22} />
          <Cloud position={[-40, 2, -55]} volume={45} opacity={0.46} bounds={[110, 24, 110]} color="#e9f0ff" speed={0.16} />
          <Cloud position={[18, -6, -35]} volume={38} opacity={0.44} bounds={[80, 16, 80]} color="#dae6ff" speed={0.2} />
          <Cloud position={[-22, 15, -72]} volume={44} opacity={0.36} bounds={[95, 20, 95]} color="#eff5ff" speed={0.14} />
        </Clouds>
      </group>
    </>
  );
}
