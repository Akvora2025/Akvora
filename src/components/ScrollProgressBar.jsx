import { motion as Motion } from 'framer-motion';
import { useScrollProgress } from '../hooks/useScrollProgress';

/**
 * Fixed top reading/scrolling progress indicator spanning the full viewport width
 * without adding layout height or blocking sticky header interactions.
 */
const ScrollProgressBar = () => {
  const scaleX = useScrollProgress();

  return (
    <div
      data-testid="scroll-progress-track"
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3.5px] z-[60] pointer-events-none bg-transparent"
    >
      <Motion.div
        data-testid="scroll-progress-bar"
        style={{ scaleX }}
        className="h-full w-full origin-left bg-gradient-to-r from-tech-blue via-neon-green to-tech-green shadow-[0_0_8px_rgba(56,189,248,0.45)]"
      />
    </div>
  );
};

export default ScrollProgressBar;
