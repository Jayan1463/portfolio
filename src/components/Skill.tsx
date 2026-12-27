import { Braces, Database, GitBranch, Network, Server, Workflow } from 'lucide-react'
import { FaJava } from 'react-icons/fa'
import { SiJavascript, SiTypescript, SiPostgresql, SiSupabase, SiReact, SiExpo, SiGithubactions, SiFirebase, SiPython, SiHtml5, SiCss, SiGit, SiGithub, SiDocker, SiNodedotjs, SiExpress, SiVercel, SiNextdotjs, SiTailwindcss } from 'react-icons/si'

const marks: Record<string, React.ComponentType<{size:number}>> = {
  Java:FaJava, JavaScript:SiJavascript, TypeScript:SiTypescript, Python:SiPython, SQL:Database,
  React:SiReact, 'React Native':SiReact, 'Next.js':SiNextdotjs, HTML:SiHtml5, CSS:SiCss,
  'Tailwind CSS':SiTailwindcss, 'Node.js':SiNodedotjs, 'Express.js':SiExpress, 'REST APIs':Server,
  Expo:SiExpo, 'Firebase Firestore':SiFirebase, PostgreSQL:SiPostgresql, Supabase:SiSupabase,
  Vercel:SiVercel, Docker:SiDocker, 'GitHub Actions':SiGithubactions, Git:SiGit, GitHub:SiGithub,
  'CI/CD':Workflow, 'Computer Networks':Network, Algorithms:GitBranch, DBMS:Database,
}
export default function Skill({name}: {name:string}) {
  const Mark = marks[name] ?? Braces
  return <span className="skill"><Mark size={22}/>{name}</span>
}
