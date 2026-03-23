import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll, Sky, Clouds, Cloud, Sparkles, Html, Float, Line } from '@react-three/drei';
import * as THREE from 'three';
import { Github, Linkedin, Mail, ArrowRight } from 'lucide-react';

const GLASS_STYLE = {
  padding: '2.5rem 3rem',
  borderRadius: '24px',
  background: 'rgba(10, 15, 30, 0.4)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  color: 'white',
  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
};

// Advanced HTML Wrapper with robust plateau fading logic
function CinematicHtml({ position, children, ...props }: any) {
  const divRef = useRef<HTMLDivElement>(null!);
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    if (!divRef.current || !groupRef.current) return;
    const cameraZ = state.camera.position.z;
    const z = position[2] || 0;
    const dist = cameraZ - z;
    
    let alpha = 0;
    let yOffset = 0;
    
    if (dist > 5 && dist < 30) {
      alpha = Math.max(0, 1 - ((dist - 5) / 25));
      yOffset = ((dist - 5) / 25) * -40; // Enter from slightly below
    } else if (dist >= -5 && dist <= 5) {
      alpha = 1;
      yOffset = 0;
    } else if (dist < -5 && dist > -15) {
      alpha = Math.max(0, 1 - Math.abs((dist + 5) / 10));
      yOffset = Math.abs((dist + 5) / 10) * 40; // Exit gently up
    }
    
    divRef.current.style.opacity = alpha.toFixed(2);
    // Use proper display toggling so they physically vanish and cannot overlap or block
    divRef.current.style.display = alpha <= 0.01 ? 'none' : 'block';
    divRef.current.style.transform = `translateY(${yOffset}px)`;
    divRef.current.style.pointerEvents = alpha > 0.8 ? 'auto' : 'none';
  });

  return (
    <group ref={groupRef} position={position}>
      <Html transform distanceFactor={12} center {...props}>
        <div ref={divRef} style={{ opacity: 0, transition: 'none', display: 'none' }}>
          {children}
        </div>
      </Html>
    </group>
  );
}

// 3D Animated Node connecting projects
function ProjectNode({ position, title, desc, color }: { position: [number, number, number], title: string, desc: string, color: string }) {
  const [hovered, setHover] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null!);
  const lightRef = useRef<THREE.PointLight>(null!);
  const divRef = useRef<HTMLDivElement>(null!);

  useFrame((state) => {
    const cameraZ = state.camera.position.z;
    const z = position[2];
    const dist = cameraZ - z;

    let alpha = 0;
    let yOffset = 0;

    if (dist > 5 && dist < 30) {
      alpha = Math.max(0, 1 - ((dist - 5) / 25));
      yOffset = ((dist - 5) / 25) * -30;
    } else if (dist >= -5 && dist <= 5) {
      alpha = 1;
      yOffset = 0;
    } else if (dist < -5 && dist > -15) {
      alpha = Math.max(0, 1 - Math.abs((dist + 5) / 10));
      yOffset = Math.abs((dist + 5) / 10) * 30;
    }

    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.x += 0.005;
      const targetScale = hovered ? 1.3 : (alpha > 0 ? alpha * 1.5 : 0.001);
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }

    if (lightRef.current) {
      lightRef.current.intensity = (hovered ? 5 : 2) * alpha;
    }

    if (divRef.current) {
      divRef.current.style.opacity = alpha.toFixed(2);
      divRef.current.style.display = alpha <= 0.01 ? 'none' : 'block';
      divRef.current.style.pointerEvents = alpha > 0.8 ? 'auto' : 'none';
      divRef.current.style.transform = `translateY(${yOffset}px)`;
    }
  });

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <group position={[0, 1.5, 0]}>
          <mesh 
            ref={meshRef} 
            onPointerOver={() => setHover(true)} 
            onPointerOut={() => setHover(false)}
          >
            <sphereGeometry args={[1, 64, 64]} />
            <meshStandardMaterial 
              color={color} 
              emissive={color} 
              emissiveIntensity={hovered ? 2 : 0.8} 
              roughness={0.2} 
              metalness={0.9} 
            />
          </mesh>
          <pointLight ref={lightRef} color={color} intensity={0} distance={20} />
        </group>

        <Html transform distanceFactor={12} position={[0, -1.5, 0]} center>
          <div ref={divRef} style={{ ...GLASS_STYLE, width: '450px', opacity: 0, display: 'none', transition: 'box-shadow 0.3s', boxShadow: hovered ? `0 0 30px ${color}` : '0 8px 32px 0 rgba(0,0,0,0.5)', border: hovered ? `1px solid ${color}` : '1px solid rgba(255, 255, 255, 0.1)' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 600, color: '#fff', marginBottom: '10px' }}>{title}</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', lineHeight: 1.6 }}>{desc}</p>
            <div style={{ display: 'flex', alignItems: 'center', marginTop: '1.5rem', color, cursor: 'pointer' }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
              <span style={{ marginRight: '8px', fontWeight: 600 }}>{hovered ? 'Initialize Data Stream' : 'View Data Stream'}</span>
              <ArrowRight size={18} />
            </div>
          </div>
        </Html>
      </Float>
    </group>
  );
}

// Animated Particles traveling between nodes (Data Flow)
function DataParticles({ curve, color }: { curve: THREE.CatmullRomCurve3, color: string }) {
  const ref = useRef<THREE.Group>(null!);
  const [particles] = useState(() => 
    new Array(25).fill(0).map(() => ({ t: Math.random(), speed: 0.001 + Math.random() * 0.002 }))
  );

  useFrame(() => {
    particles.forEach((p, i) => {
      p.t += p.speed;
      if (p.t > 1) p.t = 0;
      const pos = curve.getPointAt(p.t);
      if (ref.current && ref.current.children[i]) {
        ref.current.children[i].position.copy(pos);
      }
    });
  });

  return (
    <group ref={ref}>
      {particles.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
}

export default function SkyWorld() {
  const scroll = useScroll();
  const skyRef = useRef<any>(null);
  
  // High density cloud parameters stretched over the entire scroll path
  const cloudData = useMemo(() => {
    const clouds = [];
    const colors = ['#ffffff', '#fdfdfd', '#f0f4f8', '#e2e8f0'];
    for (let i = 0; i < 90; i++) {
        const z = 20 - Math.random() * 280; // Scatter completely Z back to -260
        const x = (Math.random() - 0.5) * 80;
        const y = (Math.random() - 0.5) * 40 - 5;
        clouds.push({
          position: [x, y, z] as [number, number, number],
          opacity: 0.4 + Math.random() * 0.5,
          speed: 0.1 + Math.random() * 0.3,
          scale: 1.5 + Math.random() * 4,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
    return clouds;
  }, []);

  const sunPos = new THREE.Vector3();

  // Strictly sequential linear Z depths. No overlaps!
  const nodes = [
    { pos: [0, 0, -80], title: 'Smart Campus Manager', desc: 'A real-time event management web application using Firebase Authentication, Firestore, and Chart.js with role-based access and analytics.', color: '#4ade80' },
    { pos: [0, 0, -120], title: 'CI/CD Pipeline', desc: 'Automated testing and deployment using GitHub Actions with proper branching strategy and production workflow.', color: '#60a5fa' },
    { pos: [0, 0, -160], title: 'NetScope', desc: 'A network monitoring tool using Python and shell integration that analyzes data flow from DNS to application layer.', color: '#a78bfa' },
  ];

  // Continuous spline connecting projects perfectly
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(nodes.map(n => new THREE.Vector3(...n.pos)), false, 'catmullrom', 0.5);
  }, []);

  useFrame((state, delta) => {
    const offset = scroll.offset; // strictly 0 to 1
    
    // Smooth cinematic camera z-index flight from +20 down to -255
    const targetZ = THREE.MathUtils.lerp(20, -255, offset);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 4, delta);
    
    // Natural cinematic look mechanics
    const mouseX = (state.pointer.x * Math.PI) / 10;
    const mouseY = (state.pointer.y * Math.PI) / 10;
    
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, mouseX * 2, 2, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, mouseY * 1.5, 2, delta);
    state.camera.rotation.z = THREE.MathUtils.damp(state.camera.rotation.z, -mouseX * 0.05, 2, delta);
    state.camera.rotation.y = THREE.MathUtils.damp(state.camera.rotation.y, -mouseX * 0.10, 2, delta);
    state.camera.rotation.x = THREE.MathUtils.damp(state.camera.rotation.x, mouseY * 0.05, 2, delta);

    // Dynamic Time-of-day sky tracking
    const elevation = THREE.MathUtils.lerp(45, -5, offset * 1.5);
    const azimuth = THREE.MathUtils.lerp(180, 270, offset);
    const phi = THREE.MathUtils.degToRad(90 - elevation);
    const theta = THREE.MathUtils.degToRad(azimuth);
    sunPos.setFromSphericalCoords(100, phi, theta);
    
    if (skyRef.current) {
        skyRef.current.material.uniforms.sunPosition.value.copy(sunPos);
    }
    
    // Atmosphere depth color binding
    if (state.scene.fog) {
        const noonColor = new THREE.Color("#8fbbe3");
        const sunsetColor = new THREE.Color("#ff9e66");
        const nightColor = new THREE.Color("#050810");
        let targetFogColor = noonColor;
        if (offset < 0.5) {
            targetFogColor = noonColor.clone().lerp(sunsetColor, offset * 2);
        } else {
            targetFogColor = sunsetColor.clone().lerp(nightColor, (offset - 0.5) * 2);
        }
        state.scene.fog.color.lerp(targetFogColor, 0.05);
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} color="#fff1e0" />
      
      <Sky ref={skyRef} distance={400000} turbidity={8} rayleigh={2} mieCoefficient={0.005} mieDirectionalG={0.8} />

      {/* Hero Section */}
      <CinematicHtml position={[0, 0, 0]}>
        <div style={{ ...GLASS_STYLE, textAlign: 'center', width: '800px' }}>
          <h1 style={{ fontSize: '4rem', fontWeight: 800 }}>Mrithyunjayan M</h1>
          <p style={{ fontSize: '1.5rem', background: 'linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 600 }}>Cloud Engineer in Progress</p>
          <p style={{ fontSize: '1.2rem', marginTop: '1rem', color: 'rgba(255,255,255,0.7)' }}>Building Scalable Systems, Real-Time Applications, and Cloud-Native Solutions</p>
        </div>
      </CinematicHtml>

      {/* About Section */}
      <CinematicHtml position={[0, 0, -40]}>
        <div style={{ ...GLASS_STYLE, width: '600px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }}>About Me</h2>
          <p style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
            Mrithyunjayan M is a Computer Science student at Coimbatore Institute of Technology with strong skills in Python, JavaScript, MySQL, Shell Scripting, and Network Analysis & Monitoring. He is passionate about Cloud Engineering and DevOps, focusing on scalable systems and automation.
          </p>
        </div>
      </CinematicHtml>

      {/* Connected 3D Nodes representing projects */}
      <Line points={curve.getPoints(100)} color="rgba(165, 180, 252, 0.4)" lineWidth={2} dashed dashSize={1} gapSize={0.5} />
      <DataParticles curve={curve} color="#a5b4fc" />

      {nodes.map((node, i) => (
        <ProjectNode key={i} position={node.pos as [number, number, number]} title={node.title} desc={node.desc} color={node.color} />
      ))}

      {/* Cloud Native Focus Depth Section */}
      <CinematicHtml position={[0, 0, -200]}>
        <div style={{ ...GLASS_STYLE, textAlign: 'center', width: '700px' }}>
          <h2 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1rem' }}>Cloud-Native Focus</h2>
          <p style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.8)' }}>Focused on building cloud-native systems, automating workflows, and understanding real-world infrastructure behavior through hands-on projects.</p>
        </div>
      </CinematicHtml>

      {/* Contact Section at the sunset horizon */}
      <CinematicHtml position={[0, 0, -240]}>
        <div style={{ ...GLASS_STYLE, textAlign: 'center', borderColor: 'rgba(255, 158, 102, 0.4)', boxShadow: '0 8px 32px 0 rgba(255, 158, 102, 0.2)', width: '600px' }}>
          <h2 style={{ fontSize: '3rem', fontWeight: 700, marginBottom: '1rem', color: '#ff9e66' }}>Get in Touch</h2>
          <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)', marginBottom: '1.5rem' }}>Let's build scalable cloud systems together.</p>
          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
            <a href="https://github.com/Jayan1463" target="_blank" rel="noopener noreferrer" style={{ color: 'white', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}><Github size={32} /></a>
            <a href="https://www.linkedin.com/in/mrithyunjayanm" target="_blank" rel="noopener noreferrer" style={{ color: 'white', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}><Linkedin size={32} /></a>
            <a href="mailto:mrithyunjayan1463@gmail.com" style={{ color: 'white', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}><Mail size={32} /></a>
          </div>
        </div>
      </CinematicHtml>

      {/* Massive Volumetric Clouds passing by camera continually */}
      <Clouds material={THREE.MeshBasicMaterial} limit={400}>
        {cloudData.map((c, i) => (
          <Cloud 
            key={i}
            position={c.position}
            opacity={c.opacity}
            speed={c.speed}
            scale={c.scale}
            color={c.color}
            segments={20}
            bounds={[20, 10, 20]}
            volume={15}
          />
        ))}
      </Clouds>
      
      {/* Floating Sparkles everywhere mimicking data dust */}
      <Sparkles count={2000} scale={[100, 40, 250]} position={[0, 0, -80]} size={6} speed={0.4} opacity={0.3} color="#ffffff" />
      <Sparkles count={1000} scale={[100, 40, 250]} position={[0, 0, -80]} size={12} speed={0.2} opacity={0.4} color="#a5b4fc" />
    </>
  );
}
