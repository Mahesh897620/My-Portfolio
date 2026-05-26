import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useKonamiCode from '../hooks/useKonamiCode';

const ASCII_MAHESH = `
  ███╗   ███╗ █████╗ ██╗  ██╗███████╗███████╗██╗  ██╗
  ████╗ ████║██╔══██╗██║  ██║██╔════╝██╔════╝██║  ██║
  ██╔████╔██║███████║███████║█████╗  █████╗  ███████║
  ██║╚██╔╝██║██╔══██║██╔══██║██╔══╝  ██╔══╝  ██╔══██║
  ██║ ╚═╝ ██║██║  ██║██║  ██║███████╗███████╗██║  ██║
  ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝
`;

const BOOT_SEQUENCE = [
  '$ sudo mahesh --init',
  'Initializing Mahesh Protocol v2.0...',
  '',
  '✓ Loading portfolio assets...',
  '✓ Establishing secure connection...',
  '✓ Syncing with GitHub...',
  '✓ Loading AI models...',
  '✓ Cooling down quantum processors...',
  '',
  'Welcome, hacker. Type "help" for available commands.',
  '',
];

const COMMANDS = {
  help: {
    description: 'Show available commands',
    execute: () => [
      '════════════════════════════════════════',
      'Available Commands:',
      '',
      'about       → Learn about Mahesh',
      'skills      → Technical skills & tech stack',
      'projects    → Featured projects',
      'contact     → Contact information',
      'github      → Open GitHub profile',
      'linkedin    → Open LinkedIn profile',
      'hire        → Get hired with AI assistance',
      'matrix      → Activate Matrix mode 🟢',
      'clear       → Clear terminal',
      'exit        → Close terminal',
      '',
      '════════════════════════════════════════',
    ],
  },
  about: {
    description: 'Learn about Mahesh',
    execute: () => [
      'Hey! I\'m Mahesh Thatiparthi, a first-year B.Tech AI & ML student at',
      'Marwadi University, Rajkot. I\'m the co-founder of Elder AI Swaram,',
      'an AI-powered elder care platform.',
      '',
      'I love building full-stack applications, integrating AI models, and',
      'participating in hackathons. My recent wins include the SQL Benchmark',
      'Challenge (2nd place) and TechCrunch Disrupt for Sign Language Translator.',
      '',
      'Ask me anything! Type "help" for commands.',
    ],
  },
  skills: {
    description: 'Show technical skills',
    execute: () => [
      '👨‍💻 Technical Stack:',
      '',
      'Frontend:     React, Vite, Three.js, Framer Motion, Tailwind CSS',
      'Backend:      Node.js, FastAPI, Python, Firebase, PostgreSQL',
      'AI/ML:        LLMs (Claude, GPT), Computer Vision, NLP',
      'DevOps:       Docker, Kubernetes, GitHub Actions, Vercel',
      'Tools:        Git, VS Code, Figma, Postman',
      '',
      'Currently learning: Advanced ML, System Design, Distributed Systems',
    ],
  },
  projects: {
    description: 'Featured projects',
    execute: () => [
      '🚀 Featured Projects:',
      '',
      '1. Sign Language Translator',
      '   - TechCrunch Disrupt Winner 🥇',
      '   - Computer vision + deep learning',
      '   - Real-time hand gesture detection',
      '',
      '2. Elder AI Swaram',
      '   - Co-founder & CTO',
      '   - AI-powered elder care platform',
      '   - Multi-modal AI integration',
      '',
      '3. SQL Benchmark Environment',
      '   - OpenEnv Hackathon (2nd Place)',
      '   - Query optimization challenge',
      '   - Performance testing framework',
      '',
      'More at: github.com/Mahesh897620',
    ],
  },
  contact: {
    description: 'Contact information',
    execute: () => [
      '📬 Contact Information:',
      '',
      'Email:    hello@mahesh.dev',
      'GitHub:   github.com/Mahesh897620',
      'LinkedIn: linkedin.com/in/mahesh-thatiparthi',
      'Twitter:  @mahesh_codes',
      '',
      'Always open to collaborations and opportunities! 🚀',
    ],
  },
  github: {
    description: 'Open GitHub profile',
    execute: () => {
      window.open('https://github.com/Mahesh897620', '_blank');
      return [
        '🔗 Opening GitHub profile...',
        'github.com/Mahesh897620',
      ];
    },
  },
  linkedin: {
    description: 'Open LinkedIn profile',
    execute: () => {
      window.open('https://linkedin.com/in/mahesh-thatiparthi', '_blank');
      return [
        '🔗 Opening LinkedIn profile...',
        'linkedin.com/in/mahesh-thatiparthi',
      ];
    },
  },
};

const Terminal = ({ isOpen, onClose, onHireClick }) => {
  const [output, setOutput] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const terminalRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize with boot sequence
  useEffect(() => {
    if (isOpen && output.length === 0) {
      setOutput(BOOT_SEQUENCE);
    }
  }, [isOpen, output.length]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);

  // Focus input on open
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const executeCommand = useCallback((cmd) => {
    const trimmed = cmd.trim().toLowerCase();

    if (trimmed === 'clear') {
      setOutput([]);
      return;
    }

    if (trimmed === 'exit') {
      onClose();
      return;
    }

    if (trimmed === 'sudo rm -rf /') {
      setOutput((prev) => [
        ...prev,
        `$ ${cmd}`,
        '',
        '✓ Attempting to delete universe...',
        '✗ Permission denied: Mahesh is too awesome',
        '',
      ]);
      return;
    }

    if (trimmed === 'matrix') {
      activateMatrixMode();
      return;
    }

    if (trimmed === 'hire') {
      onHireClick?.();
      setOutput((prev) => [
        ...prev,
        `$ ${cmd}`,
        'Launching AI-powered hiring assistant...',
        '',
      ]);
      return;
    }

    const commandMatch = Object.entries(COMMANDS).find(
      ([key]) => trimmed === key || trimmed.startsWith(key + ' ')
    );

    if (commandMatch) {
      const [, command] = commandMatch;
      const result = command.execute();
      setOutput((prev) => [
        ...prev,
        `$ ${cmd}`,
        ...result,
        '',
      ]);
    } else if (trimmed === '') {
      // Empty command, just show new prompt
      setOutput((prev) => [...prev]);
    } else {
      setOutput((prev) => [
        ...prev,
        `$ ${cmd}`,
        `mahesh: command not found: ${trimmed}`,
        'Type "help" for available commands.',
        '',
      ]);
    }
  }, [onClose, onHireClick]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentInput.trim()) {
        executeCommand(currentInput);
        setHistory((prev) => [...prev, currentInput]);
        setHistoryIndex(-1);
      }
      setCurrentInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newIndex = historyIndex + 1;
      if (newIndex < history.length) {
        setHistoryIndex(newIndex);
        setCurrentInput(history[history.length - 1 - newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCurrentInput(history[history.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCurrentInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple tab completion
      const available = Object.keys(COMMANDS);
      const match = available.find((cmd) => cmd.startsWith(currentInput.toLowerCase()));
      if (match) {
        setCurrentInput(match);
      }
    }
  };

  const activateMatrixMode = () => {
    setOutput((prev) => [
      ...prev,
      '$ matrix',
      'Activating Matrix mode...',
      '',
    ]);

    // Start matrix rain animation
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        setOutput((prev) => [...prev, generateMatrixLine()]);
      }, i * 100);
    }
  };

  const generateMatrixLine = () => {
    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    let line = '';
    const length = Math.floor(Math.random() * 80) + 40;
    for (let i = 0; i < length; i++) {
      line += chars[Math.floor(Math.random() * chars.length)];
    }
    return line;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black font-mono"
        >
          {/* ASCII Header */}
          <div className="p-4 text-center border-b-2 border-green-500/50 overflow-x-auto">
            <pre className="text-green-500 text-[0.6rem] md:text-xs whitespace-pre inline-block">
              {ASCII_MAHESH}
            </pre>
          </div>

          {/* Terminal Content */}
          <div
            ref={terminalRef}
            className="flex-1 p-4 overflow-y-auto h-full flex flex-col text-green-500 text-sm leading-relaxed cursor-default"
          >
            {output.map((line, idx) => (
              <div key={idx} className="whitespace-pre-wrap break-words">
                {line}
              </div>
            ))}

            {/* Input Line */}
            <div className="flex items-center gap-2 mt-2">
              <span>mahesh@portfolio:~$ </span>
              <input
                ref={inputRef}
                type="text"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent border-none outline-none text-green-500 caret-green-500"
                autoComplete="off"
                spellCheck="false"
              />
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="text-green-500"
              >
                ▮
              </motion.span>
            </div>
          </div>

          {/* Close Hint */}
          <div className="absolute bottom-4 right-4 text-green-500/50 text-xs">
            type 'exit' to close • type 'help' for commands
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Terminal;
