import React from 'react';
import SectionHeader from '../components/ui/SectionHeader';
import GlassCard from '../components/ui/GlassCard';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const experienceItems = [
  {
    date: '2023 - Present',
    title: 'Co-founder & Lead Developer',
    company: 'Stealth Startup',
    description: 'Led the technical development of a novel AI-powered platform. Responsible for full-stack architecture, database design, and machine learning model integration. Grew the user base from 0 to 10k in the first six months.'
  },
  {
    date: '2024',
    title: 'Winner - AI Innovation Challenge',
    company: 'TechCrunch Disrupt',
    description: 'Developed a real-time sign language translation app using computer vision and transformer models. Won first place among 100+ teams for technical complexity and social impact.'
  },
  {
    date: '2023',
    title: 'B.S. in Computer Science',
    company: 'University of Innovation',
    description: 'Graduated with honors, focusing on artificial intelligence and distributed systems. Published research on efficient neural network pruning techniques.'
  },
];

const Experience = () => {
  return (
    <section id="experience" className="py-20 lg:py-32">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader title="Experience" subtitle="My Professional Timeline" />
        <div className="mt-16">
          {experienceItems.map((item, index) => (
            <ExperienceCard key={index} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

const ExperienceCard = ({ item, index }) => {
    const { ref, inView } = useInView({
        triggerOnce: true,
        threshold: 0.2
    });

    const variants = {
        hidden: { opacity: 0, x: index % 2 === 0 ? -100 : 100 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: 'easeOut' } }
    };

    return (
        <motion.div
            ref={ref}
            variants={variants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            className="mb-8"
        >
            <GlassCard
                className={`border-l-4 ${index % 2 === 0 ? 'border-neon-cyan' : 'border-neon-purple'}`}
            >
                <div className="p-6">
                    <p className="text-sm font-mono text-text-secondary mb-1">{item.date}</p>
                    <h3 className="text-xl font-bold text-text-primary">{item.title}</h3>
                    <p className="text-md font-semibold text-neon-cyan mb-3">{item.company}</p>
                    <p className="text-text-secondary text-sm">{item.description}</p>
                </div>
            </GlassCard>
        </motion.div>
    );
};


export default Experience;
