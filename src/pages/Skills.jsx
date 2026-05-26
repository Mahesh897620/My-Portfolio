import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SectionHeader from '../components/ui/SectionHeader';
import SkillsRadarChart from '../components/SkillsRadarChart';
import SkillsConstellation from '../components/SkillsConstellation';
import TechStackGrid from '../components/TechStackGrid';

const viewOptions = ['Radar Chart', 'Icon Grid'];

const Skills = () => {
  const [activeView, setActiveView] = useState(viewOptions[0]);

  return (
    <section id="skills" className="py-20 lg:py-32 bg-bg-secondary/50">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader title="My Skillset" subtitle="Interactive Visualizations" />

        <div className="flex justify-center my-8">
          <div className="p-1 rounded-full bg-bg-tertiary flex gap-2">
            {viewOptions.map(view => (
              <button
                key={view}
                onClick={() => setActiveView(view)}
                className={`relative px-4 py-2 text-sm font-mono rounded-full transition-colors ${
                  activeView === view ? 'text-bg-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {activeView === view && (
                  <motion.div
                    layoutId="skills-active-view"
                    className="absolute inset-0 bg-neon-cyan rounded-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{view}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative h-[400px] md:h-[500px] w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              {activeView === 'Radar Chart' ? <SkillsRadarChart /> : <TechStackGrid />}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-16">
            <h3 className="text-2xl font-bold text-center text-text-primary mb-8">More Skills</h3>
            <SkillsConstellation />
        </div>
      </div>
    </section>
  );
};

export default Skills;
