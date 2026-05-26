import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import useCountUp from '../hooks/useCountUp';
import SectionHeader from '../components/ui/SectionHeader';
import GlassCard from '../components/ui/GlassCard';
import Timeline from '../components/ui/Timeline';

const stats = [
  { value: 1, label: 'Years Coding', suffix: '+' },
  { value: 10, label: 'Projects', suffix: '+' },
  { value: 3, label: 'Hackathons', suffix: '' },
  { value: 1, label: 'Startup', suffix: '' },
];

const journey = [
  {
    year: '2025',
    title: 'Co-founder, Elder AI Swaram',
    description: 'Co-founded a startup to develop AI-powered solutions for elder care, focusing on creating impactful technology for a vulnerable population.'
  },
  {
    year: '2025',
    title: 'B.Tech in AI & ML',
    description: 'Began my undergraduate studies at Marwadi University, Rajkot, diving deep into the fundamentals of Artificial Intelligence and Machine Learning.'
  },
  {
    year: '2026',
    title: 'OpenEnv Challenge',
    description: 'Successfully completed the OpenEnv Round 1 Challenge by building a SQL Query Writing Environment under time pressure, demonstrating rapid development and backend skills.'
  },
  {
    year: 'Present',
    title: 'Building the Future',
    description: 'Continuing my journey as a first-year student building production-grade software, constantly learning and applying new skills to real-world projects.'
  }
];

const AnimatedStat = ({ value, label, suffix }) => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.5 });
  const count = useCountUp(inView ? value : 0, 2000);
  return (
    <div ref={ref} className="text-center">
      <p className="text-4xl md:text-5xl font-bold text-neon-cyan font-mono">
        {count}{suffix}
      </p>
      <p className="text-sm text-text-secondary uppercase tracking-widest">{label}</p>
    </div>
  );
};

const About = () => {
  return (
    <section id="about" className="py-20 lg:py-32">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader title="About Me" subtitle="My story and stats" />

        <div className="grid lg:grid-cols-5 gap-12 mt-16 items-start">
          {/* Left side: Bio + Journey */}
          <div className="lg:col-span-3">
            <GlassCard>
              <div className="p-8">
                <h3 className="text-2xl font-bold text-text-primary mb-4">Mahesh Thatiparthi</h3>
                <p className="text-neon-cyan font-mono">First-year student building production-grade software.</p>
                <p className="text-text-secondary leading-relaxed mt-4">
                  I'm a B.Tech AI & ML student at Marwadi University (2025-2029) and the co-founder of Elder AI Swaram, an AI-powered elder care venture. My passion lies in building impactful, production-grade software, from scalable back-ends to immersive front-end experiences.
                </p>
                <p className="text-text-secondary leading-relaxed mt-4">
                  I thrive on turning complex ideas into reality, constantly exploring new technologies and applying them to solve real-world problems.
                </p>
              </div>
            </GlassCard>

            <div className="mt-12">
              <h3 className="text-2xl font-bold text-text-primary mb-8">My Journey</h3>
              <Timeline items={journey} />
            </div>
          </div>

          {/* Right side: Photo + Stats */}
          <div className="lg:col-span-2 flex flex-col items-center gap-12">
            <div className="relative w-64 h-72 md:w-80 md:h-96 group">
              <div 
                className="absolute inset-0 bg-bg-secondary animate-hex-glow group-hover:scale-105 transition-transform duration-300"
                style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
              />
              <div 
                className="absolute inset-0 bg-bg-tertiary flex items-center justify-center text-text-secondary font-mono transition-all duration-300 group-hover:opacity-0"
                style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
              >
                [ Photo Placeholder ]
              </div>
               <img 
                src="/profile-pic.png" 
                alt="Mahesh Thatiparthi"
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
              />
            </div>

            <div className="grid grid-cols-2 gap-8 w-full max-w-sm">
              {stats.map(stat => (
                <AnimatedStat key={stat.label} {...stat} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
