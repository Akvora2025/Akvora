import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_URL, BRAND_FULL_NAME } from '../data/founders';

const SEO = ({
  title = BRAND_FULL_NAME,
  description = 'Akvora Technology Solutions is a technology company in Hosur delivering full-stack development, AI solutions, web and mobile applications, cloud deployment and digital services.',
  keywords = 'Akvora Technology Solutions, Akvora, Akvora Solutions, Akvora Technologies, Akvora Hosur, technology company in Hosur',
  image = `${SITE_URL}/transpareny_logo.png`,
  ogType = 'website',
  url = '',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  structuredData = null
}) => {
  const location = useLocation();

  useEffect(() => {
    const resolvedPath = url !== '' ? url : location.pathname;
    const normalizedPath = resolvedPath === '/' ? '/' : resolvedPath.replace(/\/+$/, '');
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;

    document.title = title;

    const setMeta = (selector, attr, value) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };

    setMeta('meta[name="title"]', 'content', title);
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[name="keywords"]', 'content', keywords);
    setMeta('meta[name="robots"]', 'content', robots);

    setMeta('meta[property="og:type"]', 'content', ogType);
    setMeta('meta[property="og:site_name"]', 'content', BRAND_FULL_NAME);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);

    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[name="twitter:image"]', 'content', image);
    setMeta('meta[name="twitter:url"]', 'content', canonicalUrl);

    setMeta('link[rel="canonical"]', 'href', canonicalUrl);

    if (structuredData) {
      const existingScripts = document.querySelectorAll('script[type="application/ld+json"]');
      existingScripts.forEach((script) => {
        if (script.textContent.includes('schema.org')) {
          script.remove();
        }
      });

      const items = Array.isArray(structuredData) ? structuredData : [structuredData];
      items.forEach((item) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(item);
        document.head.appendChild(script);
      });
    }
  }, [title, description, keywords, image, ogType, url, robots, location.pathname, structuredData]);

  return null;
};

export default SEO;
