import React from 'react';
import { motion } from 'framer-motion';
import { SiFastapi, SiSqlite, SiVite, SiFramer, SiHuggingface, SiLangchain } from 'react-icons/si';
import { FaReact, FaNodeJs, FaPython, FaDocker, FaGitAlt, FaHtml5, FaCss3Alt } from 'react-icons/fa';
import { DiJavascript1 } from "react-icons/di";
import { TbBrandFramerMotion, TbBrandThreejs } from "react-icons/tb";
import useInView from '../hooks/useInView';


const tech = [
  { Icon: FaReact, name: 'React', color: '#61DAFB' },
  { Icon: FaHtml5, name: 'HTML5', color: '#E34F26' },
  { Icon: FaCss3Alt, name: 'CSS3', color: '#1572B6' },
  { Icon: DiJavascript1, name: 'Tailwind CSS', color: '#06B6D4' },
  { Icon: TbBrandFramerMotion, name: 'Framer Motion', color: '#0055FF' },
  { Icon: TbBrandThreejs, name: 'Three.js', color: '#000000' },
  { Icon: FaNodeJs, name: 'Node.js', color: '#339933' },
  { Icon: SiFastapi, name: 'FastAPI', color: '#009688' },
  { Icon: FaPython, name: 'Python', color: '#3776AB' },
  { Icon: SiSqlite, name: 'SQLite', color: '#003B57' },
  { Icon: SiLangchain, name: 'LangChain', color: '#8A2BE2' },
  { Icon: SiHuggingface, name: 'HuggingFace', color: '#FFD21E' },
  { Icon: FaGitAlt, name: 'Git', color: '#F05032' },
  { Icon: FaDocker, name: 'Docker', color: '#2496ED' },
  { Icon: SiVite, name: 'Vite', color: '#646CFF' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const TechStackGrid = () => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <motion.div
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-6"
    >
      {tech.map(({ Icon, name, color }) => (
        <motion.div
          key={name}
          variants={itemVariants}
          className="group relative flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-bg-tertiary/50"
        >
          <Icon 
            className="text-4xl text-text-secondary group-hover:text-white transition-colors"
            style={{ '--glow-color': color }}
          />
          <div 
            className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ 
              boxShadow: `0 0 15px 2px ${color}80`,
              border: `1px solid ${color}40`
            }}
          />
          <p className="text-xs text-center font-mono text-text-secondary group-hover:text-white transition-colors">{name}</p>
          
          {/* Tooltip */}
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-bg-primary border border-neon-cyan/50 rounded-md text-xs text-neon-cyan font-mono opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            {name}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default TechStackGrid;
