import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, X, Menu } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import useScrollPosition from '../hooks/useScrollPosition';
import useActiveSection from '../hooks/useActiveSection';
import { scrollToSection } from '../utils/helpers';

const NAV_SECTIONS = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Achievements', id: 'achievements' },
  { label: 'Contact', id: 'contact' },
];
const SECTION_IDS = NAV_SECTIONS.map((s) => s.id);
const COLOR_OPTIONS = ['cyan', 'purple', 'green', 'pink'];

const NavLink = ({ id, label, activeSection, onClick }) => {
  const isActive = activeSection === id;
  return (
    <button
      onClick={() => onClick(id)}
      className="relative px-3 py-2 text-sm font-medium transition-colors duration-300 text-text-secondary hover:text-text-primary focus:outline-none"
    >
      <span className="relative z-10">{label}</span>
      {isActive && (
        <motion.div
          layoutId="active-nav-link"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-cyan"
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        />
      )}
    </button>
  );
};

const Logo = () => (
  <button
    onClick={() => scrollToSection('home')}
    className="relative text-2xl font-mono font-bold text-neon-cyan glitch-text"
    data-text="<MT />"
  >
    &lt;MT /&gt;
  </button>
);

const ThemeSwitcher = () => {
  const { colorTheme, setColorTheme, theme, toggleTheme } = useTheme();

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 p-1 rounded-full bg-bg-secondary">
        {COLOR_OPTIONS.map((color) => (
          <button
            key={color}
            onClick={() => setColorTheme(color)}
            className={`w-4 h-4 rounded-full transition-transform duration-200 ${
              colorTheme === color ? 'scale-125' : 'scale-100 hover:scale-110'
            }`}
            style={{ backgroundColor: `var(--neon-${color})` }}
            aria-label={`Switch to ${color} theme`}
          />
        ))}
      </div>
      <button
        onClick={toggleTheme}
        className="p-2 rounded-full text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
        aria-label="Toggle dark/light mode"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={theme}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </motion.div>
        </AnimatePresence>
      </button>
    </div>
  );
};

const MobileMenu = ({ isOpen, closeMenu }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 bg-bg-primary/90 backdrop-blur-lg"
        >
          <motion.ul
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="flex flex-col items-center justify-center h-full gap-8"
          >
            {NAV_SECTIONS.map((section) => (
              <motion.li key={section.id} variants={itemVariants}>
                <button
                  onClick={() => {
                    scrollToSection(section.id);
                    closeMenu();
                  }}
                  className="text-3xl font-mono text-text-primary"
                >
                  {section.label}
                </button>
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const NAV_ANCHOR_SECTIONS = NAV_SECTIONS;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollY = useScrollPosition();
  const activeSection = useActiveSection(SECTION_IDS);
  const hasScrolled = scrollY > 50;

  const handleNavClick = (id) => {
    scrollToSection(id);
    setMenuOpen(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          hasScrolled ? 'bg-black/40 backdrop-blur-md' : ''
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex-shrink-0">
              <Logo />
            </div>

            <div className="hidden md:block">
              <div className="flex items-center space-x-2">
                {NAV_ANCHOR_SECTIONS.map((section) => (
                  <NavLink
                    key={section.id}
                    id={section.id}
                    label={section.label}
                    activeSection={activeSection}
                    onClick={handleNavClick}
                  />
                ))}
              </div>
            </div>

            <div className="hidden md:block">
              <ThemeSwitcher />
            </div>

            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-md text-text-secondary hover:text-text-primary focus:outline-none z-50"
                aria-label="Toggle menu"
              >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </nav>
        <motion.div
          className="h-0.5 bg-neon-cyan shadow-glow-cyan"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: hasScrolled ? 1 : 0 }}
          transition={{ duration: 0.5, ease: 'circOut' }}
          style={{ transformOrigin: 'center' }}
        />
      </header>
      <MobileMenu isOpen={menuOpen} closeMenu={() => setMenuOpen(false)} />
    </>
  );
}

