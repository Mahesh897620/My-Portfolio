import React from 'react';
import { motion } from 'framer-motion';

const AboutSection = () => {
  const timelineItems = [
    { year: '2025', title: 'B.Tech AI & ML', description: 'Marwadi University' },
    { year: '2025', title: 'Co-founded Elder AI', description: 'Swaram Startup' },
    { year: '2024', title: 'Started building', description: 'Production software' },
  ];

  const stats = [
    { label: 'Projects', value: '10+' },
    { label: 'Hackathons', value: '3' },
    { label: 'Startups', value: '1' },
    { label: 'Experience', value: '1+ Yr' },
  ];

  return (
    <section id="about" className="relative py-24 px-4 bg-bg-primary">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-white mb-4 pb-4 border-b-2 border-neon-cyan inline-block"
        >
          About Me
        </motion.h2>

        <div className="grid md:grid-cols-2 gap-12 mt-12">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-8"
          >
            <p className="text-lg text-text-secondary leading-relaxed">
              I'm <span className="text-neon-cyan font-semibold">Mahesh Thatiparthi</span>, a first-year B.Tech AI & ML student at <span className="text-neon-cyan font-semibold">Marwadi University</span>, Rajkot. 
              I co-founded <span className="text-neon-cyan font-semibold">Elder AI Swaram</span> — an AI-powered elder care startup. 
              I build production-grade full-stack web apps and AI integrations.
            </p>

            {/* Timeline */}
            <div className="space-y-6">
              {timelineItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-4"
                >
                  <div className="relative flex flex-col items-center">
                    <div className="w-4 h-4 rounded-full bg-neon-cyan mt-1" />
                    {index < timelineItems.length - 1 && (
                      <div className="w-0.5 h-16 bg-neon-cyan/30 mt-2" />
                    )}
                  </div>
                  <div className="pb-6">
                    <p className="text-neon-cyan font-mono font-bold">{item.year}</p>
                    <p className="text-text-primary font-semibold">{item.title}</p>
                    <p className="text-text-secondary text-sm">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col items-center"
          >
            {/* Profile Circle */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-48 h-48 rounded-full bg-gradient-to-br from-neon-cyan via-neon-purple to-neon-cyan p-1 mb-12"
            >
              <div className="w-full h-full rounded-full bg-bg-secondary flex items-center justify-center">
                <span className="text-5xl font-black text-neon-cyan">MT</span>
              </div>
            </motion.div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4 w-full">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 bg-bg-tertiary/50 rounded-lg border border-neon-cyan/20 text-center hover:border-neon-cyan/50 transition-all"
                >
                  <p className="text-2xl font-bold text-neon-cyan">{stat.value}</p>
                  <p className="text-xs text-text-secondary uppercase tracking-widest">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
