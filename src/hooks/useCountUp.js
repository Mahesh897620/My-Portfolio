import { useState, useEffect } from 'react';
import { animate } from 'framer-motion';

const useCountUp = (target, duration = 2000) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const controls = animate(0, target, {
      duration: duration / 1000,
      onUpdate(value) {
        setCount(Math.round(value));
      }
    });
    return () => controls.stop();
  }, [target, duration]);

  return count;
};

export default useCountUp;
