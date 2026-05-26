import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import GlassCard from './ui/GlassCard';
import SectionHeader from './ui/SectionHeader';
import { Github, Star, GitFork, AlertTriangle } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

const hardcodedProjects = [
  {
    id: 1,
    name: 'Portfolio-Website',
    description: 'My personal portfolio website built with React, Vite, and Tailwind CSS, featuring 3D animations with Three.js and Framer Motion.',
    html_url: 'https://github.com/Mahesh897620/Portfolio-Website',
    stargazers_count: 15,
    forks_count: 5,
    language: 'JavaScript',
  },
  {
    id: 2,
    name: 'AI-Enabled-Code-Review-Bot',
    description: 'A GitHub bot that uses OpenAI models to automatically review pull requests and provide feedback.',
    html_url: 'https://github.com/Mahesh897620/AI-Enabled-Code-Review-Bot',
    stargazers_count: 25,
    forks_count: 8,
    language: 'Python',
  },
  {
    id: 3,
    name: 'Elder-AI',
    description: 'Co-founded a startup to provide AI-powered assistance for the elderly. This repo contains the prototype mobile app.',
    html_url: 'https://github.com/Mahesh897620/Elder-AI',
    stargazers_count: 42,
    forks_count: 12,
    language: 'Dart',
  },
];

const ProjectsSection = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        const response = await fetch('https://api.github.com/users/Mahesh897620/repos?sort=updated&per_page=9');
        if (!response.ok) {
          throw new Error('Failed to fetch projects from GitHub.');
        }
        const data = await response.json();
        if (data.length === 0) {
            setRepos(hardcodedProjects);
        } else {
            setRepos(data);
        }
      } catch (err) {
        setError(err.message);
        setRepos(hardcodedProjects);
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, []);

  return (
    <section id="projects" ref={ref} className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader
          title="Featured Projects"
          subtitle="A selection of my recent work and contributions"
        />

        {loading && <div className="flex justify-center mt-12"><LoadingSpinner /></div>}
        
        {error && (
          <div className="flex flex-col items-center justify-center text-center mt-12 bg-bg-secondary p-6 rounded-lg border border-neon-red/50">
            <AlertTriangle className="text-neon-red w-12 h-12 mb-4" />
            <h3 className="text-xl font-bold text-text-primary mb-2">Error Fetching Projects</h3>
            <p className="text-text-secondary mb-4">{error}</p>
            <p className="text-text-tertiary">Displaying hardcoded fallback projects.</p>
          </div>
        )}

        {!loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {repos.map((repo, index) => (
              <ProjectCard key={repo.id} repo={repo} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const ProjectCard = ({ repo, index }) => {
    const { ref, inView } = useInView({
      triggerOnce: true,
      threshold: 0.2,
    });
  
    const variants = {
      hidden: { opacity: 0, y: 50 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, delay: index * 0.15 },
      },
    };
  
    return (
      <motion.div
        ref={ref}
        variants={variants}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        className="h-full"
      >
        <GlassCard className="h-full flex flex-col">
          <div className="p-6 flex-grow">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-text-primary pr-4">{repo.name}</h3>
              {repo.language && (
                <span className="text-xs font-mono text-neon-cyan bg-neon-cyan/10 border border-neon-cyan/50 px-2 py-1 rounded-full whitespace-nowrap">
                  {repo.language}
                </span>
              )}
            </div>
            
            <p className="text-sm text-text-secondary mb-6 flex-grow line-clamp-3">
              {repo.description || 'No description available.'}
            </p>
  
            <div className="flex items-center gap-6 text-sm text-text-secondary font-mono">
              <div className="flex items-center gap-1">
                <Star size={16} className="text-yellow-400" />
                <span>{repo.stargazers_count}</span>
              </div>
              <div className="flex items-center gap-1">
                <GitFork size={16} className="text-green-400" />
                <span>{repo.forks_count}</span>
              </div>
            </div>
          </div>
          
          <div className="p-6 pt-0">
            <a
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-bg-tertiary hover:bg-neon-purple/20 text-text-secondary hover:text-neon-purple transition-colors font-mono text-sm border border-border-color"
            >
              <Github size={14} />
              View on GitHub
            </a>
          </div>
        </GlassCard>
      </motion.div>
    );
  };

export default ProjectsSection;
