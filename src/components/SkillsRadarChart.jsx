import React from 'react';
import { useInView } from 'react-intersection-observer';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../context/ThemeContext';

const skillsData = [
  { subject: 'Frontend', A: 90, fullMark: 100 },
  { subject: 'Backend', A: 85, fullMark: 100 },
  { subject: 'AI/ML', A: 75, fullMark: 100 },
  { subject: 'DevOps', A: 65, fullMark: 100 },
  { subject: 'React', A: 95, fullMark: 100 },
  { subject: 'Python', A: 88, fullMark: 100 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-bg-tertiary/80 backdrop-blur-sm border border-neon-purple/50 rounded-md font-mono text-sm">
        <p className="label text-text-primary">{`${label} : ${payload[0].value}%`}</p>
      </div>
    );
  }
  return null;
};

const SkillsRadarChart = () => {
  const { theme } = useTheme();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.5 });

  const animatedData = skillsData.map(entry => ({
    ...entry,
    A: inView ? entry.A : 0,
  }));

  return (
    <div ref={ref} className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart 
          cx="50%" 
          cy="50%" 
          outerRadius="80%" 
          data={animatedData}
          style={{ transition: 'all 1s ease-out' }}
        >
          <PolarGrid stroke="var(--color-text-tertiary)" strokeOpacity={0.3} />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: 'var(--color-text-secondary)', fontSize: 14, fontFamily: 'monospace' }} 
          />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar 
            name="Mahesh" 
            dataKey="A" 
            stroke="var(--neon-purple)" 
            fill="var(--neon-cyan)" 
            fillOpacity={0.4} 
            strokeWidth={2}
            dot={{ r: 4, fill: 'var(--neon-cyan)', stroke: 'var(--neon-purple)', strokeWidth: 2 }}
            animationDuration={1000}
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SkillsRadarChart;
