import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const SectionHeader = ({ title, subtitle }) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const variants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
        staggerChildren: 0.2,
      },
    },
  };

  const glitchVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: 0.3,
        duration: 0.4,
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className="relative mb-12 text-center"
    >
      <motion.h2
        className="text-4xl font-bold tracking-wider uppercase font-mono text-text-primary glitch-text"
        data-text={title}
        variants={glitchVariants}
      >
        {title}
      </motion.h2>
      <motion.div
        className="mt-2 h-1 w-24 bg-neon-cyan mx-auto"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1, transition: { delay: 0.8, duration: 0.8 } } : {}}
      />
      {subtitle && (
        <motion.p
          className="mt-4 text-lg text-text-secondary"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1, transition: { delay: 1.2, duration: 0.5 } } : {}}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
};

export default SectionHeader;
