import { motion } from 'framer-motion';
import { ChevronDown, Github, Linkedin, Mail, ArrowRight } from 'lucide-react';

const CloudOverlay = () => (
  <>
    <motion.div
      animate={{ x: [-30, 30, -30], y: [-15, 15, -15] }}
      transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
      style={{ position: 'absolute', top: '-15%', right: '-10%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 70%)', filter: 'blur(15px)', zIndex: 1, pointerEvents: 'none', borderRadius: '50%' }}
    />
    <motion.div
      animate={{ x: [30, -30, 30], y: [15, -15, 15] }}
      transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut', delay: 1 }}
      style={{ position: 'absolute', bottom: '-15%', left: '-10%', width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(165,180,252,0.08) 0%, rgba(255,255,255,0) 70%)', filter: 'blur(20px)', zIndex: 1, pointerEvents: 'none', borderRadius: '50%' }}
    />
  </>
);

const SunsetCloudOverlay = () => (
  <>
    <motion.div
      animate={{ x: [-30, 30, -30], y: [-15, 15, -15] }}
      transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
      style={{ position: 'absolute', top: '-15%', right: '-10%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(255,158,102,0.12) 0%, rgba(255,255,255,0) 70%)', filter: 'blur(15px)', zIndex: 1, pointerEvents: 'none', borderRadius: '50%' }}
    />
    <motion.div
      animate={{ x: [30, -30, 30], y: [15, -15, 15] }}
      transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut', delay: 1 }}
      style={{ position: 'absolute', bottom: '-15%', left: '-10%', width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(255,94,98,0.12) 0%, rgba(255,255,255,0) 70%)', filter: 'blur(20px)', zIndex: 1, pointerEvents: 'none', borderRadius: '50%' }}
    />
  </>
);

const DataFlowParticles = () => (
  <div style={{ position: 'absolute', left: '-20px', top: '10px', bottom: '10px', width: '2px', background: 'rgba(255,255,255,0.05)', zIndex: 0 }}>
     <motion.div
       animate={{ top: ['0%', '100%'], opacity: [0, 1, 0] }}
       transition={{ repeat: Infinity, duration: 2.5, ease: 'linear' }}
       style={{ position: 'absolute', width: '4px', height: '25px', background: '#a5b4fc', left: '-1px', borderRadius: '4px', boxShadow: '0 0 12px #a5b4fc', opacity: 0 }}
     />
     <motion.div
       animate={{ top: ['0%', '100%'], opacity: [0, 1, 0] }}
       transition={{ repeat: Infinity, duration: 3.5, ease: 'linear', delay: 1.2 }}
       style={{ position: 'absolute', width: '3px', height: '15px', background: '#fff', left: '-0.5px', borderRadius: '4px', boxShadow: '0 0 8px #fff', opacity: 0 }}
     />
  </div>
);

const ProjectCard = ({ title, description, index }: { title: string, description: string, index: number }) => {
  return (
    <motion.div
      animate={{ y: [0, index % 2 === 0 ? -6 : 6, 0] }}
      transition={{ repeat: Infinity, duration: 3 + index * 0.5, ease: 'easeInOut' }}
      style={{ position: 'relative', width: '100%' }}
    >
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false, amount: 0.5 }}
        transition={{ duration: 0.8, delay: index * 0.15 }}
        whileHover={{ scale: 1.02, boxShadow: '0 0 25px rgba(165, 180, 252, 0.3)', borderColor: 'rgba(165, 180, 252, 0.5)' }}
        whileTap={{ scale: 0.98 }}
        className="glass"
        style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', zIndex: 10, position: 'relative', background: 'rgba(255,255,255,0.03)' }}
      >
        <div style={{ flex: 1, paddingRight: '1rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{title}</h3>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', marginTop: '4px' }}>{description}</p>
        </div>
        <motion.div initial={{ x: 0 }} whileHover={{ x: 6 }} transition={{ type: 'spring', stiffness: 300 }}>
          <ArrowRight size={20} color="rgba(255,255,255,0.8)" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

const sectionStyle = {
  width: '100vw',
  height: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'absolute' as const,
  padding: '5%',
};

export default function OverlayUI() {
  return (
    <div style={{ width: '100vw', height: '500vh', position: 'relative' }}>
      
      {/* 1. Hero Section */}
      <div style={{ ...sectionStyle, top: '0', flexDirection: 'column' }}>
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
        >
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(165, 180, 252, 0.3)', borderColor: 'rgba(165, 180, 252, 0.5)' }}
            className="glass-panel"
            style={{ padding: '3rem 4rem', borderRadius: '24px', textAlign: 'center', maxWidth: '800px', position: 'relative' }}
          >
            <CloudOverlay />
            <div style={{ position: 'relative', zIndex: 10 }}>
              <motion.h1 
                style={{ fontSize: '4rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1rem', lineHeight: '1.2' }}
              >
                Mrithyunjayan M
              </motion.h1>
              <motion.p style={{ fontSize: '1.4rem', color: 'rgba(255,255,255,0.9)', marginBottom: '0.5rem', fontWeight: 500 }}>
                <span className="text-gradient">Cloud Engineer in Progress</span>
              </motion.p>
              <motion.p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.7)', marginBottom: '2rem' }}>
                Building Scalable Systems, Real-Time Applications, and Cloud-Native Solutions
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
                  <p>Scroll to Explore</p>
                  <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                  >
                    <ChevronDown size={24} />
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* 2. About / Horizon Section */}
      <div style={{ ...sectionStyle, top: '100vh', justifyContent: 'flex-start', paddingLeft: '10%' }}>
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut', delay: 0.5 }}
        >
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1, type: 'spring' }}
            whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(165, 180, 252, 0.3)', borderColor: 'rgba(165, 180, 252, 0.5)' }}
            className="glass-panel"
            style={{ padding: '3rem', borderRadius: '20px', maxWidth: '500px', position: 'relative' }}
          >
            <CloudOverlay />
            <div style={{ position: 'relative', zIndex: 10 }}>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }} className="text-gradient">
                About Me
              </h2>
              <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
                Mrithyunjayan M is a Computer Science student at Coimbatore Institute of Technology with strong skills in Python, JavaScript, MySQL, Shell Scripting, and Network Analysis & Monitoring. He is passionate about Cloud Engineering and DevOps, focusing on scalable systems and automation.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* 3. Projects Section */}
      <div style={{ ...sectionStyle, top: '200vh', justifyContent: 'flex-end', paddingRight: '10%' }}>
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut', delay: 1 }}
        >
          <motion.div 
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1, type: 'spring' }}
            whileHover={{ scale: 1.01, boxShadow: '0 0 30px rgba(165, 180, 252, 0.2)', borderColor: 'rgba(165, 180, 252, 0.4)' }}
            className="glass-panel"
            style={{ padding: '3rem', borderRadius: '20px', maxWidth: '600px', position: 'relative' }}
          >
            <CloudOverlay />
            <div style={{ position: 'relative', zIndex: 10 }}>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '2rem' }} className="text-gradient">
                Projects
              </h2>
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '1.5rem', zIndex: 10 }}>
                <DataFlowParticles />
                <ProjectCard 
                  index={0}
                  title="Smart Campus Manager" 
                  description="A real-time event management web application using Firebase Authentication, Firestore, and Chart.js with role-based access and analytics."
                />
                <ProjectCard 
                  index={1}
                  title="CI/CD Pipeline" 
                  description="Automated testing and deployment using GitHub Actions with proper branching strategy and production workflow."
                />
                <ProjectCard 
                  index={2}
                  title="NetScope" 
                  description="A network monitoring tool using Python and shell integration that analyzes data flow from DNS to application layer."
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* 4. Experience / Depth Section */}
      <div style={{ ...sectionStyle, top: '300vh', justifyContent: 'center' }}>
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut', delay: 0.2 }}
        >
          <motion.div 
            initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(165, 180, 252, 0.3)', borderColor: 'rgba(165, 180, 252, 0.5)' }}
            className="glass-panel"
            style={{ padding: '4rem', borderRadius: '24px', textAlign: 'center', maxWidth: '700px', position: 'relative' }}
          >
            <CloudOverlay />
            <div style={{ position: 'relative', zIndex: 10 }}>
              <h2 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1rem', letterSpacing: '-0.02em' }}>
                Cloud-Native Focus
              </h2>
              <p style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.8)' }}>
                Focused on building cloud-native systems, automating workflows, and understanding real-world infrastructure behavior through hands-on projects.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* 5. Sunset / Contact Section */}
      <div style={{ ...sectionStyle, top: '400vh', flexDirection: 'column' }}>
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 0.8 }}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1 }}
            whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(255, 158, 102, 0.3)', borderColor: 'rgba(255, 158, 102, 0.6)' }}
            className="glass-panel"
            style={{ padding: '4rem 5rem', borderRadius: '24px', textAlign: 'center', maxWidth: '600px', border: '1px solid rgba(255, 158, 102, 0.3)', position: 'relative' }}
          >
            <SunsetCloudOverlay />
            <div style={{ position: 'relative', zIndex: 10 }}>
              <h2 style={{ fontSize: '3rem', fontWeight: 700, marginBottom: '1rem', background: 'linear-gradient(135deg, #ff9e66 0%, #ff5e62 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Get in Touch
              </h2>
              <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)', marginBottom: '1.5rem' }}>
                Let's build scalable cloud systems together.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '2rem', fontSize: '1.1rem', color: 'rgba(255,255,255,0.9)' }}>
                <p>Email: mrithyunjayan1463@gmail.com</p>
                <p>Phone: 9865177966</p>
              </div>
              <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
                <motion.a whileHover={{ y: -5, scale: 1.1 }} href="https://github.com/Jayan1463" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}><Github size={32} /></motion.a>
                <motion.a whileHover={{ y: -5, scale: 1.1 }} href="https://www.linkedin.com/in/mrithyunjayanm" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}><Linkedin size={32} /></motion.a>
                <motion.a whileHover={{ y: -5, scale: 1.1 }} href="mailto:mrithyunjayan1463@gmail.com" style={{ color: 'white' }}><Mail size={32} /></motion.a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

    </div>
  );
}
