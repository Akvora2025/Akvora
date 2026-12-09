import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Internships from './components/Internships';
import WhyChooseUs from './components/WhyChooseUs';
import Founders from './components/Founders';
import CallToAction from './components/CallToAction';
import Contact from './components/Contact';
import Footer from './components/Footer';
import SEO from './components/SEO';
import { foundersData, SITE_URL, BRAND_NAME, BRAND_FULL_NAME, COMPANY_LOCATION } from './data/founders';
import { servicesData } from './data/services';

function App({ initialSection, isNotFound = false }) {
  const location = useLocation();

  const getDefaultSection = () => {
    if (initialSection) return initialSection;
    if (location.pathname === '/about') return 'about';
    if (location.pathname === '/services') return 'services';
    if (location.pathname === '/internships') return 'internships';
    if (location.pathname === '/contact') return 'contact';
    if (location.pathname === '/founders') return 'founders';
    if (location.pathname === '/ceo') return 'ceo';
    return 'home';
  };

  const [activeSection, setActiveSection] = useState(getDefaultSection());
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const nextSection =
      initialSection ||
      (location.pathname === '/about'
        ? 'about'
        : location.pathname === '/services'
        ? 'services'
        : location.pathname === '/internships'
        ? 'internships'
        : location.pathname === '/contact'
        ? 'contact'
        : location.pathname === '/founders'
        ? 'founders'
        : location.pathname === '/ceo'
        ? 'ceo'
        : 'home');
    setActiveSection(nextSection);
  }, [location.pathname, initialSection]);

  const handleSectionChange = (section) => {
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (section === activeSection) return;
    }

    if (section === activeSection) return;

    setIsTransitioning(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      setActiveSection(section);
    }, 50);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 350);
  };

  const sections = {
    home: {
      components: [Hero, About, Services, Internships, WhyChooseUs, Founders, CallToAction, Contact],
      showAll: true
    },
    about: {
      components: [About],
      showAll: false
    },
    services: {
      components: [Services],
      showAll: false
    },
    internships: {
      components: [Internships],
      showAll: false
    },
    founders: {
      components: [Founders],
      showAll: false
    },
    ceo: {
      components: [],
      showAll: false
    },
    contact: {
      components: [Contact],
      showAll: false
    }
  };

  const seoBySection = {
    home: {
      title: 'Akvora | Technology Solutions, AI & Software Development in Hosur',
      description:
        'Akvora Technology Solutions in Hosur offers full-stack development, AI integration, cloud deployment, web & mobile apps, and SEO. Free consultation.',
      keywords:
        'akvora, akvora technology solutions, akvora technologies, akvora hosur, technology company in hosur, web development company in hosur, ai integration services hosur, seo services hosur, software development bangalore',
      url: '/'
    },
    about: {
      title: 'About Akvora | Technology Solutions Company in Hosur & Bangalore',
      description:
        'Learn about Akvora Technology Solutions in Hosur. We bridge innovation and execution with full-stack, AI, cloud, and SEO services for growing businesses.',
      keywords:
        'about akvora, akvora technology solutions, technology company in hosur, it company in hosur, akvora mission',
      url: '/about'
    },
    services: {
      title: 'IT & Software Services in Hosur | Web, Mobile, AI & SEO – Akvora',
      description:
        'Explore Akvora services in Hosur: Full-Stack Development, AI Integration, Cloud Deployment, Web & Mobile Apps, SEO, Google Indexing, and Portfolio Websites.',
      keywords:
        'akvora services, web development company in hosur, ai development services hosur, mobile app development hosur, seo services hosur, cloud deployment services',
      url: '/services'
    },
    internships: {
      title: 'Internships in Hosur | AI, Python, Web & Digital Marketing – Akvora',
      description:
        'Apply for practical internship training programs at Akvora Technology Solutions across Python, AI, ML, GenAI, Full-Stack Web Development, and Digital Marketing.',
      keywords:
        'akvora internships, internship in hosur, ai internship, python internship, full stack web development internship, digital marketing internship',
      url: '/internships'
    },
    contact: {
      title: 'Contact Akvora | Technology Solutions in Hosur & Bangalore',
      description:
        'Contact Akvora Technology Solutions in Hosur for web, mobile, AI, cloud, or SEO services. Call, WhatsApp, or send a project inquiry for a free consultation.',
      keywords:
        'contact akvora, akvora hosur phone, akvora email, start project akvora, web development inquiry hosur',
      url: '/contact'
    }
  };

  const currentSeo = seoBySection[activeSection] || seoBySection.home;

  const pageVariants = {
    initial: { opacity: 0, y: 15, scale: 0.98 },
    in: { opacity: 1, y: 0, scale: 1 },
    out: { opacity: 0, y: -10, scale: 1.01 }
  };

  const pageTransition = {
    type: 'tween',
    ease: [0.25, 0.46, 0.45, 0.94],
    duration: 0.35
  };

  const renderSection = () => {
    const currentSection = sections[activeSection];
    if (!currentSection) return null;

    const { components, showAll } = currentSection;

    if (showAll) {
      return (
        <motion.div
          key={activeSection}
          initial="initial"
          animate="in"
          exit="out"
          variants={pageVariants}
          transition={pageTransition}
          className="w-full"
        >
          {components.map((Component, index) => {
            const isHero = Component === Hero;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.05,
                  ease: [0.4, 0.0, 0.2, 1]
                }}
              >
                {isHero || Component === CallToAction ? (
                  <Component setActiveSection={handleSectionChange} />
                ) : (
                  <Component />
                )}
              </motion.div>
            );
          })}
        </motion.div>
      );
    }

    const Component = components[0];
    if (Component) {
      return (
        <motion.div
          key={activeSection}
          initial="initial"
          animate="in"
          exit="out"
          variants={pageVariants}
          transition={pageTransition}
          className="min-h-screen flex flex-col"
        >
          <Component isStandalonePage />
        </motion.div>
      );
    }
    return null;
  };

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: BRAND_NAME,
      alternateName: BRAND_FULL_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/transpareny_logo.png`,
      description:
        'Akvora Technology Solutions in Hosur delivers full-stack development, AI integration, cloud deployment, web & mobile applications, SEO services, and technical education.',
      email: 'contactakvora@gmail.com',
      telephone: ['+91-93619-92041', '+91-80569-63761'],
      address: {
        '@type': 'PostalAddress',
        addressLocality: COMPANY_LOCATION.locality,
        addressRegion: COMPANY_LOCATION.region,
        addressCountry: COMPANY_LOCATION.country
      },
      areaServed: ['Hosur', 'Bangalore', 'Tamil Nadu', 'Karnataka', 'India'],
      founder: foundersData.map((f) => ({
        '@type': 'Person',
        name: f.name,
        jobTitle: f.role,
        url: `${SITE_URL}/founders/${f.slug}`,
        sameAs: [f.linkedin, f.github]
      })),
      sameAs: [
        'https://www.linkedin.com/company/akvora',
        'https://www.instagram.com/akvora_solutions/',
        'https://whatsapp.com/channel/0029VbBeQ8n65yDKjr7Q703r'
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: BRAND_FULL_NAME,
      image: `${SITE_URL}/transpareny_logo.png`,
      url: SITE_URL,
      email: 'contactakvora@gmail.com',
      telephone: '+91-93619-92041',
      address: {
        '@type': 'PostalAddress',
        addressLocality: COMPANY_LOCATION.locality,
        addressRegion: COMPANY_LOCATION.region,
        addressCountry: COMPANY_LOCATION.country
      },
      areaServed: [
        { '@type': 'City', name: 'Hosur' },
        { '@type': 'City', name: 'Bangalore' },
        { '@type': 'State', name: 'Tamil Nadu' },
        { '@type': 'State', name: 'Karnataka' }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: BRAND_NAME,
      alternateName: BRAND_FULL_NAME,
      url: SITE_URL
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: currentSeo.title,
      description: currentSeo.description,
      url: `${SITE_URL}${currentSeo.url === '/' ? '/' : currentSeo.url}`,
      isPartOf: {
        '@type': 'WebSite',
        name: BRAND_NAME,
        url: SITE_URL
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Akvora Services',
      itemListElement: servicesData.map((service, index) => ({
        '@type': 'Service',
        position: index + 1,
        name: service.title,
        description: service.shortDescription,
        url: `${SITE_URL}/services/${service.slug}`,
        provider: { '@type': 'Organization', name: BRAND_NAME, url: SITE_URL }
      }))
    }
  ];

  return (
    <div className="App bg-white">
      <SEO
        title={currentSeo.title}
        description={currentSeo.description}
        keywords={currentSeo.keywords}
        url={currentSeo.url}
        robots={
          isNotFound
            ? 'noindex, nofollow'
            : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        }
        structuredData={structuredData}
      />

      <Header
        activeSection={activeSection}
        setActiveSection={handleSectionChange}
        isTransitioning={isTransitioning}
      />
      <main className="relative overflow-hidden">
        <AnimatePresence
          mode="wait"
          initial={false}
          onExitComplete={() => {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
          }}
        >
          {renderSection()}
        </AnimatePresence>
      </main>
      <Footer setActiveSection={handleSectionChange} />
    </div>
  );
}

export default App;
