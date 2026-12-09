/* ==========================================================================
   SITE CONTENT — edit everything here.
   Text, projects, testimonials, reviews, pricing, process, stats and links
   all render from this file. Colors and fonts live at the top of
   css/style.css (the :root block).

   ⚠ Projects, testimonials, reviews and stats below are SAMPLE placeholders
   so the layout has something to show. Replace them with your real work
   and real client quotes before you publish.

   Images: put files in /assets and reference them, e.g. "assets/me.jpg".
   Any image left empty ("") falls back to built-in placeholder artwork.
   ========================================================================== */

window.SITE = {
  firstName: "Prince",
  lastName: "Patel",
  logoText: "PRINCE",                    // short wordmark in the nav
  studio: "Portfolio",                   // small line next to the logo
  tagline: "Design and development",
  role: "Designer & developer",
  since: 2021,
  email: "hello@example.com",            // ← your email
  phone: "",                             // ← optional
  bookingUrl: "#contact",                // ← e.g. a Calendly link
  formEndpoint: "",                      // ← optional Formspree/Getform URL. Empty = opens the visitor's mail app.
  video: "",                             // ← optional YouTube link for the contact card

  // Photos (leave "" for placeholder art)
  images: {
    hero: "",         // right wall of the hero room
    pricing: "",      // centre of the pricing poster
    process: "",      // "GO" card in the process section
    recognition: "",  // big portrait in the recognition section
    contact: ""       // contact card
  },

  /* ---------------- HERO ROOM ---------------- */
  heroStack: ["Prince", "Patel", "Designer", "and", "developer", "since", "20", "21", "designing", "a", "n", "d", "building", "web", "experiences", "that", "perform"],
  room: {
    ceiling: "PRINCE PATEL",
    ceilingFar: "DESIGN + DEVELOPMENT",
    leftWall: ["DESIGN", "STUDIO"],
    rightBadges: [
      { kicker: "Freelance", title: "Top web designer" },
      { kicker: "Available", title: "Open for work" }
    ],
    rightPoster: ["YOU", "YES", "YOU"],
    floor: [ // far → near
      "Never gonna miss a pixel",
      "Never gonna let you down",
      "Never gonna miss deadlines",
      "Never gonna overcharge you"
    ]
  },
  // Cards on the spinning ring inside the hero
  ringCards: [
    { kicker: "Since 2021", title: "Thoughtful websites.", sub: "Built to work", tone: "ink" },
    { kicker: "Portfolio", title: "30+ projects", sub: "Shipped worldwide", tone: "accent" },
    { kicker: "Stack", title: "Figma → Code", sub: "HTML · CSS · JS · React", tone: "paper" },
    { kicker: "Clients", title: "Happy customers", sub: "5.0 average rating", tone: "accent" },
    { kicker: "Available", title: "Open for work", sub: "Freelance & contract", tone: "ink" },
    { kicker: "Focus", title: "Motion & detail", sub: "Interfaces people enjoy", tone: "paper" },
    { kicker: "Process", title: "Brief → Launch", sub: "Four checks, then liftoff", tone: "accent" },
    { kicker: "Say hi", title: "Let's build it", sub: "hello@example.com", tone: "ink" }
  ],

  /* ---------------- TESTIMONIALS (sample) ---------------- */
  testimonialsMarquee: ["Hear it from them", "What my clients say about me"],
  testimonials: [
    { name: "Aarav Shah", role: "Founder", company: "Northwind", rating: 5, link: "#", photo: "", video: "",
      quote: "Prince turned a rough idea into a site we're proud to send people to. Fast, thoughtful and easy to work with." },
    { name: "Meera Iyer", role: "Product Lead", company: "Lumen Health", rating: 5, link: "#", photo: "", video: "",
      quote: "Clear communication from day one. The new interface cut our support tickets noticeably." },
    { name: "Daniel Brooks", role: "Creative Director", company: "Atlas Coffee", rating: 5, link: "#", photo: "", video: "",
      quote: "He sweats the small details — spacing, motion, copy. The launch went smoother than any before it." },
    { name: "Sara Kapoor", role: "Marketing Manager", company: "Orbit Finance", rating: 5, link: "#", photo: "", video: "",
      quote: "Our landing pages finally match our brand, and they convert better too." },
    { name: "Leo Martins", role: "CEO", company: "Kite Travel", rating: 5, link: "#", photo: "", video: "",
      quote: "Reliable, quick and genuinely creative. We'll be working together again." },
    { name: "Nina Varga", role: "Co-founder", company: "Mango Market", rating: 5, link: "#", photo: "", video: "",
      quote: "From Figma to live site in record time, without cutting corners." }
  ],
  notes: [
    { quote: "Working with Prince was brilliant — his communication, knowledge and work were at the highest level. I'd recommend him to anyone.", source: "Client review" },
    { quote: "He guided us every step of the way, was easy to talk to, and always there when we needed something urgent. Thank you!", source: "Client review" }
  ],

  /* ---------------- REVIEWS (sample) ---------------- */
  reviews: {
    title: "Client reviews",
    linkLabel: "View all reviews",
    link: "#",
    score: "5.0",
    count: 24,
    items: [
      { quote: "What stood out most was his responsiveness and flexibility throughout the process.", author: "Founder, Sample Studio" },
      { quote: "Prince was excellent throughout the project.", author: "Marketing Manager, Sample Co." },
      { quote: "A rare mix of strategic thinking and refined visual taste.", author: "Director, Sample Agency" },
      { quote: "Every step was explained and we always felt well taken care of.", author: "Executive, Sample Media" }
    ]
  },

  /* ---------------- WORK (sample) ---------------- */
  // Add `image: "assets/work-1.jpg"` to show a real screenshot instead of the mock.
  projects: [
    { title: "Northwind", headline: "Spaces built for slow mornings.", tags: "Brand · Website", year: 2026, url: "#", colors: ["#1d3b2a", "#d9c7a3"], image: "" },
    { title: "Lumen Health", headline: "Care that fits in your pocket.", tags: "Product UI · App", year: 2025, url: "#", colors: ["#0f2747", "#7cc4ff"], image: "" },
    { title: "Atlas Coffee", headline: "Single origin, zero compromise.", tags: "E-commerce", year: 2025, url: "#", colors: ["#3a1f14", "#f0a35e"], image: "" },
    { title: "Orbit Finance", headline: "Money, minus the jargon.", tags: "Fintech · Landing", year: 2024, url: "#", colors: ["#1b1340", "#b59cff"], image: "" },
    { title: "Kite Travel", headline: "Go further, plan less.", tags: "Website · CMS", year: 2024, url: "#", colors: ["#0d3b3f", "#ffd166"], image: "" },
    { title: "Mango Market", headline: "Fresh produce, faster.", tags: "Brand · Web app", year: 2023, url: "#", colors: ["#402a06", "#ffb703"], image: "" },
    { title: "Pixel Forge", headline: "Tools for makers who ship.", tags: "SaaS · Website", year: 2023, url: "#", colors: ["#26122e", "#ff7ab6"], image: "" },
    { title: "Harbor Law", headline: "Clear advice, plain English.", tags: "Website", year: 2022, url: "#", colors: ["#13202b", "#9fc2d6"], image: "" }
  ],

  /* ---------------- PRICING ---------------- */
  pricing: {
    left:  { name: ["FIGMA TO", "CODE"], quote: "If you have a Figma design", price: "$500–3,000", budget: "Normal" },
    right: { name: ["DESIGN", "+ DEV"], quote: "Tailored website solutions", price: "$1,000–5,000", budget: "Big" },
    rows: [
      { label: "What you provide", left: "Your Figma file", right: "A logo or a two-line project brief" },
      { label: "What you get", left: "Your Figma design, built pixel-perfect", right: "Custom UI/UX design, a Figma prototype and the build" },
      { label: "Design scope", left: "The build follows your supplied design", right: "Unlimited design revisions" },
      { label: "Also included", left: "Style guide and any required custom code", right: "Premium images" },
      { label: "Experience", left: "Thousands of hours building websites", right: "Designing and building websites since 2021" }
    ],
    both: ["CMS setup", "Technical SEO", "Handover session", "Video tutorials", "2 months of free support"],
    undercard: "Templates · Website rescue",
    quote: "Leave it with me."
  },

  /* ---------------- PROCESS ---------------- */
  process: [
    { name: "Brief", text: "Call & scope. A Figma file, a logo or a two-line brief is enough fuel.", status: "Brief confirmed · Assembly underway" },
    { name: "Design", text: "Figma prototype, unlimited revisions. Already have Figma? Auto-go.", status: "Design confirmed · Panels closing" },
    { name: "Build", text: "Clean responsive code, CMS, technical SEO and custom interactions.", status: "Build confirmed · Flight checks" },
    { name: "Launch", text: "Go live with a handover session, video tutorials and two months of free support.", status: "All systems go · Liftoff" }
  ],
  processQuote: "Houston, we have a website.",

  /* ---------------- RECOGNITION (sample) ---------------- */
  recognition: {
    headline: "TOP RATED",
    kicker: "Proof, not adjectives",
    summary: "5 platforms · rated 5.0",
    badges: [
      { org: "Freelance", text: "Top rated designer" },
      { org: "Community", text: "Featured portfolio" },
      { org: "Clients", text: "30+ projects shipped" },
      { org: "Learning", text: "20+ certificates" }
    ],
    stats: [
      { label: "Upwork", value: "5.0", caption: "12 reviews" },
      { label: "Clutch", value: "5.0", caption: "6 reviews" },
      { label: "Google", value: "5.0", caption: "4 reviews" },
      { label: "Fiverr", value: "5.0", caption: "2 reviews" }
    ],
    total: { label: "Total · rated 5.0", value: 24, caption: "Reviews" },
    quote: "Five platforms, one number. I didn't even have to ask twice."
  },

  /* ---------------- CONTACT ---------------- */
  budgets: [
    { name: "Small", range: "$500–$1,000" },
    { name: "Normal", range: "$1,000–$5,000" },
    { name: "Big", range: "$5,000–$10,000" }
  ],

  socials: [
    { label: "GitHub", url: "#" },
    { label: "LinkedIn", url: "#" },
    { label: "Dribbble", url: "#" },
    { label: "Instagram", url: "#" }
  ],
  footerMarquee: ["PRINCE PATEL", "LET'S WORK TOGETHER"]
};
