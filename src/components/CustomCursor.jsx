import { useState, useEffect, useRef } from 'react';
import { motion, useSpring } from 'framer-motion';

const CustomCursor = () => {
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const cursorRef = useRef(null);
  const trailRefs = useRef([]);

  const cursorSize = isHovering ? 64 : 32;

  // Initialize springs
  const mouseXSpring = useSpring(0, { stiffness: 500, damping: 40 });
  const mouseYSpring = useSpring(0, { stiffness: 500, damping: 40 });

  // Trail springs - create each one with useSpring hook directly
  const trail0X = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail0Y = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail1X = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail1Y = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail2X = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail2Y = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail3X = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail3Y = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail4X = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail4Y = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail5X = useSpring(0, { stiffness: 1000, damping: 100 });
  const trail5Y = useSpring(0, { stiffness: 1000, damping: 100 });

  const mouse = useRef({ x: mouseXSpring, y: mouseYSpring });
  const trail = useRef([
    { x: trail0X, y: trail0Y },
    { x: trail1X, y: trail1Y },
    { x: trail2X, y: trail2Y },
    { x: trail3X, y: trail3Y },
    { x: trail4X, y: trail4Y },
    { x: trail5X, y: trail5Y },
  ]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    const prefersReducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    setIsFinePointer(mediaQuery.matches);
    setPrefersReducedMotion(prefersReducedMotionQuery.matches);

    const updateMediaQuery = (e) => setIsFinePointer(e.matches);
    const updatePrefersReducedMotion = (e) => setPrefersReducedMotion(e.matches);
    
    mediaQuery.addEventListener('change', updateMediaQuery);
    prefersReducedMotionQuery.addEventListener('change', updatePrefersReducedMotion);

    const handleMouseMove = (e) => {
      mouse.current.x.set(e.clientX);
      mouse.current.y.set(e.clientY);

      trail.current.forEach((dot, index, self) => {
        const target = index === 0 ? mouse.current : self[index - 1];
        dot.x.set(target.x.get());
        dot.y.set(target.y.get());
      });
    };

    const handleMouseOver = (e) => {
      if (e.target.closest('a, button, [role="button"]')) {
        setIsHovering(true);
      }
    };

    const handleMouseOut = (e) => {
      if (e.target.closest('a, button, [role="button"]')) {
        setIsHovering(false);
      }
    };

    if (mediaQuery.matches) {
      window.addEventListener('mousemove', handleMouseMove);
      document.body.addEventListener('mouseover', handleMouseOver);
      document.body.addEventListener('mouseout', handleMouseOut);
    }

    return () => {
      mediaQuery.removeEventListener('change', updateMediaQuery);
      prefersReducedMotionQuery.removeEventListener('change', updatePrefersReducedMotion);
      window.removeEventListener('mousemove', handleMouseMove);
      document.body.removeEventListener('mouseover', handleMouseOver);
      document.body.removeEventListener('mouseout', handleMouseOut);
    };
  }, []);

  // Disable cursor if prefers-reduced-motion is set
  if (!isFinePointer || prefersReducedMotion) {
    return null;
  }

  return (
    <>
      {trail.current.map((dot, index) => (
        <motion.div
          key={index}
          ref={(el) => (trailRefs.current[index] = el)}
          style={{
            x: dot.x,
            y: dot.y,
            position: 'fixed',
            top: -3,
            left: -3,
            width: 6,
            height: 6,
            backgroundColor: 'var(--neon-cyan)',
            borderRadius: '50%',
            pointerEvents: 'none',
            zIndex: 9998,
            opacity: 1 - (index + 1) / (trail.current.length * 1.5),
          }}
        />
      ))}
      <motion.div
        ref={cursorRef}
        style={{
          x: mouse.current.x,
          y: mouse.current.y,
          position: 'fixed',
          top: 0,
          left: 0,
          pointerEvents: 'none',
          zIndex: 9999,
        }}
        animate={{ width: cursorSize, height: cursorSize }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-neon-cyan transition-all duration-200"
          style={{
            width: cursorSize,
            height: cursorSize,
            boxShadow: isHovering ? '0 0 20px var(--neon-cyan)' : 'none',
            backgroundColor: isHovering ? 'rgba(0, 245, 255, 0.1)' : 'transparent',
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full"
          style={{
            width: 6,
            height: 6,
          }}
        />
      </motion.div>
    </>
  );
};

export default CustomCursor;

