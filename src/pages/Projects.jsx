import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SectionHeader from '../components/ui/SectionHeader';
import ProjectCard from '../components/ProjectCard';
import GitHubActivity from '../components/GitHubActivity';
import OpenSourceSection from '../components/OpenSourceSection';
import useGitHubRepos from '../hooks/useGitHubRepos';

// Featured project slugs to pin at top
const FEATURED_REPOS = ['sign-language-translator', 'sql-optimizer', 'decentask'];

const Projects = () => {
  const { repos, loading } = useGitHubRepos();
  const [selectedLanguage, setSelectedLanguage] = useState('All');

  // Extract unique languages
  const languages = useMemo(() => {
    const langs = new Set(repos.map(repo => repo.language).filter(Boolean));
    return ['All', ...Array.from(langs).sort()];
  }, [repos]);

  // Filter and sort projects
  const displayRepos = useMemo(() => {
    let filtered = repos;

    if (selectedLanguage !== 'All') {
      filtered = filtered.filter(repo => repo.language === selectedLanguage);
    }

    // Separate featured and regular repos
    const featured = filtered.filter(repo =>
      FEATURED_REPOS.some(slug => repo.name.toLowerCase().includes(slug.toLowerCase()))
    );
    const regular = filtered.filter(
      repo =>
        !FEATURED_REPOS.some(slug => repo.name.toLowerCase().includes(slug.toLowerCase()))
    );

    return [...featured, ...regular];
  }, [repos, selectedLanguage]);

  return (
    <section id="projects" className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader title="Projects" subtitle="Featured work & open source" />

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-3 justify-center mt-8 mb-12">
          {languages.map(lang => (
            <motion.button
              key={lang}
              onClick={() => setSelectedLanguage(lang)}
              className={`px-4 py-2 rounded-full font-mono text-sm transition-all ${
                selectedLanguage === lang
                  ? 'bg-neon-cyan text-bg-primary shadow-lg shadow-neon-cyan/50'
                  : 'bg-bg-tertiary text-text-secondary hover:border-neon-cyan border border-transparent'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {lang}
            </motion.button>
          ))}
        </div>

        {/* Projects Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedLanguage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {loading ? (
              <>
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-bg-tertiary rounded-lg h-72 animate-pulse" />
                ))}
              </>
            ) : (
              displayRepos.map((repo, index) => (
                <ProjectCard
                  key={repo.id}
                  repo={repo}
                  isFeatured={FEATURED_REPOS.some(slug =>
                    repo.name.toLowerCase().includes(slug.toLowerCase())
                  )}
                />
              ))
            )}
          </motion.div>
        </AnimatePresence>

        {!loading && displayRepos.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary">No projects found for this filter.</p>
          </div>
        )}
      </div>

      {/* GitHub Activity Section */}
      <GitHubActivity />

      {/* Open Source / Hackathon Section */}
      <OpenSourceSection />
    </section>
  );
};

export default Projects;
