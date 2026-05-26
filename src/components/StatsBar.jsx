import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import useCountUp from '../hooks/useCountUp';
import { useInView } from 'react-intersection-observer';

const StatsBar = () => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.5 });
  
  const [repos, setRepos] = useState(0);
  const [stars, setStars] = useState(0);

  useEffect(() => {
    const fetchGitHubStats = async () => {
      try {
        const response = await fetch('https://api.github.com/users/Mahesh897620');
        if (!response.ok) throw new Error('GitHub API fetch failed');
        const data = await response.json();
        setRepos(data.public_repos || 0);

        const reposResponse = await fetch('https://api.github.com/users/Mahesh897620/repos');
        if (!reposResponse.ok) throw new Error('GitHub repos API fetch failed');
        const reposData = await reposResponse.json();
        const totalStars = reposData.reduce((acc, repo) => acc + repo.stargazers_count, 0);
        setStars(totalStars);

      } catch (error) {
        console.error("Failed to fetch GitHub stats:", error);
        setRepos(15); // Fallback
        setStars(10); // Fallback
      }
    };
    fetchGitHubStats();
  }, []);

  const startDate = new Date('2025-01-01');
  const today = new Date();
  const daysCoding = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));

  const projectsCount = useCountUp(inView ? 10 : 0, 1500);
  const reposCount = useCountUp(inView ? repos : 0, 1500);
  const hackathonsCount = useCountUp(inView ? 3 : 0, 1500);
  const daysCount = useCountUp(inView ? daysCoding : 0, 1500);

  return (
    <div
      ref={ref}
      className="w-full bg-gradient-to-r from-bg-primary via-bg-secondary to-bg-primary border-y border-neon-purple/20 py-12"
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <StatItem icon="💻" label="Projects Built" value={projectsCount} suffix="+" />
          <StatItem icon="📦" label="Public Repos" value={reposCount} suffix="+" />
          <StatItem icon="🏆" label="Hackathons Won" value={hackathonsCount} />
          <StatItem icon="📅" label="Days Coding" value={daysCount} suffix="+" />
        </div>
      </div>
    </div>
  );
};

const StatItem = ({ icon, label, value, suffix }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      className="text-center"
    >
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-3xl md:text-4xl font-bold text-neon-cyan font-mono mb-1">
        {value}
        <span className="text-neon-purple">{suffix}</span>
      </p>
      <p className="text-xs md:text-sm text-text-secondary uppercase tracking-widest">
        {label}
      </p>
    </motion.div>
  );
};

export default StatsBar;
