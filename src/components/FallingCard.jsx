import { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const FallingCard = ({ children, delay = 0, className = '', testId }) => {
  const wrapperRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const node = wrapperRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.18) {
          setIsVisible(true);
        } else if (entry.intersectionRatio <= 0.02) {
          setIsVisible(false);
        }
      },
      { threshold: [0.02, 0.18] }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={wrapperRef}
      data-testid={testId}
      data-fallen={isVisible ? 'true' : 'false'}
      style={{ perspective: '1200px' }}
      className={className}
    >
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 1, y: 0, scale: 1, rotateX: 0 }
            : { opacity: 0, y: -48, scale: 0.96, rotateX: 10 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1, y: 0, scale: 1, rotateX: 0 }
            : isVisible
            ? { opacity: 1, y: [-48, 4, 0], scale: 1, rotateX: 0 }
            : { opacity: 0, y: -48, scale: 0.96, rotateX: 10 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.15 }
            : isVisible
            ? {
                duration: 0.76,
                delay,
                times: [0, 0.82, 1],
                ease: [0.22, 1, 0.36, 1]
              }
            : {
                duration: 0.2,
                ease: 'easeOut'
              }
        }
        style={{ transformStyle: 'preserve-3d', height: '100%' }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export default FallingCard;
