import { useState, useRef, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Terminal,
  BarChart3,
  Sparkles,
  Bot,
  Brain,
  Layers,
  MessageSquareCode,
  Code2,
  Megaphone,
  ArrowRight,
  GraduationCap,
  Laptop
} from 'lucide-react';
import { INTERNSHIP_DOMAINS } from '../data/internships';
import { fetchPublicInternshipConfig } from '../services/internshipApi';
import InternshipForm from './InternshipForm';

const DOMAIN_ICON_MAP = {
  Terminal,
  BarChart3,
  Sparkles,
  Bot,
  Brain,
  Layers,
  MessageSquareCode,
  Code2,
  Megaphone
};

const getIconMotionClass = (iconName) => {
  if (iconName === 'Sparkles' || iconName === 'Bot' || iconName === 'Brain') {
    return 'akvora-icon-tilt';
  }
  if (iconName === 'BarChart3' || iconName === 'Layers' || iconName === 'Megaphone') {
    return 'akvora-icon-sway';
  }
  return 'akvora-icon-float';
};

const Internships = ({ isStandalonePage = false }) => {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectionTick, setSelectionTick] = useState(0);
  const [publicConfig, setPublicConfig] = useState(null);

  useEffect(() => {
    let active = true;
    fetchPublicInternshipConfig().then((result) => {
      if (active && result?.config) {
        setPublicConfig(result.config);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const HeadingTag = isStandalonePage ? motion.h1 : motion.h2;

  const handleApplyNow = (domainTitle) => {
    setSelectedDomain(domainTitle);
    setSelectionTick((prev) => prev + 1);

    requestAnimationFrame(() => {
      const formEl = document.getElementById('internship-application-form');
      if (formEl) {
        formEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
      const firstInput = document.getElementById('internship-fullName');
      if (firstInput) {
        setTimeout(() => {
          firstInput.focus({ preventScroll: true });
        }, prefersReducedMotion ? 0 : 400);
      }
    });
  };

  const handleReturnToSection = () => {
    setSelectedDomain('');
    sectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
  };

  return (
    <section
      id="internships"
      ref={sectionRef}
      className={`scroll-mt-[var(--header-height)] ${
        isStandalonePage
          ? 'pt-[calc(var(--header-height)+2rem)] pb-14 lg:pb-20'
          : 'py-14 lg:py-20'
      } bg-gradient-to-br from-slate-50 via-white to-blue-50/40 relative overflow-hidden`}
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-16 -left-24 w-72 h-72 bg-gradient-to-br from-tech-blue/10 to-tech-purple/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 -right-24 w-72 h-72 bg-gradient-to-br from-tech-green/10 to-neon-green/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-7 lg:mb-8"
        >
          <div className="mb-3">
            <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-tech-blue to-tech-purple text-white px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Paid Internship Training Programs</span>
            </span>
          </div>

          <HeadingTag className="text-3xl sm:text-4xl font-bold mb-3 text-gray-900">
            Build Your Future with <span className="gradient-text">Akvora Internships</span>
          </HeadingTag>

          <p className="text-sm sm:text-base text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Gain practical knowledge, work on technology-focused projects, and develop
            industry-relevant skills across AI, Python, software development, and digital marketing
            through Akvora&apos;s internship training programs.
          </p>

          {publicConfig?.remoteInternshipOnly && (
            <div
              data-testid="remote-internship-notice"
              className="mt-5 max-w-2xl mx-auto bg-gradient-to-r from-blue-50 via-white to-teal-50 border border-blue-200/80 rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 shadow-sm flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3.5 text-center sm:text-left"
            >
              <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-tech-blue to-tech-purple text-white px-3 py-1 rounded-full text-xs font-bold tracking-wide flex-shrink-0">
                <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{publicConfig.remoteInternshipLabel}</span>
              </span>
              <p className="text-xs sm:text-sm text-gray-700 font-medium leading-snug">
                {publicConfig.remoteInternshipMessage}
              </p>
            </div>
          )}
        </motion.div>

        {/* 9 Internship Domain Cards */}
        <div
          data-testid="internship-domains-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-9 lg:mb-10"
        >
          {INTERNSHIP_DOMAINS.map((domain, index) => {
            const Icon = DOMAIN_ICON_MAP[domain.iconName] || Code2;
            const isSelected = selectedDomain === domain.title;
            const accentGradient =
              index % 2 === 0 ? 'from-tech-blue to-blue-500' : 'from-cyan-400 to-teal-500';
            const iconMotionClass = getIconMotionClass(domain.iconName);

            return (
              <motion.article
                key={domain.id}
                data-testid={`internship-card-${domain.id}`}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.96 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.12 }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.5,
                  delay: prefersReducedMotion ? 0 : (index % 4) * 0.09,
                  ease: [0.22, 1, 0.36, 1]
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -5 }}
                className={`group relative flex flex-col justify-between bg-white rounded-xl p-3.5 sm:p-4 border transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-blue-900/10 ${
                  isSelected
                    ? 'border-tech-blue ring-2 ring-tech-blue/20 shadow-md'
                    : 'border-gray-200/80 hover:border-cyan-500/60'
                }`}
              >
                {/* Left accent bar matching Akvora Services cards */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-gradient-to-b transition-all duration-300 group-hover:w-1.5 group-hover:from-tech-blue group-hover:to-cyan-400 ${accentGradient}`}
                />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div
                      data-testid={`internship-icon-${domain.id}`}
                      className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-blue-100 group-hover:to-cyan-100 group-hover:shadow-sm motion-safe:group-hover:scale-110 motion-safe:group-hover:rotate-3"
                    >
                      <span
                        className={`inline-flex items-center justify-center ${
                          prefersReducedMotion ? '' : iconMotionClass
                        }`}
                        style={
                          prefersReducedMotion
                            ? undefined
                            : { animationDelay: `${(index % 9) * 180}ms` }
                        }
                      >
                        <Icon
                          className="w-4 h-4 text-tech-blue group-hover:text-cyan-700 transition-colors duration-200"
                          strokeWidth={2}
                        />
                      </span>
                    </div>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 truncate group-hover:bg-blue-50 group-hover:text-tech-blue transition-colors duration-200">
                      {domain.category}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-[15px] font-bold text-gray-900 group-hover:text-tech-blue transition-colors duration-200 mb-1 leading-snug">
                    {domain.title}
                  </h3>

                  <p className="text-xs text-gray-600 leading-snug mb-3">
                    {domain.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyNow(domain.title)}
                  aria-label={`Apply Now for ${domain.title}`}
                  className={`w-full min-h-[34px] px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-tech-blue to-tech-purple text-white shadow-sm'
                      : 'bg-blue-50 text-tech-blue hover:bg-gradient-to-r hover:from-tech-blue hover:to-tech-purple hover:text-white'
                  }`}
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </motion.article>
            );
          })}
        </div>

        {/* Application Form */}
        <InternshipForm
          preselectedDomain={selectedDomain}
          selectionTick={selectionTick}
          onReturnToInternships={handleReturnToSection}
        />
      </div>
    </section>
  );
};

export default Internships;
