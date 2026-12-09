import { motion as Motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Zap, Cloud, GraduationCap } from 'lucide-react';

const Hero = () => {
  const prefersReducedMotion = useReducedMotion();

  const handleInternshipsClick = (e) => {
    const internshipSection = document.getElementById('internships');
    if (internshipSection) {
      e.preventDefault();
      internshipSection.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  };

  return (
    <section id="home" className="min-h-[calc(100dvh-var(--header-height))] flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/60 pt-[calc(var(--header-height)+1.25rem)] pb-12">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-tech-blue/20 to-tech-purple/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-tech-green/20 to-neon-green/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-neon-green rounded-full animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-3 h-3 bg-tech-purple rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 right-1/3 w-2 h-2 bg-tech-blue rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <Motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.4, 0.0, 0.2, 1] }}
            className="text-center lg:text-left"
          >
            {/* Badge */}
           

            {/* Main Headline */}
            <Motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.4, 0.0, 0.2, 1] }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4"
            >
              Building Smarter Solutions with{' '}
              <span className="gradient-text">Full-Stack, AI & Deployment</span>
            </Motion.h1>

            {/* Subheadline */}
            <Motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.4, 0.0, 0.2, 1] }}
              className="text-base md:text-lg text-gray-600 mb-6 max-w-xl mx-auto lg:mx-0"
            >
              At Akvora Technology Solutions in Hosur, we help startups and businesses across Hosur, Bangalore, and India accelerate growth with full-stack web &amp; mobile apps, AI integration, cloud deployment, and SEO services.
            </Motion.p>

            {/* CTA Buttons */}
            <Motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25, ease: [0.4, 0.0, 0.2, 1] }}
              className="flex flex-col items-stretch sm:items-center lg:items-start gap-3.5"
            >
              <Link
                to="/internships"
                onClick={handleInternshipsClick}
                data-testid="hero-internships-cta"
                className="akvora-cta-border group w-full sm:w-auto cursor-pointer focus:outline-none focus:ring-2 focus:ring-tech-blue focus:ring-offset-2 motion-safe:hover:scale-[1.02]"
              >
                <span className="relative z-10 w-full sm:w-auto bg-white hover:bg-blue-50/90 text-gray-900 px-8 py-3.5 rounded-full font-semibold inline-flex items-center justify-center gap-2.5 transition-colors duration-200">
                  <GraduationCap className="w-5 h-5 text-tech-blue flex-shrink-0" aria-hidden="true" />
                  <span className="group-hover:text-tech-blue transition-colors duration-200">Internships</span>
                  <ArrowRight
                    className="w-4 h-4 text-tech-blue transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 flex-shrink-0"
                    aria-hidden="true"
                  />
                </span>
              </Link>

              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto justify-center lg:justify-start">
                <Link
                  to="/contact"
                  className="bg-gradient-to-r from-tech-blue to-tech-purple text-white px-8 py-4 rounded-full font-semibold hover:shadow-xl transform hover:scale-105 transition-all duration-300 cursor-pointer inline-flex items-center justify-center space-x-2 neon-glow"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/services"
                  className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-full font-semibold hover:border-tech-blue hover:text-tech-blue transition-all duration-300 cursor-pointer inline-flex items-center justify-center"
                >
                  Services
                </Link>
              </div>
            </Motion.div>

            {/* Stats */}
            <Motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="grid grid-cols-3 gap-6 mt-8 pt-6 border-t border-gray-200"
            >
              <div className="text-center">
                <div className="text-2xl font-bold gradient-text">5+</div>
                <div className="text-sm text-gray-600">Projects Delivered</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold gradient-text">24/7</div>
                <div className="text-sm text-gray-600">Support Available</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold gradient-text">99%</div>
                <div className="text-sm text-gray-600">Client Satisfaction</div>
              </div>
            </Motion.div>
          </Motion.div>

          {/* Visual/Illustration */}
          <Motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative"
          >
            <div className="relative">
              {/* Main tech illustration */}
              <div className="relative w-full max-w-lg mx-auto">
                {/* Center circle */}
                <Motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-48 h-48 mx-auto bg-gradient-to-br from-tech-blue to-tech-purple rounded-full flex items-center justify-center shadow-2xl"
                >
                  <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-inner">
                    <Sparkles className="w-16 h-16 gradient-text" />
                  </div>
                </Motion.div>

                {/* Floating icons */}
                <Motion.div
                  animate={{ y: [-10, 10, -10] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-4 -left-8 w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center border-2 border-tech-blue/20"
                >
                  <Zap className="w-8 h-8 text-tech-blue" />
                </Motion.div>

                <Motion.div
                  animate={{ y: [10, -10, 10] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute -top-4 -right-8 w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center border-2 border-tech-purple/20"
                >
                  <Cloud className="w-8 h-8 text-tech-purple" />
                </Motion.div>

                <Motion.div
                  animate={{ y: [-5, 15, -5] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                  className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center border-2 border-tech-green/20"
                >
                  <ArrowRight className="w-8 h-8 text-tech-green" />
                </Motion.div>
              </div>

              {/* Glowing orbs */}
              <div className="absolute top-1/4 -left-8 w-4 h-4 bg-neon-green rounded-full animate-pulse"></div>
              <div className="absolute bottom-1/4 -right-8 w-3 h-3 bg-tech-purple rounded-full animate-pulse"></div>
              <div className="absolute top-3/4 left-1/4 w-2 h-2 bg-tech-blue rounded-full animate-pulse"></div>
            </div>
          </Motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <Motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <Motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-gray-400 rounded-full flex justify-center"
        >
          <div className="w-1 h-3 bg-gray-400 rounded-full mt-2"></div>
        </Motion.div>
      </Motion.div>
    </section>
  );
};


export default Hero;
