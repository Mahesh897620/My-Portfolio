import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const Timeline = ({ items }) => {
  return (
    <div className="relative pl-6 border-l-2 border-neon-purple/20">
      {items.map((item, index) => (
        <TimelineItem key={index} item={item} index={index} />
      ))}
    </div>
  );
};

const TimelineItem = ({ item, index }) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.5,
  });

  const variants = {
    hidden: { opacity: 0, x: -50 },
    visible: { 
      opacity: 1, 
      x: 0, 
      transition: { 
        duration: 0.6, 
        delay: index * 0.2,
        ease: [0.25, 1, 0.5, 1]
      } 
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className="mb-10 relative"
    >
      <div className="absolute -left-[35px] top-1.5 w-4 h-4 bg-neon-purple rounded-full border-2 border-bg-primary shadow-[0_0_10px_var(--neon-purple)]" />
      
      <p className="text-sm font-mono text-neon-purple mb-1">{item.date || item.year}</p>
      <h4 className="text-xl font-bold text-text-primary mb-2">{item.title}</h4>
      <p className="text-text-secondary text-sm leading-relaxed">{item.description}</p>
      {item.company && <p className="text-xs text-text-tertiary mt-2">{item.company}</p>}
    </motion.div>
  );
};

export default Timeline;
