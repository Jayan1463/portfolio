import { useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Cloud, Download, Mail, MapPin, Menu, Mountain, Phone, X } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import Preview from './components/Preview'
import Skill from './components/Skill'
import { useScrollPace } from './useScrollPace'
import Scenery from './components/Scenery'

const certificate = 'https://drive.google.com/file/d/1GplNfYDCw_Go62RShNKZB8_LHrv6WZsx/view?usp=sharing'
const skills = [
  ['Programming Languages', 'Java, Python, JavaScript, TypeScript, SQL'],
  ['Core Concepts', 'Data Structures, Algorithms, OOP, DBMS, Computer Networks'],
  ['Frontend', 'React, Next.js, HTML, CSS, Tailwind CSS'],
  ['Backend & APIs', 'Node.js, Express.js, REST APIs'],
  ['Mobile Development', 'React Native, Expo'],
  ['Databases', 'Firebase Firestore, PostgreSQL, Supabase'],
  ['Cloud & DevOps', 'Vercel, Docker, GitHub Actions, CI/CD'],
  ['Developer Tools', 'Git, GitHub'],
]
const projects = [
  {
    name: 'TrailGuard',
    id: 'trail' as const,
    stack: 'React Native, Expo, TypeScript, A* Algorithm, Geospatial Data',
    description: 'I built an off-trail routing engine that uses digital elevation models and least-cost A* pathfinding for wilderness navigation. It accounts for slope limits, terrain resistance and hazards, and estimates route confidence. Hikers can prioritize distance, elevation gain, steepness or traversal cost.',
    links: [],
  },
  {
    name: 'Nexo Cloud',
    id: 'nexo' as const,
    stack: 'React 19, TypeScript, Node.js, Express.js, Firebase, Recharts',
    description: 'I built a real-time server observability platform that collects telemetry and monitors resource usage. Teams can explore logs, configure alert rules, manage incidents and send notifications. Interactive dashboards show activity across workspaces with role-based access.',
    links: [['Live site', 'https://nexo-cloud-jayan1463.azurewebsites.net/']],
  },
  {
    name: 'Kealvi',
    id: 'kealvi' as const,
    stack: 'Next.js, React, TypeScript, Tailwind CSS, Supabase PostgreSQL',
    description: 'I built a full-stack polling workspace where people can collaborate and vote in real time. Supabase and PostgreSQL store polls and responses. I designed the responsive interface with Next.js, TypeScript and Tailwind CSS.',
    links: [['Live site', 'https://kealvi-beta.vercel.app/'], ['GitHub', 'https://github.com/Jayan1463/kealvi.git']],
  },
  {
    name: 'CI/CD Automation',
    id: 'pipeline' as const,
    stack: 'GitHub Actions, Docker, DevOps',
    description: 'I automated application builds and validation in GitHub Actions. Docker containers keep the build environment consistent so the same checks can run on every deployment.',
    links: [['GitHub', 'https://github.com/Jayan1463/Git_Workflow_Project.git']],
  },
]

function Link({href, children}: {href: string, children: string}) {
  return <a href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={16}/></a>
}

function Actions() {
  return <div className="actions">
    <a className="primary" href="/Mrithyunjayan-M-Resume.pdf" download><Download size={18}/>Download Resume</a>
    <Link href="https://github.com/Jayan1463">GitHub</Link>
    <Link href="https://www.linkedin.com/in/mrithyunjayanm">LinkedIn</Link>
  </div>
}

function Header() {
  const [open, setOpen] = useState(false)
  return <header onKeyDown={e => {if (e.key === 'Escape') setOpen(false)}}>
    <a href="#home" aria-label="Mrithyunjayan M home" onClick={() => setOpen(false)}><img width="46" height="42" src="/favicon.svg" alt=""/></a>
    <button className="menu" aria-expanded={open} aria-controls="nav" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    <nav id="nav" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
      {['About', 'Experience', 'Projects', 'Skills', 'Education'].map(item => <a key={item} href={'#'+item.toLowerCase()}>{item}</a>)}
      <a href="#contact" className="contact">Contact <ArrowDown size={16}/></a>
    </nav>
  </header>
}

export default function App() {
  useScrollPace()
  const [clouds, setClouds] = useState(() => {
    try { return localStorage.getItem('portfolio-scene') !== 'orbit' }
    catch { return true }
  })
  function changeScene(showClouds: boolean) {
    setClouds(showClouds)
    try { localStorage.setItem('portfolio-scene', showClouds ? 'clouds' : 'orbit') }
    catch { /* Storage may be disabled in a private window. */ }
  }
  return <div className={clouds ? 'portfolio clouds' : 'portfolio orbit'}>
    <Scenery clouds={clouds}/>
    <div id="home">
      <Header/>
      <div className="intro panel">
        <a className="handle" href="https://github.com/Jayan1463" target="_blank" rel="noreferrer"><SiGithub/> Jayan1463</a>
        <h1>Mrithyunjayan M<span>.</span></h1>
        <p className="role">Full Stack Developer <span>·</span> Computer Science &amp; Engineering Student</p>
        <Actions/>
      </div>
      <div className="controls">
        <a href="#about"><ArrowDown size={18}/>Scroll to explore</a>
        <div className="scenes" role="group" aria-label="Landscape">
          <button aria-pressed={clouds} onClick={() => changeScene(true)}><Cloud/>Clouds</button>
          <button aria-pressed={!clouds} onClick={() => changeScene(false)}><Mountain/>Orbit</button>
        </div>
      </div>
    </div>
    <main>
      <section id="about" className="panel">
        <h2>About me</h2>
        <p>I’m Mrithyunjayan, a full stack developer based in Coimbatore, India. I’m studying Computer Science and Engineering at Coimbatore Institute of Technology.</p>
        <p>At NammaShop UK, I worked on what happens between a customer paying for groceries and the store fulfilling their order. I’m also building TrailGuard to help hikers weigh distance, steepness and terrain when there’s no marked trail.</p>
        <a href="#projects">Explore my projects <ArrowDown size={17}/></a>
      </section>
      <section id="experience" className="panel">
        <h2>Experience</h2>
        <article>
          <div><h3>NammaShop UK</h3><small>Production project</small><Link href="https://www.nammashop.co.uk/">Live website</Link></div>
          <div><h4>Full Stack Developer</h4>
            <p>I developed and maintained a grocery e-commerce platform for UK customers using Next.js, TypeScript, Firebase/Firestore and Vercel.</p>
            <ul>
              <li>Integrated Stripe and PayPal, handled payment webhooks and sent transactional emails through Resend.</li>
              <li>Built customer authentication, role-based admin access, inventory management, checkout and order fulfillment.</li>
              <li>Diagnosed and fixed production issues with payments, order synchronization and customer-facing features.</li>
            </ul>
          </div>
        </article>
        <article>
          <div><h3>Zidio Development</h3><small>May 2026 – June 2026 · Remote</small><Link href={certificate}>Certificate</Link></div>
          <div><h4>Data Science &amp; Analytics Intern</h4><p>I completed a one-month internship focused on data science and analytics.</p></div>
        </article>
      </section>
      <section id="projects">
        <h2 className="panel">Featured projects</h2>
        <div className="work-grid">
        {projects.map(project => <article key={project.name} className="panel">
          <Preview id={project.id} name={project.name}/>
          <div className="story"><h3>{project.name}</h3>
            <p>{project.description}</p>
            <ul className="stack">{project.stack.split(', ').map(item => <li key={item}>{item}</li>)}</ul>
            {project.links.length === 0 && <small>In development</small>}
            {project.links.map(([label, url]) => <Link key={url} href={url}>{label}</Link>)}
          </div>

        </article>)}
        </div>
      </section>
      <section id="skills" className="panel">
        <h2>Technical skills</h2>
        <dl>{skills.map(([group, items]) => <div key={group}><dt>{group}</dt><dd>{items.split(', ').map(item => <Skill key={item} name={item}/>)}</dd></div>)}</dl>
      </section>
      <div className="credentials"><section id="education" className="panel">
        <h2>Education</h2>
        <article><small>2024 – 2028</small><div><h4>B.E. in Computer Science and Engineering</h4><p>Coimbatore Institute of Technology, Coimbatore, India</p></div></article>
        <article><small>2024</small><div><h4>Class XII (HSC)</h4><p>G. Ramaswamy Naidu Matric. Hr. Sec. School</p></div></article>
      </section>
      <section id="certifications" className="panel">
        <h2>Certifications</h2>
        <article><small>2026</small><div><h4>Data Science &amp; Analytics</h4>Zidio Development</div></article>
        <article><small>2025</small><div><h4>Data Structures and Algorithms using Java</h4>Infosys Springboard</div></article>
        <article><small>2025</small><div><h4>Aptis ESOL International Certificate – B2 (CEFR)</h4>British Council</div></article>
      </section>
      </div><footer id="contact" className="panel">
        <a className="top" href="#home" aria-label="Back to top"><ArrowUp/></a>
        <h2>Let’s connect</h2>
        <p><MapPin/> Coimbatore, India</p>
        <a href="mailto:mrithyunjayan1463@gmail.com"><Mail/>mrithyunjayan1463@gmail.com</a>
        <a href="tel:+919865177966"><Phone/>+91 9865177966</a>
        <Actions/>
      </footer>
    </main>
  </div>
}
