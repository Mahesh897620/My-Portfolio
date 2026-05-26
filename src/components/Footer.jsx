import React from 'react';
import { motion } from 'framer-motion';
import { Github, Linkedin } from 'lucide-react';
import useTypewriter from '../hooks/useTypewriter';

const socialLinks = [
  { icon: <Github size={20} />, href: 'https://github.com/Mahesh897620', label: 'GitHub' },
  { icon: <Linkedin size={20} />, href: 'https://linkedin.com/in/mahesh-thatiparthi', label: 'LinkedIn' },
];

const TechBadge = ({ children }) => (
  <span className="px-3 py-1 text-sm font-mono rounded-full bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30">
    {children}
  </span>
);

const Footer = () => {
  const year = new Date().getFullYear();
  const availabilityText = useTypewriter('Available for new opportunities...', 100);

  return (
    <footer className="relative py-12 overflow-hidden bg-bg-secondary text-text-secondary">
      <div className="absolute inset-0 opacity-5 cyber-grid" />
      <div className="absolute inset-0 scanline" />
      <div className="container relative z-10 mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <p className="font-mono text-lg text-text-primary h-6">{availabilityText}</p>
            <div className="mt-4 flex items-center justify-center md:justify-start gap-4">
              <p className="text-sm">Built with</p>
              <TechBadge>React</TechBadge>
              <TechBadge>Three.js</TechBadge>
              <span className="text-neon-pink">❤️</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            {socialLinks.map((link) => (
              <motion.a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-secondary hover:text-neon-cyan"
                whileHover={{ scale: 1.2, y: -2, filter: 'drop-shadow(0 0 8px var(--neon-cyan))' }}
              >
                {link.icon}
              </motion.a>
            ))}
          </div>
        </div>
        <div className="mt-10 pt-8 border-t border-text-muted/20 text-center text-sm">
          <p>&copy; {year} Mahesh Thatiparthi. All rights reserved.</p>
          <p className="mt-3 text-xs text-text-tertiary hover:text-neon-cyan transition-colors cursor-pointer">
            💡 Tip: Try typing 'sudo' for a surprise...
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

