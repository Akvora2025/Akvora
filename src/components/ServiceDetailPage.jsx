import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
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
  HelpCircle,
  Layers
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import SEO from './SEO';
import { getServiceBySlug } from '../data/services';
import { SITE_URL, BRAND_NAME, BRAND_FULL_NAME, COMPANY_LOCATION } from '../data/founders';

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

const ServiceDetailPage = () => {
  const { slug } = useParams();
  const service = getServiceBySlug(slug);

  if (!service) {
    return (
      <div className="App bg-white min-h-screen flex flex-col">
        <SEO
          title="Service Not Found | Akvora Technology Solutions"
          description="The requested service page could not be found. Explore all technology solutions offered by Akvora."
          url={`/services/${slug || ''}`}
          robots="noindex, nofollow"
        />
        <Header activeSection="services" />
        <main className="flex-1 pt-[calc(var(--header-height)+3rem)] pb-20 flex items-center justify-center px-4">
          <div className="max-w-lg text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Service Not Found</h1>
            <p className="text-gray-600 mb-6">
              We could not find the service you are looking for. Explore all Akvora services or return home.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/services"
                className="bg-gradient-to-r from-tech-blue to-tech-purple text-white px-6 py-3 rounded-full text-sm font-semibold hover:shadow-lg transition-all"
              >
                View All Services
              </Link>
              <Link
                to="/"
                className="border border-gray-300 text-gray-700 px-6 py-3 rounded-full text-sm font-semibold hover:border-tech-blue hover:text-tech-blue transition-all"
              >
                Go Home
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const Icon = ICON_MAP[service.iconName] || Code2;
  const serviceUrl = `${SITE_URL}/services/${service.slug}`;
  const relatedServices = (service.relatedSlugs || [])
    .map((relSlug) => getServiceBySlug(relSlug))
    .filter(Boolean);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title,
      serviceType: service.title,
      description: service.seo.description,
      url: serviceUrl,
      provider: {
        '@type': 'Organization',
        name: BRAND_FULL_NAME,
        alternateName: BRAND_NAME,
        url: `${SITE_URL}/`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: COMPANY_LOCATION.locality,
          addressRegion: COMPANY_LOCATION.region,
          addressCountry: COMPANY_LOCATION.country
        }
      },
      areaServed: [
        { '@type': 'City', name: 'Hosur' },
        { '@type': 'City', name: 'Bangalore' },
        { '@type': 'State', name: 'Tamil Nadu' },
        { '@type': 'State', name: 'Karnataka' },
        { '@type': 'Country', name: 'India' }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: service.seo.title,
      description: service.seo.description,
      url: serviceUrl,
      isPartOf: {
        '@type': 'WebSite',
        name: BRAND_FULL_NAME,
        url: `${SITE_URL}/`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/services` },
        { '@type': 'ListItem', position: 3, name: service.title, item: serviceUrl }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: service.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a
        }
      }))
    }
  ];

  return (
    <div className="App bg-white min-h-screen flex flex-col">
      <SEO
        title={service.seo.title}
        description={service.seo.description}
        keywords={service.seo.keywords}
        url={`/services/${service.slug}`}
        structuredData={structuredData}
      />

      <Header activeSection="services" />

      <main className="flex-1 pt-[calc(var(--header-height)+1.5rem)] pb-16 bg-gradient-to-br from-slate-50/70 via-white to-blue-50/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb + Back link */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <nav aria-label="Breadcrumb" className="text-sm text-gray-600 flex items-center space-x-2">
              <Link to="/" className="hover:text-tech-blue transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link to="/services" className="hover:text-tech-blue transition-colors">
                Services
              </Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">{service.title}</span>
            </nav>

            <Link
              to="/services"
              className="inline-flex items-center space-x-1.5 text-sm font-semibold text-gray-700 hover:text-tech-blue transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Services</span>
            </Link>
          </div>

          {/* Hero Card */}
          <section className="relative overflow-hidden bg-white rounded-3xl p-7 sm:p-10 border border-gray-200/80 shadow-sm mb-10">
            <span
              aria-hidden="true"
              className="absolute left-0 top-6 bottom-6 w-1.5 rounded-r-full bg-gradient-to-b from-tech-blue to-tech-purple"
            />
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Icon className="w-7 h-7 text-tech-blue" strokeWidth={1.9} />
              </div>
              <div className="flex-1">
                <span className="inline-block bg-blue-50 text-tech-blue px-3.5 py-1 rounded-full text-xs font-semibold mb-3">
                  {service.hero.badge}
                </span>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 leading-tight">
                  {service.hero.h1}
                </h1>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6 max-w-3xl">
                  {service.hero.subtitle}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/contact"
                    className="bg-gradient-to-r from-tech-blue to-tech-purple text-white px-6 py-3 rounded-full text-sm font-semibold hover:shadow-lg transition-all inline-flex items-center space-x-2"
                  >
                    <span>Request a Free Consultation</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/services"
                    className="border border-gray-300 text-gray-700 px-6 py-3 rounded-full text-sm font-semibold hover:border-tech-blue hover:text-tech-blue transition-all"
                  >
                    Explore All 10 Services
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Overview & Deliverables */}
          <div className="grid lg:grid-cols-5 gap-8 mb-10">
            <section className="lg:col-span-3 bg-white rounded-2xl p-6 sm:p-8 border border-gray-200/80">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                About {service.title} at Akvora
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-gray-600 leading-relaxed">
                {service.overview.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <h3 className="text-lg font-bold text-gray-900 mt-7 mb-3">
                Common Business Use Cases
              </h3>
              <ul className="space-y-2.5">
                {service.useCases.map((useCase, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-tech-green flex-shrink-0 mt-0.5" />
                    <span>{useCase}</span>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-gray-200/80">
                <h2 className="text-lg font-bold text-gray-900 mb-4">What You Get</h2>
                <ul className="space-y-2.5">
                  {service.deliverables.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <CheckCircle2 className="w-4 h-4 text-tech-blue flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-gray-200/80">
                <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-tech-purple" />
                  <span>Technologies &amp; Stack</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {service.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 bg-slate-100 text-gray-800 rounded-full text-xs font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </aside>
          </div>

          {/* Process Steps */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200/80 mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-5">
              How We Deliver {service.title}
            </h2>
            <div className="grid md:grid-cols-3 gap-5">
              {service.processSteps.map((step, idx) => (
                <div
                  key={step.title}
                  className="p-5 rounded-xl bg-slate-50 border border-gray-200/70"
                >
                  <span className="inline-block text-xs font-bold text-tech-blue mb-1.5">
                    STEP 0{idx + 1}
                  </span>
                  <h3 className="text-base font-bold text-gray-900 mb-1.5">{step.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{step.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200/80 mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-tech-blue" />
              <span>Frequently Asked Questions</span>
            </h2>
            <div className="space-y-4">
              {service.faqs.map((faq, idx) => (
                <div key={idx} className="pb-4 border-b border-gray-100 last:border-b-0 last:pb-0">
                  <h3 className="text-base font-semibold text-gray-900 mb-1.5">{faq.q}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Related Services */}
          {relatedServices.length > 0 && (
            <section className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Related Akvora Services</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {relatedServices.map((rel) => {
                  const RelIcon = ICON_MAP[rel.iconName] || Code2;
                  return (
                    <Link
                      key={rel.slug}
                      to={`/services/${rel.slug}`}
                      className="group bg-white rounded-2xl p-5 border border-gray-200/80 hover:border-tech-blue/40 hover:shadow-md transition-all flex items-start gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                        <RelIcon className="w-5 h-5 text-tech-blue" strokeWidth={1.9} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-gray-900 group-hover:text-tech-blue transition-colors mb-1">
                          {rel.title}
                        </h3>
                        <p className="text-xs text-gray-600 line-clamp-2">{rel.shortDescription}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Bottom CTA */}
          <section className="text-center bg-gradient-to-r from-tech-blue to-tech-purple rounded-2xl p-7 sm:p-8 text-white">
            <h2 className="text-xl sm:text-2xl font-bold mb-2">
              Ready to Start Your {service.title} Project?
            </h2>
            <p className="text-sm sm:text-base opacity-90 mb-5 max-w-2xl mx-auto">
              Serving businesses in Hosur, Tamil Nadu, Bangalore, and across India. Reach out to discuss your goals with our engineering team.
            </p>
            <Link
              to="/contact"
              className="bg-white text-tech-blue px-7 py-3 rounded-full text-sm font-semibold hover:shadow-xl transition-all inline-flex items-center space-x-2"
            >
              <span>Contact Akvora</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ServiceDetailPage;
