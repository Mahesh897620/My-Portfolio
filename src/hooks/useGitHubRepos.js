import { useState, useEffect } from 'react';

const CACHE_KEY = 'github_repos_cache';
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

const useGitHubRepos = (username = 'Mahesh897620') => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        // Check cache
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_DURATION) {
            setRepos(data);
            setLoading(false);
            return;
          }
        }

        // Fetch from GitHub API
        const response = await fetch(
          `https://api.github.com/users/${username}/repos?sort=updated&per_page=12`
        );
        if (!response.ok) throw new Error('Failed to fetch repos');

        const data = await response.json();
        const filtered = data.filter(repo => !repo.fork);

        // Cache the data
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ data: filtered, timestamp: Date.now() })
        );

        setRepos(filtered);
        setError(null);
      } catch (err) {
        setError(err.message);
        setRepos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, [username]);

  return { repos, loading, error };
};

export default useGitHubRepos;
