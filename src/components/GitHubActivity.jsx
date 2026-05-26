import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import SectionHeader from './ui/SectionHeader';
import GlassCard from './ui/GlassCard';
import useCountUp from '../hooks/useCountUp';
import { useInView } from 'react-intersection-observer';

const GITHUB_COLORS = ['#00FFFF', '#9400D3', '#FF00FF', '#00FF00', '#FFFF00', '#FF6600'];

const GitHubActivity = () => {
  const [languages, setLanguages] = useState([]);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const cached = sessionStorage.getItem('github_langs_cache');
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < 60 * 60 * 1000) {
            setLanguages(data);
            return;
          }
        }

        const response = await fetch(
          `https://api.github.com/users/Mahesh897620/repos?per_page=100`
        );
        const repos = await response.json();

        const langMap = {};
        repos.forEach(repo => {
          if (repo.language) {
            langMap[repo.language] = (langMap[repo.language] || 0) + 1;
          }
        });

        const langArray = Object.entries(langMap)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 6);

        sessionStorage.setItem(
          'github_langs_cache',
          JSON.stringify({ data: langArray, timestamp: Date.now() })
        );
        setLanguages(langArray);
      } catch (err) {
        console.error('Error fetching languages:', err);
      }
    };

    fetchLanguages();
  }, []);

  const totalRepos = useCountUp(inView ? 50 : 0, 2000);
  const totalStars = useCountUp(inView ? 150 : 0, 2000);
  const followers = useCountUp(inView ? 100 : 0, 2000);

  return (
    <section id="github-activity" ref={ref} className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader
          title="GitHub Activity"
          subtitle="Open source contributions and projects"
        />

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <GlassCard>
            <div className="p-6 text-center">
              <p className="text-5xl font-bold text-neon-cyan font-mono">
                {totalRepos}+
              </p>
              <p className="text-text-secondary mt-2">Public Repositories</p>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="p-6 text-center">
              <p className="text-5xl font-bold text-neon-purple font-mono">
                {totalStars}+
              </p>
              <p className="text-text-secondary mt-2">Total Stars</p>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="p-6 text-center">
              <p className="text-5xl font-bold text-neon-green font-mono">
                {followers}+
              </p>
              <p className="text-text-secondary mt-2">Followers</p>
            </div>
          </GlassCard>
        </div>

        {/* Language Breakdown */}
        {languages.length > 0 && (
          <GlassCard className="mt-12">
            <div className="p-8">
              <h3 className="text-2xl font-bold text-text-primary mb-6">
                Language Breakdown
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={languages}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={130}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {languages.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={GITHUB_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--neon-cyan)',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: 'var(--neon-cyan)' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        )}

        {/* GitHub Embeds */}
        <div className="grid md:grid-cols-2 gap-6 mt-12">
          {/* Streak Stats */}
          <GlassCard>
            <div className="p-4">
              <img
                src="https://streak-stats.demolab.com/?user=Mahesh897620&theme=radical&hide_border=true"
                alt="GitHub Streak"
                className="w-full rounded-lg"
              />
            </div>
          </GlassCard>

          {/* GitHub Stats */}
          <GlassCard>
            <div className="p-4">
              <img
                src="https://github-readme-stats.vercel.app/api?username=Mahesh897620&theme=radical&show_icons=true&hide_border=true"
                alt="GitHub Stats"
                className="w-full rounded-lg"
              />
            </div>
          </GlassCard>
        </div>

        {/* Activity Graph */}
        <GlassCard className="mt-12">
          <div className="p-4">
            <img
              src="https://github-readme-activity-graph.vercel.app/graph?username=Mahesh897620&theme=react-dark&hide_border=true"
              alt="GitHub Activity Graph"
              className="w-full rounded-lg"
            />
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

export default GitHubActivity;
