import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';

interface ProjectNodeProps {
  position: [number, number, number];
  title: string;
  description: string;
  color?: string;
  link?: string;
}

export function ProjectNode({ position, title, description, color = '#5865f2', link = '#' }: ProjectNodeProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Use refs for math vectors to completely prevent 60FPS garbage collection lag
  const vCam = useRef(new THREE.Vector3());
  const vObj = useRef(new THREE.Vector3());
  
  // Direct mutable opacity reference, no React states inside useFrame!
  const currentOpacity = useRef(0);

  useFrame((state) => {
    if (groupRef.current && containerRef.current) {
      state.camera.getWorldPosition(vCam.current);
      groupRef.current.getWorldPosition(vObj.current);
      
      const dist = vCam.current.z - vObj.current.z;
      
      let targetOp = 0;
      if (dist > 0 && dist < 70) {
         if (dist > 50) {
            targetOp = 1 - (dist - 50) / 20; // Soft Fade-in from 70->50 depth
         } else if (dist < 10) {
            targetOp = dist / 10; // Rapid fade out from 10->0 behind camera
         } else {
            targetOp = 1;
         }
      } else {
         targetOp = 0;
      }
      
      // Interpolate the visual opacity immediately via pure math
      currentOpacity.current = THREE.MathUtils.lerp(currentOpacity.current, targetOp, 0.1);
      
      // Directly mutate DOM element styles, bypassing React state entirely for insane performance!
      const finalOpacity = currentOpacity.current * (hovered ? 1 : 0.85); // minor hover dim
      containerRef.current.style.opacity = finalOpacity.toString();
      containerRef.current.style.pointerEvents = currentOpacity.current > 0.1 ? 'auto' : 'none';
      containerRef.current.style.transform = `scale(${hovered ? 1.05 : 1})`;
      containerRef.current.style.boxShadow = hovered ? `0 0 30px ${color}60` : '0 8px 32px 0 rgba(0, 0, 0, 0.37)';
      containerRef.current.style.border = `1px solid ${hovered ? color : 'rgba(255, 255, 255, 0.2)'}`;
    }
  });

  return (
    <group position={position} ref={groupRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1.5}>
        <Html
          position={[0, 0, 0]}
          center
          distanceFactor={15}
          zIndexRange={[100, 0]}
        >
          <div 
            ref={containerRef}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onClick={() => window.open(link, '_blank')}
            style={{
              opacity: 0,
              background: 'rgba(20, 25, 40, 0.4)',
              backdropFilter: 'blur(16px)',
              padding: '24px 32px',
              borderRadius: '24px',
              color: 'white',
              transition: 'background 0.3s ease', // Only transition things NOT controlled by useFrame hook
              width: 'max-content',
              maxWidth: '350px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: '40px',
              height: '4px',
              borderRadius: '2px',
              background: color,
              marginBottom: '4px',
              transition: 'width 0.3s ease',
              ...(hovered ? { width: '80px' } : {})
            }} />
            <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 600, color: hovered ? '#ffffff' : '#e0e5ff', transition: 'color 0.3s ease' }}>{title}</h3>
            <p style={{ margin: '0', fontSize: '0.95rem', color: '#a0a5ba', lineHeight: '1.6', whiteSpace: 'normal' }}>{description}</p>
          </div>
        </Html>
      </Float>
    </group>
  );
}
