/* ==========================================================================
   SITE CONTENT — edit everything here.
   Every section renders from this file. Colors live at the top of
   src/app/globals.css (:root); fonts are imported in src/app/layout.tsx.
   Images live in /public and are referenced as "/me.jpg", "/work/...".
   ========================================================================== */

export const site = {
  firstName: "Prince",
  lastName: "Patel",
  logoText: "PRINCE",
  studio: "Varunya Technologies",
  tagline: "AI engineer · designer · developer",
  role: "AI Engineer, Full-Stack Developer & Founder",
  location: "Surat, India",
  timeZone: "Asia/Kolkata",
  email: "princepatel01258@gmail.com",
  bookingUrl: "mailto:princepatel01258@gmail.com?subject=Let's%20schedule%20a%20call", // swap for your Calendly link
  cvUrl: "/cv.pdf",
  formEndpoint: "", // optional Formspree/Getform URL. Empty = opens the visitor's mail app.
  availability: "Available for Q1–Q2 engineering & client projects",

  images: {
    hero: "/me-md.jpg",
    pricing: "/me-md.jpg",
    process: "/me-md.jpg",
    recognition: "/me-md.jpg",
    contact: "/me.jpg",
  },

  /* ---------------- HERO ROOM ---------------- */
  heroStack: ["Prince", "Patel", "AI", "engineer", "and", "founder", "since", "20", "23", "designing", "a", "n", "d", "building", "products", "that", "perform"],
  room: {
    ceiling: "PRINCE PATEL",
    ceilingFar: "AI + DESIGN + DEVELOPMENT",
    leftWall: ["AI", "STUDIO"],
    rightBadges: [
      { kicker: "Founder", title: "Varunya Technologies" },
      { kicker: "Available", title: "Q1–Q2 projects" },
    ],
    rightPoster: ["YOU", "YES", "YOU"],
    floor: ["Never gonna ship a slow site", "Never gonna let you down", "Never gonna miss deadlines", "Never gonna leave you guessing"],
  },
  // Cards on the spinning ribbon in the hero. type: photo | work | stat | text
  ringCards: [
    { type: "photo", kicker: "Founder · Varunya", title: "Prince Patel", sub: "AI engineer · designer · developer", image: "/me.jpg", tone: "accent" },
    { type: "work", kicker: "Featured · 2026", title: "STE 2026", sub: "179 exhibitors onboarded", image: "/work/ste_thumbnail.jpg" },
    { type: "stat", kicker: "Since 2023", big: "16+", title: "Projects built", sub: "Across 8 industries", tone: "accent" },
    { type: "work", kicker: "E-commerce", title: "Manasvi Fashion", sub: "Next.js · Supabase", image: "/work/manasvi_thumbnail.jpg" },
    { type: "text", kicker: "Founder since 2023", title: "Thoughtful products. Built to perform.", sub: "Varunya Technologies · Surat", tone: "ink" },
    { type: "work", kicker: "Fintech · AI", title: "NiftyPulse", sub: "Live indices & LLM insights", image: "/work/nifty-pulse.jpg" },
    { type: "photo", kicker: "Available", title: "Open for work", sub: "Q1–Q2 client projects", image: "/me.jpg", tone: "paper" },
    { type: "work", kicker: "Agency", title: "Varunya", sub: "AI & digital studio", image: "/work/varunya_thumbnail.jpg" },
    { type: "stat", kicker: "In production", big: "10+", title: "Live websites", sub: "Vercel · Cloudflare", tone: "ink" },
    { type: "work", kicker: "B2B export", title: "Shiveshwar Textiles", sub: "Surat → Europe", image: "/work/shivehswar_textiles.jpg" },
    { type: "text", kicker: "AI / ML", title: "LLMs, pipelines & automation", sub: "Python · Ollama · Fine-tuning", tone: "accent" },
    { type: "work", kicker: "Fintech", title: "TRADEX", sub: "AI forex intelligence", image: "/work/tradex_thumbnail.jpg" },
  ],

  /* ---------------- TESTIMONIALS ---------------- */
  testimonialsMarquee: ["Hear it from them", "What my clients say about me"],
  testimonials: [
    { name: "Bharat Haryani", role: "Client", company: "STE 2026", rating: 5, link: "https://stesurat.com", photo: "",
      quote: "Prince designed and engineered a flawless digital experience for the Surat Textile Exhibition. The interactive exhibitor showcase, dynamic registration flows, and premium visual identity elevated our event presence. His attention to performance is unmatched." },
    { name: "Rahul Navapara", role: "Client", company: "Manasvi Fashion", rating: 5, link: "https://manasvifashionsurat.com/", photo: "",
      quote: "The e-commerce platform developed for Manasvi Fashion Surat has completely transformed our business operations. Prince created a highly responsive, mobile-first experience with a sleek admin dashboard and seamless product catalog. Recommended!" },
    { name: "Parth Mangukiya", role: "Client", company: "Shiveshwar Textiles", rating: 5, link: "https://www.shiveshwartextiles.com/", photo: "",
      quote: "We needed a corporate website that communicates trust and showcases our manufacturing scale globally. Prince built a modern, highly optimized product showcase for Shiveshwar Textiles. Outstanding design quality and speed of execution." },
  ],
  notesTitle: "In my own words",
  notes: [
    { quote: "I build digital environments where deep technology meets flawless visual execution.", source: "Logic & aesthetics" },
    { quote: "I work with founders, product teams and brands. I set one goal, cut noise, and move.", source: "How I work" },
  ],

  /* ---------------- CREDENTIALS (certifications) ---------------- */
  credentials: {
    title: "Certifications",
    intro: "Demonstrated capability in Machine Learning, Large Language Models, Data Science and Analytics, verified by top organisations and academic programs.",
    linkLabel: "Download CV",
    link: "/cv.pdf",
    items: [
      { title: "Large Language Model", issuer: "DeepLearning.AI / Coursera" },
      { title: "Python for Data Science, AI & Development", issuer: "IBM" },
      { title: "Machine Learning for Data Science Projects", issuer: "Coursera" },
      { title: "Data Analytics and Visualization Job Simulation", issuer: "Accenture North America / Forage" },
      { title: "Business Intelligence and Analytics (BUS250)", issuer: "P P Savani University / Coursera" },
    ],
  },

  /* ---------------- WORK ----------------
     video: scroll-through recording shown in the centre frame (node scripts/record.mjs <slug>).
     Leave "" to show the screenshot only. */
  projects: [
    { title: "STE 2026", headline: "Website, exhibitor portal and back-office tooling for a 179-exhibitor textile trade show.", tags: "Client website · Next.js · GSAP", year: 2026, url: "https://stesurat.com", image: "/work/ste_thumbnail.jpg", video: "/work/video/ste.mp4", colors: ["#1a1408", "#d9a441"] },
    { title: "TRADEX", headline: "An AI/ML forex intelligence and paper-trading platform.", tags: "Fintech · AI/ML · Next.js", year: 2026, url: "https://tradex-main.vercel.app", image: "/work/tradex_thumbnail.jpg", video: "", colors: ["#051311", "#10b981"] },
    { title: "Trivoxa Group", headline: "Corporate site for an import/export group, built around a morphing 3D object.", tags: "Client website · Three.js", year: 2026, url: "https://trivoxa-group.pages.dev", image: "/work/trivoxa_thumbnail.jpg", video: "", colors: ["#0b1020", "#7aa2ff"] },
    { title: "Civara Jewels", headline: "Luxury jewellery storefront with an in-house admin and a 150+ CAD AI photoshoot pipeline.", tags: "AI & automation · Next.js", year: 2026, url: "https://civara-jewels.vercel.app", image: "/work/civara_thumbnail.jpg", video: "/work/video/civara.mp4", colors: ["#1a1020", "#e2b4ff"] },
    { title: "NiftyPulse", headline: "Indian stock-market analytics with live indices, heatmaps and dual LLM insights.", tags: "Fintech · FastAPI · Supabase", year: 2026, url: "https://root-six-gamma.vercel.app", image: "/work/nifty-pulse.jpg", video: "/work/video/nifty-pulse.mp4", colors: ["#081018", "#22d3ee"] },
    { title: "Varunya", headline: "My AI and digital agency: website, Void Obsidian brand system and content engine.", tags: "Agency · React · GSAP", year: 2026, url: "https://varunyatechnologies.com/", image: "/work/varunya_thumbnail.jpg", video: "/work/video/varunya.mp4", colors: ["#0a0a0c", "#c5a880"] },
    { title: "Manasvi Fashion", headline: "An e-commerce store for Indian ethnic wear with boutique motion and admin.", tags: "E-commerce · Next.js · Supabase", year: 2026, url: "https://manasvifashionsurat.com/", image: "/work/manasvi_thumbnail.jpg", video: "/work/video/manasvi.mp4", colors: ["#2a0a14", "#f472b6"] },
    { title: "Shiveshwar", headline: "A B2B export site presenting a Surat fabric manufacturer to European buyers.", tags: "Client website · GSAP", year: 2026, url: "https://www.shiveshwartextiles.com/", image: "/work/shivehswar_textiles.jpg", video: "/work/video/shivehswar_textiles.mp4", colors: ["#0f1a12", "#86efac"] },
    { title: "Maa Sheetla", headline: "A dual-brand textile site on a custom image system and zero-cost form backend.", tags: "Client website · Vanilla JS", year: 2026, url: "https://maa-sheetla.pages.dev", image: "/work/sunrise_thumbnail.jpg", video: "", colors: ["#1f1405", "#fbbf24"] },
    { title: "Aurelia", headline: "A cinematic, 3D-driven concept for a luxury jewellery store.", tags: "Concept · Three.js · R3F", year: 2026, url: "https://aurelia-sandy-five.vercel.app", image: "/work/aurelia_thumbnail.jpg", video: "/work/video/aurelia.mp4", colors: ["#140f05", "#facc15"] },
    { title: "Arvex Pharma", headline: "A light-themed B2B prototype for a pharmaceutical exporter.", tags: "Concept · Next.js 15", year: 2026, url: "https://arvex-pharma.pages.dev", image: "/work/arvex_thumbnail.jpg", video: "", colors: ["#06141f", "#60a5fa"] },
    { title: "CafeOS", headline: "Multi-tenant QR ordering for cafés, with panels for platform, owners and staff.", tags: "Product · In development", year: 2026, url: "#work", image: "/work/cafeos_thumbnail.jpg", video: "", colors: ["#1a0f08", "#fb923c"] },
    { title: "School Store", headline: "A school-uniform store with a native Android app and size recommendations.", tags: "Product · In development", year: 2026, url: "#work", image: "/work/schoolstore_thumbnail.jpg", video: "", colors: ["#0b1324", "#818cf8"] },
    { title: "Sift", headline: "Files by Google, rebuilt for the modern Windows desktop.", tags: "Desktop app · In development", year: 2026, url: "#work", image: "/work/sift_thumbnail.jpg", video: "", colors: ["#0d1117", "#a3e635"] },
    { title: "Nuvent", headline: "Event management software built under Varunya Technologies.", tags: "Product · In development", year: 2026, url: "#work", image: "/work/nuvent_thumbnail.jpg", video: "", colors: ["#140b1f", "#c084fc"] },
  ],

  /* ---------------- SERVICES (poster) ---------------- */
  pricing: {
    sectionName: "Services",
    eventLine: ["Main event", "Two disciplines", "One winner:"],
    left: { name: ["WEB &", "PRODUCT"], quote: "Websites that turn visitors into customers", price: "Web", budget: "Website" },
    right: { name: ["AI +", "AUTOMATION"], quote: "Pipelines that do the heavy lifting", price: "AI", budget: "AI / Automation" },
    rows: [
      { label: "What you bring", left: "A brief, a Figma file or just an idea", right: "A workflow bottleneck or a dataset" },
      { label: "What you get", left: "Design, prototype and a production build", right: "A working AI pipeline, deployed and documented" },
      { label: "Included", left: "Landing pages, business sites, design systems", right: "LLM integration, fine-tuning, workflow automation" },
      { label: "Stack", left: "React · Next.js · TypeScript · Tailwind · GSAP", right: "Python · FastAPI · Ollama · LM Studio" },
      { label: "Proof", left: "STE 2026 · Manasvi Fashion · Shiveshwar Textiles", right: "TRADEX · NiftyPulse · Civara AI photoshoot pipeline" },
    ],
    both: ["Responsive design", "Performance focus", "Conversion optimisation", "Vercel / Cloudflare deploy", "Ongoing support"],
    undercard: "Graphic · Visual · Social media design",
    quote: "I set one goal, cut noise, and move.",
  },

  /* ---------------- PROCESS ---------------- */
  process: [
    { name: "Brief", text: "A call to scope the goal. A Figma file, a logo or a two-line brief is enough fuel.", status: "Brief confirmed · Assembly underway" },
    { name: "Design", text: "Wireframes, then a high-fidelity Figma prototype with a clear design language.", status: "Design confirmed · Panels closing" },
    { name: "Build", text: "Next.js, TypeScript and AI pipelines — engineered for speed, SEO and scale.", status: "Build confirmed · Flight checks" },
    { name: "Launch", text: "Deployed on Vercel or Cloudflare, with a handover and ongoing support.", status: "All systems go · Liftoff" },
  ],
  processQuote: "Houston, we have a website.",

  /* ---------------- CAREER (recognition poster) ---------------- */
  recognition: {
    sectionName: "Career",
    headline: "FOUNDER",
    kicker: "My impact",
    summary: "16+ builds · 8 industries",
    badges: [
      { org: "Chief AI Officer · Sept 2026–now", text: "Colorbenz PrintSolution" },
      { org: "Founder & CTO · 2026–now", text: "Varunya Technologies, Surat" },
      { org: "AI/ML Engineer Intern · 2026", text: "ThinkNovus, Ahmedabad" },
      { org: "SDE Intern · 2025–26", text: "Bluestock Fintech, Pune" },
    ],
    stats: [
      { label: "Projects", value: "16+", caption: "Built" },
      { label: "Websites", value: "10+", caption: "Live" },
      { label: "Industries", value: "08", caption: "Served" },
      { label: "Credentials", value: "05", caption: "Certificates" },
    ],
    total: { label: "Production builds", value: 16, caption: "And counting" },
    quote: "Founded and run an AI and digital agency — textiles, jewellery, fashion, pharma and events.",
  },

  /* ---------------- CONTACT ---------------- */
  contactIntro: "Have a product concept, workflow bottleneck, or an AI project you'd like to bring to life? Let's align and start moving.",
  budgets: [
    { name: "Website", range: "Design + build" },
    { name: "Product", range: "App or platform" },
    { name: "AI / Automation", range: "Pipelines & LLMs" },
  ],

  socials: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/prince-patel-01601pj" },
    { label: "GitHub", url: "https://github.com/princepatel04477-web" },
    { label: "Upwork", url: "https://www.upwork.com/freelancers/~019d0867d5496cc692" },
    { label: "Instagram", url: "https://www.instagram.com/prince12.58/" },
  ],
  footerMarquee: ["PRINCE PATEL", "LET'S BUILD SOMETHING"],
};

/* Page sections, in order — drives the nav counter, menu and footer links */
export const sections = [
  { id: "home", name: "Home" },
  { id: "testimonials", name: "Testimonials" },
  { id: "credentials", name: "Credentials" },
  { id: "work", name: "Selected work" },
  { id: "services", name: "Services" },
  { id: "process", name: "Process" },
  { id: "career", name: "Career" },
  { id: "contact", name: "Contact" },
  { id: "footer", name: "Footer" },
] as const;

export const fullName = `${site.firstName} ${site.lastName}`;
export const initials = `${site.firstName[0]}${site.lastName[0]}`;
