import { useState, useEffect } from 'react';
import { Menu, X, GraduationCap } from 'lucide-react';
import { motion as Motion } from 'framer-motion';
import { Link } from 'react-router-dom';


const Header = ({ activeSection }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      if (offset > 100) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', section: 'home', path: '/' },
    { name: 'About', section: 'about', path: '/about' },
    { name: 'Services', section: 'services', path: '/services' },
    { name: 'Internships', section: 'internships', path: '/internships' },
    { name: 'Founders', section: 'founders', path: '/founders' },
    { name: 'Contact', section: 'contact', path: '/contact' },
  ];

  return (
    <Motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200"
          : "bg-white/10 backdrop-blur-sm"
      }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 lg:h-20 py-2">
          {/* Logo */}
          <Motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center flex-shrink-0">
            <Link
              to="/"
              className="text-2xl lg:text-3xl font-bold gradient-text cursor-pointer whitespace-nowrap flex items-center justify-center">
              <img
                src="/transpareny_logo.png"
                alt="Akvora Technology Solutions Logo"
                width="44"
                height="44"
                className="h-11 w-auto inline-block align-top mr-3.5 text-2xl lg:text-3xl"
              />
              <span>Akvora</span>
             
            </Link>
          </Motion.div>

          {/* Desktop Navigation */}
          <Motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="hidden lg:flex items-center space-x-5 xl:space-x-7">
            {navItems.map((item) => {
              const isActive = activeSection === item.section;
              const isInternship = item.section === 'internships';

              if (isInternship) {
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    data-testid="header-internships-link"
                    onClick={() => {
                      if (isActive) {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold text-sm cursor-pointer transition-all duration-200 border ${
                      isActive
                        ? 'bg-gradient-to-r from-tech-blue to-tech-purple text-white border-transparent shadow-md scale-105'
                        : 'bg-blue-50/90 text-tech-blue border-blue-200/80 hover:bg-blue-100 hover:border-tech-blue/40 hover:scale-105'
                    }`}>
                    <GraduationCap className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span>{item.name}</span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full leading-none ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-tech-green text-white'
                      }`}>
                      NEW
                    </span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => {
                    if (isActive) {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className={`font-medium cursor-pointer transition-all duration-200 relative group px-1 py-2 ${
                    isActive
                      ? 'text-tech-blue scale-105'
                      : 'text-gray-700 hover:text-tech-blue hover:scale-105'
                  }`}>
                  {item.name}
                  <span
                    className={`absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-tech-blue to-tech-purple transition-all duration-200 ${
                      isActive
                        ? 'w-full opacity-100'
                        : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-100'
                    }`}></span>
                </Link>
              );
            })}
          </Motion.nav>

          {/* CTA Button - Desktop */}
          <Motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="hidden lg:block">
            <Link
              to="/contact"
              onClick={() => {
                setIsOpen(false);
                if (activeSection === "contact") {
                  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="bg-gradient-to-r from-tech-blue to-tech-purple text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200 cursor-pointer inline-block neon-glow">
              Contact
            </Link>
          </Motion.div>

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              className="text-gray-700 hover:text-tech-blue transition-colors duration-300">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <Motion.div
          initial={false}
          animate={
            isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }
          }
          transition={{ duration: 0.2, ease: [0.4, 0.0, 0.2, 1] }}
          className="lg:hidden overflow-hidden">
          <div className="py-4 px-2 space-y-2 bg-white/95 backdrop-blur-md rounded-lg mt-2 shadow-lg border border-gray-200">
            {navItems.map((item) => {
              const isActive = activeSection === item.section;
              const isInternship = item.section === 'internships';

              if (isInternship) {
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    data-testid="mobile-header-internships-link"
                    onClick={() => {
                      setIsOpen(false);
                      if (isActive) {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className={`flex items-center justify-between w-full px-4 py-3 font-semibold cursor-pointer transition-all duration-200 rounded-lg border ${
                      isActive
                        ? 'bg-gradient-to-r from-tech-blue to-tech-purple text-white border-transparent shadow-sm'
                        : 'bg-blue-50/90 text-tech-blue border-blue-200/80 hover:bg-blue-100'
                    }`}>
                    <span className="inline-flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                      <span>{item.name}</span>
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full leading-none ${
                        isActive ? 'bg-white/20 text-white' : 'bg-tech-green text-white'
                      }`}>
                      NEW
                    </span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => {
                    setIsOpen(false);
                    if (isActive) {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className={`block w-full text-left px-4 py-3 font-medium cursor-pointer transition-all duration-200 rounded-lg ${
                    isActive
                      ? 'text-tech-blue bg-tech-blue/10 border-l-4 border-tech-blue'
                      : 'text-gray-700 hover:text-tech-blue hover:bg-gray-50'
                  }`}>
                  {item.name}
                </Link>
              );
            })}
            <div className="px-2 pt-2">
              <Link
                to="/contact"
                onClick={() => {
                  setIsOpen(false);
                  if (activeSection === "contact") {
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                className="bg-gradient-to-r from-tech-blue to-tech-purple text-white px-6 py-3 rounded-full font-semibold text-center cursor-pointer inline-block w-full neon-glow">
                Contact
              </Link>
            </div>
          </div>
        </Motion.div>
      </div>
    </Motion.header>
  );
};


export default Header;