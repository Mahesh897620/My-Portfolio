import React, { useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from './ui/GlassCard';
import { ExternalLink, Github, Star, GitFork } from 'lucide-react';

const LANGUAGE_COLORS = {
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  Python: '#3776AB',
  React: '#61DAFB',
  'C++': '#00599C',
  Java: '#007396',
  CSS: '#563D7C',
  HTML: '#E34C26',
  Markdown: '#083FA1',
  Shell: '#4EAA25',
  Go: '#00ADD8',
  Rust: '#CE422B',
};

const ProjectCard = ({ repo, isFeatured = false }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const language = repo.language || 'Unknown';
  const color = LANGUAGE_COLORS[language] || '#9400D3';

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientY - rect.top - rect.height / 2) / 10;
    const y = -(e.clientX - rect.left - rect.width / 2) / 10;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: '1000px',
        transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.1s ease-out',
      }}
      whileHover={{ scale: 1.02 }}
    >
      <GlassCard
        className={`relative h-full group border-2 ${
          isFeatured ? 'border-neon-cyan' : 'border-neon-purple/50 hover:border-neon-cyan'
        }`}
      >
        {isFeatured && (
          <div className="absolute -top-3 left-4 px-3 py-1 bg-neon-cyan text-bg-primary text-xs font-bold rounded-full">
            ⭐ FEATURED
          </div>
        )}

        <div className="p-6 h-full flex flex-col">
          {/* Header */}
          <div className="mb-4">
            <h3 className="text-lg font-bold text-text-primary group-hover:text-neon-cyan transition-colors line-clamp-2">
              {repo.name}
            </h3>
            <p className="text-xs text-text-tertiary mt-1">{repo.full_name}</p>
          </div>

          {/* Description */}
          <p className="text-sm text-text-secondary flex-grow line-clamp-3 mb-4">
            {repo.description || 'No description provided'}
          </p>

          {/* Stats */}
          <div className="flex gap-4 mb-4 text-xs text-text-secondary">
            <div className="flex items-center gap-1">
              <Star size={14} className="text-yellow-400" />
              {repo.stargazers_count}
            </div>
            <div className="flex items-center gap-1">
              <GitFork size={14} className="text-text-secondary" />
              {repo.forks_count}
            </div>
          </div>

          {/* Language Badge */}
          {language && (
            <div className="mb-4">
              <span
                className="inline-block px-3 py-1 rounded-full text-xs font-mono text-white"
                style={{
                  backgroundColor: `${color}40`,
                  border: `1px solid ${color}`,
                  color: color,
                }}
              >
                {language}
              </span>
            </div>
          )}

          {/* Links */}
          <div className="flex gap-3 pt-4 border-t border-neon-purple/20">
            <a
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-neon-purple/20 text-neon-purple hover:bg-neon-purple/40 transition-colors text-sm font-mono"
            >
              <Github size={14} />
              Code
            </a>
            {repo.homepage && (
              <a
                href={repo.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-neon-cyan/20 text-neon-cyan hover:bg-neon-cyan/40 transition-colors text-sm font-mono"
              >
                <ExternalLink size={14} />
                Demo
              </a>
            )}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
};

export default ProjectCard;
