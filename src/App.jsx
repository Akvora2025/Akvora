import { useState, useEffect } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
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

    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveSection(section);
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
      title: 'Akvora Technology Solutions',
      description:
        'Akvora Technology Solutions is a technology company in Hosur delivering full-stack development, AI solutions, web and mobile applications, cloud deployment and digital services.',
      keywords:
        'Akvora Technology Solutions, Akvora, Akvora Solutions, Akvora Technologies, Akvora Hosur, technology company in Hosur',
      url: '/'
    },
    about: {
      title: 'About Akvora Technology Solutions',
      description:
        'Learn about Akvora Technology Solutions in Hosur, Tamil Nadu—our mission, engineering standards, and digital transformation expertise across India.',
      keywords:
        'about Akvora Technology Solutions, Akvora Hosur, IT company in Hosur, software engineering Hosur',
      url: '/about'
    },
    services: {
      title: 'Technology Services – Akvora',
      description:
        'Explore full-stack web development, mobile apps, AI integration, cloud deployment, and SEO services from Akvora Technology Solutions in Hosur and Bangalore.',
      keywords:
        'Akvora services, web development Hosur, AI integration services, mobile apps, cloud deployment, SEO services Hosur',
      url: '/services'
    },
    internships: {
      title: 'Internship Programs – Akvora',
      description:
        'Apply for remote internship training programs at Akvora Technology Solutions across Python, AI, ML, GenAI, Full-Stack Web Development, and Digital Marketing.',
      keywords:
        'Akvora internships, internship programs, Python AI internship, full-stack web internship, digital marketing internship',
      url: '/internships'
    },
    contact: {
      title: 'Contact Akvora Technology Solutions',
      description:
        'Contact Akvora Technology Solutions in Hosur for full-stack software, AI integration, cloud deployment, or SEO services and request a free consultation.',
      keywords:
        'contact Akvora Technology Solutions, Akvora Hosur phone, Akvora email, software development inquiry Hosur',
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
        <Motion.div
          key={activeSection}
          initial={false}
          animate="in"
          exit="out"
          variants={pageVariants}
          transition={pageTransition}
          className="w-full"
        >
          {components.map((Component, index) => {
            const isHero = Component === Hero;
            return (
              <div key={index}>
                {isHero || Component === CallToAction ? (
                  <Component setActiveSection={handleSectionChange} />
                ) : (
                  <Component />
                )}
              </div>
            );
          })}
        </Motion.div>
      );
    }

    const Component = components[0];
    if (Component) {
      return (
        <Motion.div
          key={activeSection}
          initial={false}
          animate="in"
          exit="out"
          variants={pageVariants}
          transition={pageTransition}
          className="min-h-screen flex flex-col"
        >
          <Component isStandalonePage />
        </Motion.div>
      );
    }
    return null;
  };

  const currentPageUrl = `${SITE_URL}${currentSeo.url === '/' ? '/' : currentSeo.url}`;

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND_FULL_NAME,
    alternateName: BRAND_NAME,
    url: `${SITE_URL}/`
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND_FULL_NAME,
    alternateName: BRAND_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/transpareny_logo.png`,
    description:
      'Akvora Technology Solutions is a technology company in Hosur delivering full-stack development, AI solutions, web and mobile applications, cloud deployment and digital services.',
    email: 'contactakvora@gmail.com',
    telephone: ['+91-93619-92041', '+91-80569-63761'],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+91-93619-92041',
      email: 'contactakvora@gmail.com',
      contactType: 'customer support',
      areaServed: 'IN'
    },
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
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: currentSeo.title,
    description: currentSeo.description,
    url: currentPageUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: BRAND_FULL_NAME,
      url: `${SITE_URL}/`
    }
  };

  const servicesItemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Akvora Technology Solutions Services',
    itemListElement: servicesData.map((service, index) => ({
      '@type': 'Service',
      position: index + 1,
      name: service.title,
      description: service.shortDescription,
      url: `${SITE_URL}/services/${service.slug}`,
      provider: { '@type': 'Organization', name: BRAND_FULL_NAME, url: `${SITE_URL}/` }
    }))
  };

  const breadcrumbLabels = {
    about: 'About Us',
    services: 'Services',
    internships: 'Internships',
    contact: 'Contact Us'
  };

  const structuredData = [
    websiteSchema,
    organizationSchema,
    webPageSchema,
    ...(activeSection === 'home' || activeSection === 'services' ? [servicesItemListSchema] : []),
    ...(breadcrumbLabels[activeSection]
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: breadcrumbLabels[activeSection],
                item: currentPageUrl
              }
            ]
          }
        ]
      : [])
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

      <Header activeSection={activeSection} />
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
