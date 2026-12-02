import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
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
import FallingCard from './FallingCard';

const Services = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleConsultationClick = () => {
    const contactEl = document.getElementById('contact');
    if (contactEl && (location.pathname === '/' || location.pathname === '/contact')) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    navigate('/contact');
  };

  const services = [
    {
      icon: Code2,
      title: 'Full-Stack Development',
      description: 'Responsive, scalable, and custom web & mobile applications tailored to your business needs.'
    },
    {
      icon: Bot,
      title: 'AI Integration',
      description: 'Intelligent automation, chatbots, and data-driven insights for better business decisions.'
    },
    {
      icon: Cloud,
      title: 'Deployment & Cloud',
      description: 'Fast, secure, and scalable cloud infrastructure with CI/CD pipelines for seamless deployment.'
    },
    {
      icon: GraduationCap,
      title: 'Webinars, Seminars & Career Guidance',
      description: 'Interactive learning sessions, expert talks, and personalized career guidance to help students and professionals achieve their goals.'
    },
    {
      icon: Laptop,
      title: 'Web Applications',
      description: 'Custom, responsive websites and web platforms that streamline business operations and improve customer experience.'
    },
    {
      icon: Smartphone,
      title: 'Mobile Apps',
      description: 'Android and iOS apps that let customers access services and connect with the business on the go.'
    },
    {
      icon: Search,
      title: 'Google Indexing',
      description: 'Technical setup and indexing improvements that help eligible website pages appear in Google Search.'
    },
    {
      icon: Store,
      title: 'Google Business Profile Setup',
      description: 'Create and optimize a business profile so local customers can discover business information, location, hours and contact details on Google.'
    },
    {
      icon: TrendingUp,
      title: 'SEO',
      description: 'Improve website structure, content and search visibility to attract relevant organic traffic over time.'
    },
    {
      icon: LayoutTemplate,
      title: 'Portfolio Websites',
      description: 'Professional personal or business portfolios that showcase work, skills, projects and build credibility.'
    }
  ];

  return (
    <section
      id="services"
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
            <span className="inline-block bg-gradient-to-r from-tech-blue to-tech-purple mt-9 text-white px-4 py-1 rounded-full text-xs font-semibold">
              Our Services
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            Complete <span className="gradient-text">Tech Solutions</span>
          </h2>

          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            From concept to deployment, we provide end-to-end technology solutions that drive business growth and innovation.
          </p>
        </motion.div>

        {/* Services Individual Falling Cards Grid */}
        <div
          data-testid="services-cards-grid"
          className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8"
        >
          {services.map((service, index) => {
            const Icon = service.icon;
            const accentGradient =
              index % 2 === 0 ? 'from-tech-blue to-blue-500' : 'from-cyan-400 to-teal-500';

            return (
              <FallingCard
                key={service.title}
                testId={`service-card-${index}`}
                delay={(index % 4) * 0.07}
                className="group relative h-full"
              >
                <div className="relative overflow-hidden h-full flex items-start gap-3.5 bg-white rounded-2xl p-5 border border-gray-200/80 hover:border-gray-300 shadow-sm hover:shadow-xl transition-shadow duration-300">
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
                    <h3 className="text-base lg:text-lg font-bold mb-1.5 text-gray-900 group-hover:text-gray-800 transition-colors duration-300 leading-snug">
                      {service.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  {/* Hover gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/5 to-white/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                </div>
              </FallingCard>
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
