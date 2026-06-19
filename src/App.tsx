import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Scroll, ScrollControls, useScroll } from '@react-three/drei';
import { Award, BriefcaseBusiness, ChevronDown, Code, Download, ExternalLink, Globe, Mail, MapPin, Phone } from 'lucide-react';
import * as THREE from 'three';
import { SkyWorld } from './components/SkyWorld';

const MAX_DEPTH = 30;

const skillGroups = [
  {
    title: 'Programming',
    items: ['TypeScript', 'JavaScript', 'Python', 'C++', 'C']
  },
  {
    title: 'Frontend',
    items: ['React.js', 'Next.js', 'HTML5', 'CSS3', 'Tailwind CSS']
  },
  {
    title: 'Backend & Data',
    items: ['Node.js', 'Express.js', 'Firebase', 'Firestore', 'MySQL']
  },
  {
    title: 'Cloud & DevOps',
    items: ['GitHub Actions', 'CI/CD', 'Vercel', 'GitHub Pages', 'Docker (Learning)', 'AWS (Learning)']
  },
  {
    title: 'Tools',
    items: ['Git', 'GitHub', 'VS Code', 'Firebase Console', 'Postman']
  }
];

const projects = [
  {
    title: 'NammaShop',
    eyebrow: 'Grocery E-Commerce Platform',
    description: 'Production-ready grocery e-commerce platform for UK-based Indian grocery businesses with admin control, authentication, order management, inventory, category hierarchy, promotional banners, and free-shipping campaigns.',
    technologies: ['Next.js', 'React', 'TypeScript', 'Firebase', 'Firestore', 'Tailwind CSS', 'Vercel'],
    preview: 'commerce',
    links: [
      { label: 'Visit Live Website', href: '#', pending: true },
      { label: 'Case Study', href: '#', pending: true }
    ]
  },
  {
    title: 'Nexo Cloud',
    eyebrow: 'Cloud Infrastructure Monitoring',
    description: 'Cloud infrastructure monitoring platform for resource monitoring, infrastructure metrics visualization, real-time analytics dashboards, and performance tracking.',
    technologies: ['React', 'Cloud Monitoring Concepts', 'Dashboard Development'],
    preview: 'cloud',
    links: [
      { label: 'Live Demo', href: '#', pending: true },
      { label: 'GitHub', href: '#', pending: true }
    ]
  },
  {
    title: 'NetScope',
    eyebrow: 'Network Monitoring & Analytics',
    description: 'Network monitoring and analytics platform focused on traffic visualization, performance monitoring, analytics dashboards, and real-time network insight.',
    technologies: ['Network Analytics', 'Real-Time Monitoring', 'Dashboard UI'],
    preview: 'network',
    links: [
      { label: 'Live Demo', href: '#', pending: true },
      { label: 'GitHub', href: '#', pending: true }
    ]
  },
  {
    title: 'Smart Campus Manager',
    eyebrow: 'Campus Management Application',
    description: 'Campus management application for educational institutions covering student management, academic management, administrative workflows, and structured data management.',
    technologies: ['Web Application', 'Data Management', 'Admin Workflows'],
    preview: 'campus',
    links: [
      { label: 'Live Demo', href: '#', pending: true },
      { label: 'GitHub', href: '#', pending: true }
    ]
  },
  {
    title: 'CI/CD Automation Projects',
    eyebrow: 'GitHub Actions Automation',
    description: 'Automation projects for continuous integration, build validation, automated deployment, and workflow automation.',
    technologies: ['GitHub Actions', 'CI/CD', 'Git'],
    preview: 'automation',
    links: [
      { label: 'Workflow Repo', href: '#', pending: true },
      { label: 'GitHub', href: '#', pending: true }
    ]
  }
];

const learningTopics = [
  {
    title: 'System Design',
    detail: 'Scalable architecture, reliability, caching, and API design.'
  },
  {
    title: 'Docker',
    detail: 'Containerized development and deployment workflows.'
  },
  {
    title: 'AWS',
    detail: 'Cloud fundamentals, hosting, storage, monitoring, and deployment.'
  },
  {
    title: 'Cloud Native',
    detail: 'Kubernetes, CI/CD, observability, and resilient services.'
  }
];

const certifications = [
  'Infosys Springboard: HTML5, CSS3, JavaScript',
  'British Council: Aptis ESOL International Certificate',
  'HP LIFE: Certified Entrepreneurship Instructor',
  'HP LIFE: Accredited Business Communicator',
  'HP LIFE: Certified Innovation Leader (CIL)',
  'Indra Institute of Education: Back-end Developer Course'
];

const achievements = [
  'Open Source Contributor to Kubernetes',
  'Freelance Full-Stack Developer',
  'Built production-ready e-commerce applications',
  'Completed multiple industry certifications',
  'Developed cloud and DevOps-focused projects'
];

function seededRandom(seed: number) {
  let value = seed;

  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStarPositions(count: number, spreadX: number, spreadY: number, depth: number, seed: number) {
  const random = seededRandom(seed);
  const arr = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    arr[i * 3] = (random() - 0.5) * spreadX;
    arr[i * 3 + 1] = (random() - 0.5) * spreadY;
    arr[i * 3 + 2] = -random() * depth;
  }

  return arr;
}

function cameraDepthFromScroll(offset: number) {
  const t = THREE.MathUtils.smoothstep(offset, 0, 1);
  return -THREE.MathUtils.lerp(0, MAX_DEPTH, t);
}

function CameraRig() {
  const scroll = useScroll();
  const cameraGroup = useRef<THREE.Group>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useFrame((state, delta) => {
    if (!cameraGroup.current) return;

    const targetZ = cameraDepthFromScroll(scroll.offset);
    const targetY = THREE.MathUtils.lerp(0, -1.25, THREE.MathUtils.smoothstep(scroll.offset, 0, 1));

    cameraGroup.current.position.z = THREE.MathUtils.damp(cameraGroup.current.position.z, targetZ, 5.2, delta);
    cameraGroup.current.position.y = THREE.MathUtils.damp(cameraGroup.current.position.y, targetY, 4.8, delta);

    if (cameraRef.current) {
      cameraRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.08;
    }
  });

  return (
    <group ref={cameraGroup}>
      <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 0, 5]} fov={56} near={0.1} far={1000} />
    </group>
  );
}

function WarpStars() {
  const scroll = useScroll();
  const coreRef = useRef<THREE.Points>(null);
  const denseRef = useRef<THREE.Points>(null);

  const corePositions = useMemo(() => {
    return makeStarPositions(1800, 120, 80, 220, 1463);
  }, []);

  const densePositions = useMemo(() => {
    return makeStarPositions(3200, 140, 90, 260, 2028);
  }, []);

  useFrame((_state, delta) => {
    const speed = 20 + scroll.offset * 50;

    const moveStars = (points: THREE.Points | null, spreadX: number, spreadY: number, depth: number) => {
      if (!points) return;
      const pos = points.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 2] += speed * delta;
        if (pos[i + 2] > 8) {
          pos[i] = (Math.random() - 0.5) * spreadX;
          pos[i + 1] = (Math.random() - 0.5) * spreadY;
          pos[i + 2] = -depth - Math.random() * depth;
        }
      }
      points.geometry.attributes.position.needsUpdate = true;
    };

    moveStars(coreRef.current, 120, 80, 220);
    moveStars(denseRef.current, 140, 90, 260);

    if (denseRef.current) {
      const denseMat = denseRef.current.material as THREE.PointsMaterial;
      denseMat.opacity = THREE.MathUtils.lerp(0.08, 0.58, THREE.MathUtils.smoothstep(scroll.offset, 0.72, 1));
    }
  });

  return (
    <>
      <points ref={coreRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[corePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#d7e7ff" size={0.16} sizeAttenuation transparent opacity={0.62} depthWrite={false} />
      </points>

      <points ref={denseRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[densePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#9cc4ff" size={0.12} sizeAttenuation transparent opacity={0.12} depthWrite={false} />
      </points>
    </>
  );
}

function Scene() {
  const scroll = useScroll();
  const scrollRef = useRef(0);

  useFrame(() => {
    scrollRef.current = scroll.offset;
  });

  return (
    <>
      <CameraRig />
      <SkyWorld scrollRef={scrollRef} />
      <WarpStars />
    </>
  );
}

function HtmlSections() {
  const stackRef = useRef<HTMLDivElement>(null);
  const scroll = useScroll();

  useFrame(() => {
    if (!stackRef.current) return;
    stackRef.current.style.setProperty('--scroll-progress', scroll.offset.toFixed(4));
  });

  return (
    <div ref={stackRef} className="section-stack">
      <section className="hero-section active-layer">
        <div className="glass-panel hero-panel" style={{ pointerEvents: 'auto' }}>
          <span className="pill-badge">GitHub: Jayan1463</span>
          <h1 className="hero-title">Mrithyunjayan M</h1>
          <p className="hero-subtitle">CSE Student | Open Source Contributor to Kubernetes | Full-Stack Developer | Cloud & DevOps Enthusiast</p>
          <div className="hero-actions">
            <a href="https://github.com/Jayan1463" target="_blank" rel="noreferrer" className="btn-primary btn-cta">
              <Code size={18} /> GitHub
            </a>
            <a href="/Mrithyunjayan-M-Resume.txt" download className="btn-primary" style={{ background: 'transparent' }}>
              <Download size={18} /> Download Resume
            </a>
            <a href="https://orcid.org/0009-0002-2060-9078" target="_blank" rel="noreferrer" className="btn-primary" style={{ background: 'transparent' }}>
              <ExternalLink size={18} /> ORCID
            </a>
          </div>
        </div>
        <div className="scroll-indicator">
          <span style={{ fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase' }}>Scroll down to explore</span>
          <ChevronDown size={24} color="#5865f2" />
        </div>
      </section>

      <section className="project-section active-layer centered-section">
        <div className="glass-panel project-card single-card">
          <span className="pill-badge">About Me</span>
          <h2 className="project-title">Full-stack builder moving toward cloud and DevOps engineering.</h2>
          <p className="project-desc">I am a Computer Science Engineering student at Coimbatore Institute of Technology with a strong interest in Full-Stack Development, Cloud Computing, DevOps, and Open Source Software. I enjoy building production-ready applications, automating workflows, and contributing to large-scale open-source projects.</p>
          <p className="project-desc">I have experience developing real-world web applications with React, Next.js, Firebase, Node.js, and TypeScript. Alongside development, I am actively learning System Design, Docker, AWS, and cloud-native technologies.</p>
          <div className="quick-facts">
            <span><MapPin size={16} /> Coimbatore, Tamil Nadu, India</span>
            <span><BriefcaseBusiness size={16} /> Freelance Full-Stack Developer</span>
            <span><Award size={16} /> Kubernetes Website Contributor</span>
          </div>
        </div>
      </section>

      <section className="project-section active-layer centered-section">
        <div className="section-content-wrap split-grid">
          <div className="glass-panel project-card">
            <span className="pill-badge">Education</span>
            <h2 className="project-title">B.E. Computer Science and Engineering</h2>
            <p className="project-desc">Coimbatore Institute of Technology (CIT), Coimbatore</p>
            <div className="meta-line">2024 - 2028</div>
          </div>
          <div className="glass-panel project-card">
            <span className="pill-badge">Experience</span>
            <h2 className="project-title">Freelance Full-Stack Developer</h2>
            <p className="project-desc">2025 - Present | Remote, India</p>
            <ul className="clean-list">
              <li>Developed custom web applications for clients.</li>
              <li>Built responsive user interfaces and production-ready authentication systems.</li>
              <li>Integrated cloud databases and managed deployment workflows.</li>
              <li>Optimized application performance, scalability, and release quality.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="project-section active-layer centered-section">
        <div className="section-content-wrap">
          <div className="glass-panel project-card single-card">
            <span className="pill-badge">Open Source</span>
            <h2 className="project-title">Kubernetes Official Website Contributor</h2>
            <p className="project-desc">Individual contributor participating in open-source development workflows, creating pull requests, collaborating with maintainers, and working with Git-based contribution processes.</p>
            <div className="inline-actions">
              <a href="https://github.com/Jayan1463" target="_blank" rel="noreferrer" className="btn-primary" style={{ background: 'transparent' }}>
                <Code size={18} /> GitHub Profile
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="project-section active-layer centered-section skills-section">
        <div className="section-content-wrap">
          <div className="glass-panel project-card projects-intro-card">
            <span className="pill-badge">Technical Skills</span>
            <h2 className="project-title">Tools I use to build and ship.</h2>
          </div>
          <div className="skills-grid">
            {skillGroups.map((group) => (
              <div className="glass-panel skill-card" key={group.title}>
                <h3>{group.title}</h3>
                <div className="tag-list">
                  {group.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="project-section active-layer centered-section">
        <div className="section-content-wrap">
          <div className="glass-panel project-card projects-intro-card">
            <span className="pill-badge">Currently Learning</span>
            <h2 className="project-title">Sharpening the cloud engineering path.</h2>
            <p className="project-desc" style={{ marginBottom: 0 }}>Focused learning areas that support full-stack delivery, infrastructure thinking, and cloud-native engineering.</p>
          </div>
          <div className="learning-grid">
            {learningTopics.map((topic) => (
              <div className="glass-panel learning-card" key={topic.title}>
                <span className="learning-orbit" />
                <h3>{topic.title}</h3>
                <p>{topic.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="project-section projects-section active-layer centered-section">
        <div className="section-content-wrap">
          <div className="glass-panel project-card projects-intro-card">
            <span className="pill-badge">Featured Projects</span>
            <h2 className="project-title">Production apps, monitoring systems, and automation work.</h2>
            <p className="project-desc" style={{ marginBottom: 0 }}>A focused project set across full-stack products, infrastructure dashboards, campus systems, and CI/CD workflows.</p>
          </div>
          <div className="projects-grid floating-projects">
            {projects.map((project, index) => (
              <div className="glass-panel project-card float-card" style={{ animationDelay: `${index * 0.18}s` }} key={project.title}>
                <div className={`project-preview project-preview-${project.preview}`}>
                  <i />
                  <i />
                  <i />
                </div>
                <span className="project-eyebrow">{project.eyebrow}</span>
                <h3 className="project-title small-title">{project.title}</h3>
                <p className="project-desc" style={{ marginBottom: 0 }}>{project.description}</p>
                <div className="tag-list compact-tags">
                  {project.technologies.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
                <div className="project-actions">
                  {project.links.map((link) => (
                    <a
                      href={link.href}
                      target={link.pending ? undefined : '_blank'}
                      rel={link.pending ? undefined : 'noreferrer'}
                      className={`project-link ${link.pending ? 'pending-link' : ''}`}
                      onClick={(event) => {
                        if (link.pending) event.preventDefault();
                      }}
                      key={`${project.title}-${link.label}`}
                    >
                      {link.label}
                      {link.pending ? <span>Coming soon</span> : <ExternalLink size={14} />}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="project-section active-layer centered-section">
        <div className="section-content-wrap split-grid">
          <div className="glass-panel project-card">
            <span className="pill-badge">Certifications</span>
            <h2 className="project-title">Learning through industry programs.</h2>
            <ul className="clean-list">
              {certifications.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="glass-panel project-card">
            <span className="pill-badge">Achievements</span>
            <h2 className="project-title">Milestones so far.</h2>
            <ul className="clean-list">
              {achievements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="project-section active-layer centered-section contact-section">
        <div className="section-content-wrap contact-wrap">
          <div className="glass-panel project-card contact-card">
            <span className="pill-badge">Reach Out</span>
            <h2 className="project-title">Let’s Connect</h2>
            <p className="project-desc">Let’s build scalable cloud systems together.</p>

            <div className="contact-actions">
              <a href="mailto:mrithyunjayan1463@gmail.com" className="btn-primary" style={{ background: 'transparent', justifyContent: 'center' }}>
                <Mail size={18} /> mrithyunjayan1463@gmail.com
              </a>
              <a href="tel:9865177966" className="btn-primary" style={{ background: 'transparent', justifyContent: 'center' }}>
                <Phone size={18} /> 9865177966
              </a>
              <a href="/Mrithyunjayan-M-Resume.txt" download className="btn-primary btn-cta" style={{ justifyContent: 'center' }}>
                <Download size={18} /> Download Resume
              </a>
              <a href="https://orcid.org/0009-0002-2060-9078" target="_blank" rel="noreferrer" className="btn-primary" style={{ background: 'transparent', justifyContent: 'center' }}>
                <ExternalLink size={18} /> ORCID: 0009-0002-2060-9078
              </a>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
                <a href="https://github.com/Jayan1463" target="_blank" rel="noreferrer" className="btn-primary" style={{ padding: '12px', borderRadius: '50%' }}>
                  <Code size={24} />
                </a>
                <a href="https://www.linkedin.com/in/mrithyunjayanm" target="_blank" rel="noreferrer" className="btn-primary" style={{ padding: '12px', borderRadius: '50%' }}>
                  <Globe size={24} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoaded(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <div
        className="loader-container"
        style={{
          opacity: loaded ? 0 : 1,
          pointerEvents: loaded ? 'none' : 'all'
        }}
      >
        <h2 style={{ fontSize: '2rem', letterSpacing: '4px', textTransform: 'uppercase', color: '#fff', background: 'linear-gradient(90deg, #5865f2, #00ccff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Initializing Cloud Environment
        </h2>
        <div className="loader-bar">
          <div className="loader-progress" style={{ width: loaded ? '100%' : '50%' }}></div>
        </div>
      </div>

      <div className="canvas-container">
        <Canvas>
          <Suspense fallback={null}>
            <ScrollControls pages={12} damping={0.14} distance={1.06}>
              <Scene />
              <Scroll html style={{ width: '100vw', height: '100vh' }}>
                <HtmlSections />
              </Scroll>
            </ScrollControls>
          </Suspense>
        </Canvas>
      </div>
    </>
  );
}
