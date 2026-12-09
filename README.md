# Akvora — Modern Technology Solutions Landing Page

## 1. Project Title

**Akvora** (`akvora-landing`) — Corporate Landing Page & Leadership Showcase

---

## 2. Project Overview

**Akvora** is a client-side Single Page Application (SPA) built with React, Vite, Tailwind CSS v4, and Framer Motion. It serves as the official web presence for **Akvora**, a technology solutions company specializing in Full-Stack Development, AI Integration, Cloud Deployment, and technical education (Webinars, Seminars & Career Guidance).

- **Main Purpose**: Present Akvora's service offerings, company mission, value propositions, and leadership team, while providing a working contact form for prospective clients.
- **Target Users**: Startups, enterprises, and students/professionals seeking software engineering, AI automation, cloud infrastructure, or career mentorship.
- **Current Development Status**: Live / Production-ready static frontend SPA. No custom backend or database is present; form submissions are delegated to Formspree.

---

## 3. Objectives

- Deliver a fast, responsive, modern landing page with smooth section transitions and scroll-triggered animations.
- Provide dedicated, SEO-optimized routes for the company's leadership (`/founders` and `/ceo`) alongside the main landing experience (`/`).
- Enable direct client inquiries via an integrated contact form without maintaining a custom backend server.

---

## 4. Main Features

- **Multi-Section Landing Page (`/`)**: Interactive section switching (`Home`, `About`, `Services`, `Founders`, `Contact`) with `AnimatePresence` page transitions and smooth scroll-to-top behavior.
- **Dedicated Leadership Routes**:
  - `/founders` (`FoundersPage.jsx`): Dedicated page showcasing the founders (Aravind K. and Karthik K.) with structured JSON-LD data.
  - `/ceo` (`CEOPage.jsx`): Dedicated profile page for CEO Aravind K. with detailed biography and JSON-LD `Person` schema.
- **Dynamic SEO Management (`SEO.jsx`)**: Programmatically updates `document.title`, meta descriptions, keywords, Open Graph tags, Twitter Card tags, canonical URLs, and JSON-LD structured data per route.
- **Contact Form Integration (`Contact.jsx`)**: Powered by `@formspree/react` (`useForm("xjkagrvl")`) with submission state handling (success banner, error banner, and automatic form reset).
- **Responsive Navigation (`Header.jsx`)**: Sticky glassmorphic header with scroll detection, active section indicators, and an animated mobile drawer menu.
- **Analytics & Search Verification**: Google Analytics (`gtag.js`) and Google Site Verification (`googlec6d6870bbe0602df.html` + meta tag in `index.html`).

---

## 5. Technology Stack

| Technology | Version | Purpose | Where Used |
|---|---|---|---|
| **React** | `^18.2.0` | UI library & component model | `src/main.jsx`, `src/App.jsx`, `src/components/*` |
| **React DOM** | `^18.2.0` | DOM rendering | `src/main.jsx` |
| **React Router DOM** | `^6.30.1` | Client-side routing (`/`, `/founders`, `/ceo`) | `src/main.jsx`, `src/App.jsx`, `src/components/SEO.jsx`, `src/components/Header.jsx` |
| **Vite** | `^7.1.7` | Build tool & dev server | `vite.config.js`, `package.json` |
| **Tailwind CSS** | `^4.1.13` | Utility-first CSS framework (v4 `@theme` syntax) | `src/index.css`, `postcss.config.js` |
| **@tailwindcss/postcss** | `^4.1.13` | PostCSS plugin for Tailwind CSS v4 | `postcss.config.js` |
| **Autoprefixer** | `^10.4.21` | CSS vendor prefixing | `postcss.config.js` |
| **Framer Motion** | `^12.23.22` | Animations, `AnimatePresence`, `useInView` | `src/App.jsx`, `src/components/*` |
| **Lucide React** | `^0.544.0` | SVG icon library | `src/components/*` |
| **@formspree/react** | `^3.0.0` | Serverless contact form submission | `src/components/Contact.jsx` |
| **react-scroll** | `^1.9.3` | Listed in `package.json` (unused in current components) | `package.json` |
| **ESLint** | `^9.36.0` | JavaScript/JSX linting | `eslint.config.js` |

---

## 6. System Architecture

The application is a **purely client-side SPA** with no custom backend or database. Static assets are served from `public/`, and all UI rendering, routing, and animations execute in the browser. External communication consists of:
1. **Formspree API** (`@formspree/react`) for contact form submissions.
2. **Google Analytics (`gtag.js`)** for page/event tracking.
3. **Google Fonts** (`Inter`) for typography.

```
Browser (React 18 SPA)
 ├── BrowserRouter (src/main.jsx)
 │    ├── "/"         -> App.jsx (Section State: home | about | services | founders | ceo | contact)
 │    ├── "/founders" -> FoundersPage.jsx
 │    └── "/ceo"      -> CEOPage.jsx
 └── External Services
      ├── Formspree (Form ID: xjkagrvl) <- Contact.jsx
      ├── Google Analytics (gtag.js)    <- index.html
      └── Google Fonts (Inter)          <- src/index.css
```

---

## 7. Complete Folder Structure

```text
akvora-landing/
├── public/                          # Static assets served at root "/"
│   ├── images/                      # Founder profile images
│   │   ├── aravind.jpeg             # Aravind K. profile photo
│   │   └── karthik.jpg              # Karthik K. profile photo
│   ├── logo.jpg                     # Company logo (JPG)
│   ├── transpareny_logo.png         # Transparent company logo used in Header
│   ├── robots.txt                   # Search engine crawler directives
│   └── sitemap.xml                  # XML sitemap for SEO
├── src/                             # Application source code
│   ├── assets/
│   │   └── react.svg                # Unused Vite starter SVG
│   ├── components/                  # React UI components
│   │   ├── About.jsx                # Company mission, values, and overview
│   │   ├── CallToAction.jsx         # Conversion banner with benefits list
│   │   ├── CEOPage.jsx              # Standalone /ceo route page
│   │   ├── Contact.jsx              # Formspree contact form & company contact info
│   │   ├── Footer.jsx               # Footer with links, social icons, and scroll-to-top
│   │   ├── Founders.jsx             # Founders section (Aravind, Karthik)
│   │   ├── FoundersPage.jsx         # Standalone /founders route page
│   │   ├── Header.jsx               # Sticky responsive navbar & mobile drawer
│   │   ├── Hero.jsx                 # Landing hero section with CTAs and stats
│   │   ├── SEO.jsx                  # Dynamic head/meta/JSON-LD manager
│   │   ├── Services.jsx             # 4 service cards (Full-Stack, AI, Cloud, Webinars)
│   │   └── WhyChooseUs.jsx          # 4 USP cards with metrics
│   ├── App.css                      # Unused Vite starter stylesheet
│   ├── App.jsx                      # Main SPA shell & section-switching logic
│   ├── index.css                    # Tailwind v4 @import, @theme tokens, custom utilities
│   └── main.jsx                     # ReactDOM entry point & BrowserRouter routes
├── eslint.config.js                 # ESLint flat config (React Hooks + React Refresh)
├── FOUNDERS_IMAGES_README.md        # Instructions for adding founder images
├── googlec6d6870bbe0602df.html      # Google Search Console verification file
├── index.html                       # HTML entry point, meta tags, JSON-LD, gtag.js
├── LICENSE                          # MIT License
├── package.json                     # Dependencies and npm scripts
├── postcss.config.js                # PostCSS config (@tailwindcss/postcss, autoprefixer)
├── README.md                        # Project documentation
├── tailwind.config.js               # Empty file (Tailwind v4 configured in src/index.css)
└── vite.config.js                   # Vite configuration (@vitejs/plugin-react)
```

---

## 8. Frontend Architecture

- **Entry Point**: `src/main.jsx` mounts `<App />`, `<FoundersPage />`, and `<CEOPage />` inside `<BrowserRouter>` and `<Routes>`.
- **Section State Management**: `src/App.jsx` maintains `activeSection` (`'home'`, `'about'`, `'services'`, `'founders'`, `'ceo'`, `'contact'`) and `isTransitioning`. When `activeSection === 'home'`, it renders `[Hero, About, Services, WhyChooseUs, Founders, CallToAction, Contact]` sequentially. Otherwise, it renders the single selected section component.
- **Navigation**: `Header.jsx` and `Footer.jsx` invoke `setActiveSection(section)` to switch views with a 50ms scroll-to-top delay and a 350ms `AnimatePresence` transition.
- **Styling System**: Tailwind CSS v4 is imported via `@import "tailwindcss";` in `src/index.css`. Custom theme tokens (`--color-tech-blue`, `--color-tech-purple`, `--color-tech-green`, `--color-neon-green`, `--color-neon-purple`, `--font-family-sans`, `--animate-float`, `--animate-glow`) are defined in `@theme`, alongside custom `.gradient-text`, `.glass`, and `.neon-glow` utility classes.

---

## 9. Backend Architecture

**Not applicable.** This repository contains no backend server, routes, controllers, or middleware. All logic runs client-side in the browser.

---

## 10. Database Architecture

**Not applicable.** No database is used in this project. All content (services, team bios, contact info) is statically defined in React components.

---

## 11. Database Schema Documentation

**Not applicable.** No database schemas or models exist.

---

## 12. API Documentation

No custom backend API endpoints exist. External HTTP communication is limited to:

| Method | Endpoint | Purpose | Authentication | Request | Response |
|---|---|---|---|---|---|
| `POST` | Formspree (`xjkagrvl` via `@formspree/react`) | Submit contact form inquiries | Public (Formspree form ID) | Form fields: `name`, `email`, `message` | Formspree submission state (`state.succeeded`, `state.errors`) |

---

## 13. Authentication & Authorization

**Not applicable.** There is no user registration, login, session management, or protected route mechanism. All routes (`/`, `/founders`, `/ceo`) are publicly accessible.

---

## 14. Important Application Workflows

1. **Section Navigation Workflow**:
   `User clicks nav item in Header.jsx` → `setActiveSection(item.section)` → `App.jsx` `handleSectionChange()` → `window.scrollTo({ top: 0, behavior: 'smooth' })` → `setActiveSection(section)` → `AnimatePresence` animates out old section and animates in new section.
2. **Contact Form Submission Workflow**:
   `User fills name, email, message in Contact.jsx` → `onSubmit(e)` → `@formspree/react` `handleSubmit(e)` → Formspree processes submission → `state.succeeded` becomes `true` → `useEffect` clears `formData` and displays success banner.
3. **Route-Based SEO Update Workflow**:
   `User navigates to /, /founders, or /ceo` → `SEO.jsx` `useEffect` runs → updates `document.title`, `<meta>` tags, `<link rel="canonical">`, and injects/replaces `<script type="application/ld+json">`.

---

## 15. Third-Party Integrations

- **Formspree (`@formspree/react`)**: Handles contact form submissions using form ID `xjkagrvl` in `src/components/Contact.jsx`.
- **Google Analytics (`gtag.js`)**: Configured in `index.html` with tracking IDs `G-GJWJ2S6QC6` and `G-8X4ES1F4BT`.
- **Google Fonts**: Loads the `Inter` font family in `src/index.css`.

---

## 16. Environment Variables

No `.env` files or `import.meta.env` / `process.env` references exist in the codebase. All configuration (including the Formspree form ID `xjkagrvl` and Google Analytics IDs) is currently hardcoded in source files.

---

## 17. Installation & Setup

### Prerequisites
- **Node.js** 18+ and **npm**

### Installation
```bash
git clone https://github.com/Karthik0484/AKvora.git
cd AKvora
npm install
```

---

## 18. Running the Application

Start the Vite development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173` (default Vite port).

Lint the codebase:
```bash
npm run lint
```

---

## 19. Build & Deployment

Build the production bundle into `dist/`:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

The `dist/` directory can be deployed to any static hosting provider (Vercel, Netlify, GitHub Pages, etc.). Note that client-side routes (`/founders`, `/ceo`) require SPA fallback routing (`index.html`) configured on the host.

---

## 20. Testing

**No automated tests** (unit, integration, or E2E) or test frameworks (e.g., Vitest, Jest, Playwright) are configured in `package.json`.

---

## 21. Known Issues & Limitations

Verified from source code inspection:

1. **Broken Image Path in `CEOPage.jsx`**: Line 37 references `image: '/images/Aravind.jpg'`, whereas the actual file in `public/images/` is `aravind.jpeg` (case-sensitive and `.jpeg` extension).
2. **Broken Favicon Path in `index.html`**: Line 5 references `href="./public/transpareny_logo.png"`. In Vite, files in `public/` are served at `/`, so `./public/...` will 404 in production builds.
3. **Duplicate Google Analytics Scripts in `index.html`**: Two different `gtag.js` snippets are loaded (`G-GJWJ2S6QC6` on line 9 and `G-8X4ES1F4BT` on line 114).
4. **Non-Functional Header/Footer Navigation on Standalone Routes**: `src/main.jsx` passes `dummySetActiveSection = () => {}` to `<FoundersPage />` and `<CEOPage />`. Clicking section links in `Header` or `Footer` while on `/founders` or `/ceo` does nothing.
5. **Placeholder Footer Links**: `Footer.jsx` contains `href: '#'` placeholders for Services (`Full-Stack Development`, `AI Integration`, `Cloud Deployment`, `Consulting`), Company (`Blog`), and Resources (`Documentation`, `Case Studies`, `API Reference`, `Support`).
6. **Unused Files & Dependencies**:
   - `src/App.css` and `src/assets/react.svg` are unused Vite template remnants.
   - `tailwind.config.js` is empty (Tailwind v4 is configured in `src/index.css`).
   - `react-scroll` is listed in `package.json` but not imported anywhere.

---

## 22. Future Improvements

- Fix the image path in `CEOPage.jsx` (`/images/aravind.jpeg`) and favicon path in `index.html` (`/transpareny_logo.png`).
- Consolidate duplicate Google Analytics tags in `index.html`.
- Replace `dummySetActiveSection` in `src/main.jsx` with proper `react-router-dom` navigation back to `/` (e.g., passing `initialSection` or URL hash/query).
- Remove unused template files (`src/App.css`, `src/assets/react.svg`, empty `tailwind.config.js`) and unused `react-scroll` dependency.
- Add automated unit/component tests (e.g., Vitest + React Testing Library).

---

## 23. Important Files & Their Responsibilities

| File | Responsibility |
|---|---|
| [src/main.jsx](file:///d:/Akvora/src/main.jsx) | Application entry point; configures `BrowserRouter` routes (`/`, `/founders`, `/ceo`). |
| [src/App.jsx](file:///d:/Akvora/src/App.jsx) | Main SPA shell; manages `activeSection` state and `AnimatePresence` transitions. |
| [src/index.css](file:///d:/Akvora/src/index.css) | Tailwind CSS v4 setup, `@theme` color/animation tokens, and custom utility classes. |
| [src/components/Header.jsx](file:///d:/Akvora/src/components/Header.jsx) | Sticky navigation bar, active section highlighting, and mobile menu drawer. |
| [src/components/Contact.jsx](file:///d:/Akvora/src/components/Contact.jsx) | Contact form powered by `@formspree/react` (`xjkagrvl`) and company contact details. |
| [src/components/SEO.jsx](file:///d:/Akvora/src/components/SEO.jsx) | Dynamic `<head>` meta tag, Open Graph, canonical URL, and JSON-LD updater. |
| [index.html](file:///d:/Akvora/index.html) | Root HTML document, static SEO meta tags, structured data, and Google Analytics. |
| [package.json](file:///d:/Akvora/package.json) | Project metadata, dependencies, and `dev`/`build`/`lint`/`preview` scripts. |

---

## 24. Developer Guide

- **Adding a New Section to Home**: Create the component in `src/components/`, import it in `src/App.jsx`, and add it to `sections.home.components` (and optionally as its own key in `sections` and `navItems` in `Header.jsx`).
- **Styling**: Use Tailwind v4 utility classes. Custom brand colors (`tech-blue`, `tech-purple`, `tech-green`, `neon-green`, `neon-purple`) are defined in `src/index.css` under `@theme`.
- **Linting**: Run `npm run lint` before committing. Note that `eslint.config.js` ignores unused variables matching `^[A-Z_]` (e.g., `motion` or `Component` props).
