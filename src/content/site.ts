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
  bookingUrl: "#brief", // opens the form with a call request started; swap for your Calendly link
  cvUrl: "/cv.pdf",
  formEndpoint: "/api/contact", // worker/index.ts emails the brief to the address in wrangler.jsonc
  availability: "Available for Q1–Q2 engineering & client projects",

  // Cut-out portraits. Regenerate from assets/portrait-cutout.png with `npm run art`.
  images: { print: "/art/me-print.webp", sticker: "/art/me-sticker.webp", stickerSmall: "/art/me-sticker-sm.webp" },

  /* ---------------- HERO ROOM ---------------- */
  heroStack: ["Prince", "Patel", "AI", "engineer", "and", "founder", "since", "20", "23", "designing", "a", "n", "d", "building", "products", "that", "perform"],
  room: {
    ceiling: "PRINCE PATEL",
    ceilingFar: ["AI + DESIGN", "DEVELOPMENT"],
    leftWall: ["AI", "STUDIO"],
    rightBadges: [
      { kicker: "Founder", lines: ["VARUNYA", "TECHNOLOGIES"] },
      { kicker: "Available", lines: ["Q1–Q2", "PROJECTS"] },
    ],
    rightPoster: ["YOU", "YES", "YOU"],
    floor: ["Never gonna ship a slow site", "Never gonna let you down", "Never gonna miss deadlines", "Never gonna leave you guessing"],
  },
  // Cards on the ribbon that winds around the hero words. Edit their design in scripts/cards.mjs, then `npm run cards`.
  ringCards: [1, 2, 3, 4, 5, 6, 7, 8].map(n => `/art/cards/${n}.webp`),

  /* ---------------- TESTIMONIALS ---------------- */
  testimonialsMarquee: ["Hear it from them", "What my clients say about me"],
  testimonials: [
    { name: "Bharat Haryani", role: "Client", company: "STE 2026", rating: 5, link: "https://stesurat.com", image: "/work/shots/bw/ste.webp",
      quote: "Prince designed and engineered a flawless digital experience for the Surat Textile Exhibition. The interactive exhibitor showcase, dynamic registration flows, and premium visual identity elevated our event presence. His attention to performance is unmatched." },
    { name: "Rahul Navapara", role: "Client", company: "Manasvi Fashion", rating: 5, link: "https://manasvifashionsurat.com/", image: "/work/shots/bw/manasvi.webp",
      quote: "The e-commerce platform developed for Manasvi Fashion Surat has completely transformed our business operations. Prince created a highly responsive, mobile-first experience with a sleek admin dashboard and seamless product catalog. Recommended!" },
    { name: "Parth Mangukiya", role: "Client", company: "Shiveshwar Textiles", rating: 5, link: "https://www.shiveshwartextiles.com/", image: "/work/shots/bw/shivehswar_textiles.webp",
      quote: "We needed a corporate website that communicates trust and showcases our manufacturing scale globally. Prince built a modern, highly optimized product showcase for Shiveshwar Textiles. Outstanding design quality and speed of execution." },
    // no quote or rating yet: add `rating` and `quote` once the client has sent a review
    { name: "Vikas Pandey", role: "Owner", company: "DharmaShree Group", link: "https://dharmashreegroup.com/", image: "/work/shots/bw/dharmashree.webp" },
    { name: "Jayesh Vaghela", role: "Owner", company: "School Store", link: "https://school-store-live.colorbenz.workers.dev/", image: "/work/shots/bw/schoolstore.webp" },
    { name: "Ayush Kanani", role: "Owner", company: "Conception", link: "https://conception.conception-surat.workers.dev/", image: "/work/shots/bw/conception.webp" },
    { name: "Aditya Kanodia", role: "Owner", company: "Maa Sheetla", link: "https://sunrisefabtex.com/", image: "/work/shots/bw/sunrise.webp" },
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
     video: scroll-through recording shown in the centre frame (node scripts/record.mjs <slug>),
     image: its still (npm run shots).
     Leave "" to show the screenshot only. */
  projects: [
    { title: "STE 2026", headline: "Website, exhibitor portal and back-office tooling for a 179-exhibitor textile trade show.", tags: "Client website · Next.js · GSAP", year: 2026, url: "https://stesurat.com", image: "/work/shots/ste.webp", video: "/work/video/ste.mp4", colors: ["#1a1408", "#d9a441"] },
    { title: "Trivoxa Group", headline: "Corporate site for an import/export group, built around a morphing 3D object.", tags: "Client website · Three.js", year: 2026, url: "https://trivoxagroup.com/", image: "/work/shots/trivoxa.webp", video: "/work/video/trivoxa.mp4", colors: ["#0b1020", "#7aa2ff"] },
    { title: "DharmaShree Group", owner: "Vikas Pandey", headline: "Freight and logistics website for a Surat transporter with 78 hubs across India.", features: ["Shipment tracking by LR number", "Interactive hub map", "Three-step quote desk", "Truck-attachment applications"], tags: "Client website · Next.js", year: 2026, url: "https://dharmashreegroup.com/", image: "/work/shots/dharmashree.webp", video: "/work/video/dharmashree.mp4", colors: ["#0f2f66", "#f5a623"] },
    { title: "Civara Jewels", headline: "Luxury jewellery storefront with an in-house admin and a 150+ CAD AI photoshoot pipeline.", tags: "AI & automation · Next.js", year: 2026, url: "https://civara-jewels.vercel.app", image: "/work/shots/civara.webp", video: "/work/video/civara.mp4", colors: ["#1a1020", "#e2b4ff"] },
    { title: "NiftyPulse", headline: "Indian stock-market analytics with live indices, heatmaps and dual LLM insights.", tags: "Fintech · FastAPI · Supabase", year: 2026, url: "https://root-six-gamma.vercel.app", image: "/work/shots/nifty-pulse.webp", video: "/work/video/nifty-pulse.mp4", colors: ["#081018", "#22d3ee"] },
    { title: "Varunya", headline: "My AI and digital agency: website, Void Obsidian brand system and content engine.", tags: "Agency · React · GSAP", year: 2026, url: "https://varunyatechnologies.com/", image: "/work/shots/varunya.webp", video: "/work/video/varunya.mp4", colors: ["#0a0a0c", "#c5a880"] },
    { title: "Manasvi Fashion", headline: "An e-commerce store for Indian ethnic wear with boutique motion and admin.", tags: "E-commerce · Next.js · Supabase", year: 2026, url: "https://manasvifashionsurat.com/", image: "/work/shots/manasvi.webp", video: "/work/video/manasvi.mp4", colors: ["#2a0a14", "#f472b6"] },
    { title: "Shiveshwar", headline: "A B2B export site presenting a Surat fabric manufacturer to European buyers.", tags: "Client website · GSAP", year: 2026, url: "https://www.shiveshwartextiles.com/", image: "/work/shots/shivehswar_textiles.webp", video: "/work/video/shivehswar_textiles.mp4", colors: ["#0f1a12", "#86efac"] },
    { title: "Maa Sheetla", owner: "Aditya Kanodia", headline: "A dual-brand textile site on a custom image system and zero-cost form backend.", tags: "Client website · Vanilla JS", year: 2026, url: "https://sunrisefabtex.com/", image: "/work/shots/sunrise.webp", video: "/work/video/sunrise.mp4", colors: ["#1f1405", "#fbbf24"] },
    { title: "Conception", owner: "Ayush Kanani", headline: "A fine-jewellery house in Surat, told through a scroll-driven 3D film of one ring.", features: ["3D ring film", "Diamond cuts you can drag", "One ring, four metals", "Viewing & commission requests"], tags: "Jewellery · Next.js · Three.js", year: 2026, url: "https://conception.conception-surat.workers.dev/", image: "/work/shots/conception.webp", video: "/work/video/conception.mp4", colors: ["#2b1118", "#d9b36a"] },
    { title: "CafeOS", headline: "Multi-tenant QR ordering for cafés, with panels for platform, owners and staff.", tags: "Product · In development", year: 2026, url: "#work", image: "/work/cafeos_thumbnail.jpg", video: "", colors: ["#1a0f08", "#fb923c"] },
    { title: "School Store", owner: "Jayesh Vaghela", headline: "An online school-uniform store that delivers each school’s list to the parent’s door.", features: ["Find your school by state & city", "English, Hindi & Gujarati", "7-day size exchange", "Home or school pickup"], tags: "E-commerce · Web & Android", year: 2026, url: "https://school-store-live.colorbenz.workers.dev/", image: "/work/shots/schoolstore.webp", video: "/work/video/schoolstore.mp4", colors: ["#124a33", "#f2a65a"] },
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
      { label: "Proof", left: "STE 2026 · Manasvi Fashion · Shiveshwar Textiles", right: "NiftyPulse · Civara AI photoshoot pipeline · Varunya content engine" },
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

/* Full-screen menu */
export const menu = [
  { id: "testimonials", name: "Testimonials", meta: `${site.testimonials.length} clients` },
  { id: "work", name: "Work", meta: `${site.projects.length} projects` },
  { id: "services", name: "Services", meta: "Web + AI" },
  { id: "career", name: "Career", meta: "Since 2023" },
  { id: "contact", name: "Contact", meta: "Let’s talk" },
] as const;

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
