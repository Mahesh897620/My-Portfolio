import React from 'react';
import { motion } from 'framer-motion';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';
import { FaReact, FaPython, FaNodeJs, FaGitAlt, FaCube } from 'react-icons/fa';
import { SiTailwindcss, SiFastapi, SiSqlite, SiFirebase, SiFramer, SiVite, SiHuggingface } from 'react-icons/si';

const SkillsSection = () => {
  const skillsData = [
    { subject: 'Frontend', A: 85 },
    { subject: 'Backend', A: 75 },
    { subject: 'AI/ML', A: 70 },
    { subject: 'DevOps', A: 60 },
    { subject: 'Design', A: 65 },
  ];

  const techStack = [
    { Icon: FaReact, name: 'React', color: '#61DAFB' },
    { Icon: FaPython, name: 'Python', color: '#FFD43B' },
    { Icon: FaNodeJs, name: 'Node.js', color: '#68A063' },
    { Icon: SiTailwindcss, name: 'Tailwind', color: '#00D9FF' },
    { Icon: SiFastapi, name: 'FastAPI', color: '#009688' },
    { Icon: SiSqlite, name: 'SQLite', color: '#003B57' },
    { Icon: SiFirebase, name: 'Firebase', color: '#FFCA28' },
    { Icon: FaGitAlt, name: 'Git', color: '#F05032' },
    { Icon: SiFramer, name: 'Framer', color: '#0055FF' },
    { Icon: SiVite, name: 'Vite', color: '#646CFF' },
    { Icon: SiHuggingface, name: 'HuggingFace', color: '#FFD21E' },
    { Icon: FaCube, name: 'Three.js', color: '#FFFFFF' },
  ];

  return (
    <section id="skills" className="relative py-24 px-4 bg-bg-primary">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-white mb-4 pb-4 border-b-2 border-neon-cyan inline-block"
        >
          Skills & Tech
        </motion.h2>

        <div className="grid md:grid-cols-2 gap-12 mt-12">
          {/* Radar Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-bg-tertiary/50 p-8 rounded-lg border border-neon-cyan/20"
          >
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={skillsData}>
                <PolarGrid stroke="#00f5ff33" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#ffffff', fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#ffffff', fontSize: 12 }} />
                <Radar name="Proficiency" dataKey="A" stroke="#00f5ff" fill="#00f5ff" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Tech Grid */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-3 gap-6"
          >
            {techStack.map((tech, index) => {
              const { Icon, name, color } = tech;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{
                    scale: 1.1,
                    textShadow: `0 0 20px ${color}`,
                  }}
                  className="flex flex-col items-center gap-2 p-4 rounded-lg bg-bg-tertiary/30 hover:bg-bg-tertiary/50 transition-all cursor-pointer"
                  style={{
                    borderColor: color,
                    borderWidth: '1px',
                  }}
                >
                  <Icon size={40} color={color} />
                  <p className="text-xs font-mono text-text-secondary text-center">{name}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
