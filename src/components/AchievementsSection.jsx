import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import SectionHeader from './ui/SectionHeader';
import GlassCard from './ui/GlassCard';
import { Trophy, Zap, Rocket, GraduationCap } from 'lucide-react';

const achievements = [
  {
    id: 1,
    category: 'Competition',
    icon: Trophy,
    title: 'OpenEnv Round 1',
    issuer: 'SQL Query Writing Environment',
    date: '2025',
    badge: 'Completed',
    description: 'Built and deployed a SQL benchmark environment under time pressure. FastAPI backend, SQLite database, Pydantic v2 validation. Deployed to HuggingFace Spaces and GitHub.',
  },
  {
    id: 2,
    category: 'Hackathon',
    icon: Zap,
    title: 'AMD Slingshot Hackathon 2026',
    issuer: 'NutriSense AI — Food & Health App',
    date: '2026',
    badge: 'Hackathon',
    description: 'Built NutriSense AI — an app leveraging AI to help individuals build better food habits through smart meal tracking and personalized recommendations.',
  },
  {
    id: 3,
    category: 'Startup',
    icon: Rocket,
    title: 'Elder AI Swaram',
    issuer: 'Co-founder & Builder',
    date: '2025 — Present',
    badge: 'Founder',
    description: 'Co-founded an AI-powered elder care startup. Building solutions to improve quality of life for elderly individuals using AI and modern web technology.',
  },
  {
    id: 4,
    category: 'Academics',
    icon: GraduationCap,
    title: 'B.Tech AI & ML',
    issuer: 'Marwadi University, Rajkot',
    date: '2025 — 2029',
    badge: 'Student',
    description: 'First-year student specializing in Artificial Intelligence and Machine Learning. Building production software alongside academics.',
  },
];

const AchievementsSection = () => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });

  return (
    <section id="achievements" ref={ref} className="py-20 bg-bg-secondary/50">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader
          title="Achievements"
          subtitle="Competitions, certifications & milestones"
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {achievements.map((achievement, index) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              index={index}
              inView={inView}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

const AchievementCard = ({ achievement, index, inView }) => {
  const Icon = achievement.icon;

  const variants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, delay: index * 0.1 },
    },
  };

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
    >
      <GlassCard className="border-t-2 border-neon-purple h-full flex flex-col p-6">
        {/* Icon + Badge */}
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 rounded-lg bg-neon-purple/20">
            <Icon className="text-neon-purple" size={24} />
          </div>
          <span className="px-3 py-1 text-xs font-bold bg-neon-cyan/20 text-neon-cyan rounded-full">
            {achievement.badge}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-text-primary mb-1">{achievement.title}</h3>

        {/* Issuer */}
        <p className="text-sm text-neon-cyan font-mono mb-2">{achievement.issuer}</p>

        {/* Description */}
        <p className="text-sm text-text-secondary mb-4 flex-grow">
          {achievement.description}
        </p>

        {/* Date */}
        <p className="text-xs text-text-tertiary font-mono">{achievement.date}</p>
      </GlassCard>
    </motion.div>
  );
};

export default AchievementsSection;
