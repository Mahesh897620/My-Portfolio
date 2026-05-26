import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import SectionHeader from './ui/SectionHeader';
import GlassCard from './ui/GlassCard';

const testimonials = [
  {
    id: 1,
    quote: 'Working with Mahesh was transformative. His AI solutions brought our data queries from 5 minutes to under 100ms. Truly exceptional.',
    name: 'Sarah Chen',
    role: 'CTO',
    company: 'DataFlow Systems',
    initials: 'SC',
  },
  {
    id: 2,
    quote: 'The sign language translation app he built at the hackathon changed how we think about accessibility. A game-changer.',
    name: 'James Rodriguez',
    role: 'Product Lead',
    company: 'AccessTech',
    initials: 'JR',
  },
  {
    id: 3,
    quote: 'Mahesh combines deep technical skills with genuine creativity. He doesn\'t just solve problems; he anticipates them.',
    name: 'Priya Patel',
    role: 'Tech Lead',
    company: 'CloudScale Inc',
    initials: 'PP',
  },
];

const TestimonialsSection = () => {
  const [isPaused, setIsPaused] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;

    let interval = null;

    if (!isPaused) {
      interval = setInterval(() => {
        if (scroll.scrollLeft + scroll.clientWidth >= scroll.scrollWidth) {
          scroll.scrollLeft = 0;
        } else {
          scroll.scrollLeft += 1;
        }
      }, 30);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPaused]);

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader
          title="What People Say"
          subtitle="Kind words from colleagues and collaborators"
        />

        <div
          ref={scrollRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex gap-6 mt-12 overflow-x-auto scroll-smooth pb-4"
          style={{ scrollBehavior: 'smooth' }}
        >
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} testimonial={testimonial} />
          ))}
          {/* Duplicate for infinite loop effect */}
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={`dup-${index}`} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
};

const TestimonialCard = ({ testimonial }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      className="flex-shrink-0 w-full md:w-96"
    >
      <GlassCard className="h-full p-8 flex flex-col border-l-4 border-neon-cyan">
        {/* Opening Quote */}
        <div className="text-5xl text-neon-cyan/30 font-mono mb-4">&quot;</div>

        {/* Quote */}
        <p className="text-text-secondary mb-6 flex-grow italic text-lg">
          {testimonial.quote}
        </p>

        {/* Author Info */}
        <div className="flex items-center gap-4 pt-4 border-t border-neon-purple/20">
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-white">{testimonial.initials}</span>
          </div>

          {/* Name & Role */}
          <div>
            <p className="font-bold text-text-primary">{testimonial.name}</p>
            <p className="text-xs text-text-secondary">
              {testimonial.role} @ {testimonial.company}
            </p>
          </div>
        </div>

        {/* Closing Quote */}
        <div className="text-5xl text-neon-cyan/30 font-mono text-right mt-4">&quot;</div>
      </GlassCard>
    </motion.div>
  );
};

export default TestimonialsSection;
