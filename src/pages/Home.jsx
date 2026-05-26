import React, { useState, Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { Github, Linkedin } from 'lucide-react';
import useTypewriter from '../hooks/useTypewriter';
import NeonButton from '../components/ui/NeonButton';
import LoadingSpinner from '../components/LoadingSpinner';
import ParticleBackground from '../components/ParticleBackground';
import { scrollToSection } from '../utils/helpers';
import ErrorBoundary from '../components/ErrorBoundary';
import HeroFallback from '../components/HeroFallback';
import AboutSection from '../components/AboutSection';
import SkillsSection from '../components/SkillsSection';
import ProjectsSection from '../components/ProjectsSection';
import AchievementsSection from '../components/AchievementsSection';
import Contact from './Contact';

const HeroScene = lazy(() => import('../components/HeroScene'));

const ROLES = ["Full-Stack Developer", "AI/ML Engineer", "Co-founder @ Elder AI", "Hackathon Builder"];

const Home = () => {
  const [isHireMeModalOpen, setHireMeModalOpen] = useState(false);
  const typewriterRole = useTypewriter(ROLES);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <>
      {/* HERO SECTION */}
      <section id="home" className="relative h-screen w-full overflow-hidden flex items-center justify-center">
        <ParticleBackground />
        <div className="absolute inset-0 bg-bg-primary/80" />
        
        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center max-w-7xl mx-auto px-4">
          <motion.div
            className="flex flex-col items-center md:items-start text-center md:text-left"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants} className="mb-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 text-sm font-mono rounded-full bg-neon-green/10 text-neon-green border border-neon-green/30">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-green"></span>
                </span>
                ● AVAILABLE FOR PROJECTS
              </span>
            </motion.div>

            <motion.div variants={itemVariants} className="font-mono">
              <h1 className="text-white font-black" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>
                Mahesh
              </h1>
              <h1 className="text-neon-cyan font-black" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>
                Thatiparthi
              </h1>
            </motion.div>

            <motion.p variants={itemVariants} className="mt-4 text-xl md:text-2xl text-text-secondary font-mono h-8">
              {typewriterRole}
              <span className="animate-blink">|</span>
            </motion.p>

            <motion.p variants={itemVariants} className="mt-6 max-w-xl text-text-secondary">
              I build immersive and intelligent web experiences. From scalable back-ends to fluid 3D front-ends, I love bringing complex ideas to life with clean code and cutting-edge technology.
            </motion.p>

            <motion.div variants={itemVariants} className="mt-8 flex flex-wrap justify-center md:justify-start gap-4">
              {/* TODO: Replace with actual resume PDF path when available */}
              <NeonButton onClick={() => window.open('https://www.linkedin.com/in/mahesh-thatiparthi-8a9428315/', '_blank')}>View Resume →</NeonButton>
              <NeonButton onClick={() => scrollToSection('contact')}>Contact Me →</NeonButton>
              <NeonButton onClick={() => setHireMeModalOpen(true)}>✦ Hire Me with AI</NeonButton>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-8 flex justify-center md:justify-start gap-6">
              <a href="https://github.com/Mahesh897620" target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-neon-cyan hover:drop-shadow-[0_0_8px_var(--neon-cyan)] transition-all">
                <Github size={24} />
              </a>
              <a href="https://linkedin.com/in/mahesh-thatiparthi" target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-neon-cyan hover:drop-shadow-[0_0_8px_var(--neon-cyan)] transition-all">
                <Linkedin size={24} />
              </a>
            </motion.div>
          </motion.div>

          <div className="relative h-full w-full flex items-center justify-center">
            <ErrorBoundary fallback={<HeroFallback />}>
              <Suspense fallback={<LoadingSpinner />}>
                <HeroScene />
              </Suspense>
            </ErrorBoundary>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-text-secondary animate-bounce">
          <span className="font-mono text-xs">SCROLL</span>
          <div className="w-6 h-10 border-2 border-text-secondary rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-text-secondary rounded-full" />
          </div>
        </div>
      </section>

      {/* ALL SECTIONS */}
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <AchievementsSection />
      <Contact />
    </>
  );
};

export default Home;

