import { motion, useReducedMotion } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Code2,
  Bot,
  Cloud,
  GraduationCap,
  Laptop,
  Smartphone,
  Search,
  Store,
  TrendingUp,
  LayoutTemplate,
  ArrowRight
} from 'lucide-react';
import { servicesData } from '../data/services';

const ICON_MAP = {
  Code2,
  Bot,
  Cloud,
  GraduationCap,
  Laptop,
  Smartphone,
  Search,
  Store,
  TrendingUp,
  LayoutTemplate
};

const Services = ({ isStandalonePage = false }) => {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const [isSpread, setIsSpread] = useState(false);
  const [layoutMode, setLayoutMode] = useState(() => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.innerWidth >= 1024) return 'desktop';
    if (window.innerWidth >= 768) return 'tablet';
    return 'mobile';
  });

  useEffect(() => {
    const updateLayoutMode = () => {
      if (window.innerWidth >= 1024) setLayoutMode('desktop');
      else if (window.innerWidth >= 768) setLayoutMode('tablet');
      else setLayoutMode('mobile');
    };

    updateLayoutMode();
    window.addEventListener('resize', updateLayoutMode);
    return () => window.removeEventListener('resize', updateLayoutMode);
  }, []);

  // Repeatable viewport observer: spreads on enter, resets to stack on exit
  useEffect(() => {
    if (prefersReducedMotion) {
      setIsSpread(true);
      return;
    }

    const target = gridRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.18) {
          setIsSpread(true);
        } else if (entry.intersectionRatio <= 0.02) {
          setIsSpread(false);
        }
      },
      { threshold: [0.02, 0.18] }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const handleConsultationClick = () => {
    const contactEl = document.getElementById('contact');
    if (contactEl && (location.pathname === '/' || location.pathname === '/contact')) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    navigate('/contact');
  };

  const services = servicesData;
  const HeadingTag = isStandalonePage ? 'h1' : 'h2';

  const getStackedPose = (index) => {
    if (prefersReducedMotion) {
      return { x: 0, y: 0, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1 };
    }

    if (layoutMode === 'desktop') {
      if (index >= 8) {
        return index === 8
          ? { x: '52%', y: 0, rotateZ: -2, rotateY: 5, rotateX: 0, scale: 0.97 }
          : { x: '-52%', y: 10, rotateZ: 2, rotateY: -5, rotateX: 0, scale: 0.95 };
      }

      const desktopPoses = [
        { x: '156%', y: 0, rotateZ: -4, rotateY: 8, rotateX: 0, scale: 0.98 },
        { x: '52%', y: 10, rotateZ: -1.5, rotateY: 4, rotateX: 0, scale: 0.96 },
        { x: '-52%', y: 20, rotateZ: 1.5, rotateY: -4, rotateX: 0, scale: 0.94 },
        { x: '-156%', y: 30, rotateZ: 4, rotateY: -8, rotateX: 0, scale: 0.92 }
      ];
      return desktopPoses[index % 4];
    }

    if (layoutMode === 'tablet') {
      return index % 2 === 0
        ? { x: '52%', y: 0, rotateZ: -2.5, rotateY: 6, rotateX: 0, scale: 0.98 }
        : { x: '-52%', y: 10, rotateZ: 2.5, rotateY: -6, rotateX: 0, scale: 0.96 };
    }

    // Mobile: vertical deck stack with zero horizontal overflow
    return {
      x: 0,
      y: -Math.min(index, 4) * 14,
      rotateZ: index % 2 === 0 ? -1.5 : 1.5,
      rotateY: 0,
      rotateX: Math.max(1, 4 - Math.floor(index / 2)),
      scale: Math.max(0.88, 0.98 - index * 0.015)
    };
  };

  const spreadPose = { x: 0, y: 0, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1 };

  return (
    <section
      id="services"
      ref={sectionRef}
      className="scroll-mt-[var(--header-height)] py-10 lg:py-12 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 right-0 w-64 h-64 bg-gradient-to-br from-tech-blue/10 to-tech-purple/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 left-0 w-64 h-64 bg-gradient-to-br from-tech-green/10 to-neon-green/10 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Compact Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-6 lg:mb-8"
        >
          <div className="mb-2">
            <span className="inline-block bg-gradient-to-r from-tech-blue to-tech-purple text-white px-4 mt-9 py-1 rounded-full text-xs font-semibold">
              Our Services
            </span>
          </div>

          <HeadingTag className="text-2xl sm:text-3xl font-bold mb-2">
            Complete <span className="gradient-text">Tech Solutions</span>
          </HeadingTag>

          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            From concept to deployment in Hosur and Bangalore, we provide end-to-end technology solutions that drive business growth and innovation.
          </p>
        </motion.div>

        {/* Services 3D Stacked-to-Spread Grid */}
        <div
          ref={gridRef}
          data-testid="services-cards-grid"
          data-spread={isSpread ? 'true' : 'false'}
          style={{ perspective: '1400px' }}
          className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8"
        >
          {services.map((service, index) => {
            const Icon = ICON_MAP[service.iconName] || Code2;
            const targetPose = isSpread ? spreadPose : getStackedPose(index);
            const zIndex = isSpread ? 10 + index : 100 - index * 5;
            const accentGradient =
              index % 2 === 0 ? 'from-tech-blue to-blue-500' : 'from-cyan-400 to-teal-500';

            return (
              <motion.div
                key={service.slug}
                data-testid={`service-card-${index}`}
                initial={getStackedPose(index)}
                animate={targetPose}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.15 }
                    : {
                        duration: 0.72,
                        delay: isSpread ? index * 0.08 : (services.length - 1 - index) * 0.03,
                        ease: [0.22, 1, 0.36, 1]
                      }
                }
                style={{
                  zIndex,
                  transformStyle: 'preserve-3d'
                }}
                className="group relative h-full"
              >
                <Link
                  to={`/services/${service.slug}`}
                  className={`relative overflow-hidden h-full flex items-start gap-3.5 bg-white rounded-2xl p-5 border border-gray-200/80 hover:border-tech-blue/40 ${
                    isSpread ? 'shadow-sm hover:shadow-xl' : 'shadow-xl'
                  } transition-shadow duration-300`}
                >
                  {/* Left accent bar */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b ${accentGradient}`}
                  />

                  {/* Icon */}
                  <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                    <Icon className="w-6 h-6 text-tech-blue" strokeWidth={1.9} />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base lg:text-lg font-bold mb-1.5 text-gray-900 group-hover:text-tech-blue transition-colors duration-300 leading-snug">
                      {service.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>

                  {/* Hover gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/5 to-white/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center bg-gradient-to-r from-tech-blue to-tech-purple rounded-2xl p-6 md:p-7 text-white"
        >
          <h3 className="text-xl md:text-2xl font-bold mb-2">
            Ready to Transform Your Business?
          </h3>
          <p className="text-sm md:text-base opacity-90 mb-4 max-w-2xl mx-auto">
            Let's discuss how our comprehensive tech solutions can accelerate your growth and innovation.
          </p>
          <motion.button
            type="button"
            onClick={handleConsultationClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white text-tech-blue px-7 py-3 rounded-full text-sm font-semibold hover:shadow-xl transition-all duration-300 inline-flex items-center space-x-2 cursor-pointer"
          >
            <span>Get a Free Consultation</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

export default Services;
