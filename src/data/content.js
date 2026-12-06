// All site copy lives here, so text can be edited without touching components.
import aryaVedaShot from "../assets/projects/aryaveda.jpg";
import lawNationShot from "../assets/projects/lawnation.jpg";

export const contact = {
  name: "Aman Mirza",
  email: "aman9811269898@gmail.com",
  phone: "+91 80769 93834",
  phoneHref: "tel:+918076993834",
  address: "Gurugram, Haryana, India",
  hours: "Mon–Fri, 10:00–19:00 IST",
};

export const nav = [
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "About", href: "#about" },
];

// `count: true` animates the number up from zero when it scrolls into view.
export const facts = [
  { value: 150, suffix: "+", label: "Projects delivered", count: true },
  { value: 12, suffix: "", label: "Countries served", count: true },
  { value: 40, suffix: "+", label: "Long-term clients", count: true },
  { value: 2019, suffix: "", label: "Founded", count: false },
];

// Real clients only (shown in the "Trusted by" marquee).
export const clients = ["Arya Veda Academy", "Law Nation"];

export const services = [
  {
    title: "Web development",
    text: "Marketing sites, customer portals and web applications. Fast, accessible and easy for your team to update.",
    stack: ["React", "Next.js", "Node.js", "Shopify"],
  },
  {
    title: "Mobile apps",
    text: "iOS and Android apps from a single codebase, with native modules where performance matters.",
    stack: ["React Native", "Flutter", "Swift", "Kotlin"],
  },
  {
    title: "Product design",
    text: "User research, wireframes, interface design and design systems that developers can actually build from.",
    stack: ["Figma", "Prototyping", "Design systems"],
  },
  {
    title: "AI integration",
    text: "Assistants, document search and workflow automation built on top of your existing data and tools.",
    stack: ["OpenAI", "Claude", "RAG", "Python"],
  },
  {
    title: "Cloud & DevOps",
    text: "Infrastructure setup, CI/CD pipelines, monitoring and cost reviews on AWS, GCP and Vercel.",
    stack: ["AWS", "Docker", "Terraform", "GitHub Actions"],
  },
  {
    title: "SEO & analytics",
    text: "Technical SEO, Core Web Vitals and analytics setup so you know what is working and what is not.",
    stack: ["GA4", "Search Console", "Hotjar"],
  },
];

export const projects = [
  {
    name: "Arya Veda Academy",
    url: "https://www.aryavedaacademy.com",
    result: { value: 12, decimals: 0, suffix: "k", label: "Students trained by the academy" },
    sign: "Namaste!",
    tags: ["React", "Bilingual IT/EN", "Lead forms"],
    sector: "Education & wellness",
    scope: "Academy website, Italy",
    year: "2026",
    summary: "Website for an Ayurveda academy in Milan and Reggio Emilia. It covers courses, consultations and India trips, and includes a free Prakriti constitution test and GDPR-compliant enquiry forms, in Italian and English.",
    tone: "#F6EFD9",
    accent: "#2E6B3A",
    kind: "screenshot",
    image: aryaVedaShot,
  },
  {
    name: "Law Nation",
    url: "https://lawnation.co.in",
    result: { value: 40, decimals: 0, suffix: "+", label: "Legal research areas, searchable by title, author or keyword" },
    sign: "Objection overruled!",
    tags: ["Next.js", "Search", "Author portal"],
    sector: "Legal publishing",
    scope: "Online law journal platform",
    year: "2026",
    summary: "Open-access law journal based in New Delhi. Authors submit papers online, readers browse issues and search articles with advanced filters, and every piece carries its own citation (e.g. 2025 LN(6)A47).",
    tone: "#F7E4E4",
    accent: "#B91C1C",
    kind: "screenshot",
    image: lawNationShot,
  },
];

export const process = [
  {
    title: "Discovery",
    duration: "1–2 weeks",
    text: "We talk to your team and users, review what exists today and agree on goals we can measure.",
  },
  {
    title: "Planning",
    duration: "1 week",
    text: "Scope, technical architecture, timeline and a fixed quote. No surprises later.",
  },
  {
    title: "Design",
    duration: "2–4 weeks",
    text: "Wireframes first, then high-fidelity screens and a clickable prototype you can test.",
  },
  {
    title: "Development",
    duration: "4–12 weeks",
    text: "Two-week sprints with a demo at the end of each one. You get access to staging from day one.",
  },
  {
    title: "Launch & support",
    duration: "Ongoing",
    text: "Release, monitoring and a 30-day warranty period, followed by an optional support plan.",
  },
];

export const stack = [
  { group: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
  { group: "Mobile", items: ["React Native", "Flutter", "Swift", "Kotlin"] },
  { group: "Backend", items: ["Node.js", "Python", "PostgreSQL", "MongoDB"] },
  { group: "Cloud", items: ["AWS", "Google Cloud", "Vercel", "Docker"] },
  { group: "AI", items: ["OpenAI", "Anthropic", "LangChain", "Pinecone"] },
];

// Add real client reviews here, then put <Testimonials /> back in App.jsx.
// Format: { quote: "...", name: "Full Name", role: "Title, Company" }
export const testimonials = [];

export const interests = ["Website", "Mobile app", "Product design", "AI integration", "Other"];

export const budgets = ["Under ₹5L", "₹5L – ₹15L", "₹15L – ₹40L", "₹40L+"];

// Founder page (/founder/). Edit the text freely.
export const founder = {
  name: "Aman Mirza",
  role: "Founder, Otterova",
  location: "Gurugram, India",
  intro:
    "I started Otterova to build the kind of studio I would want to hire myself: small, honest about timelines, and obsessed with the details that make software feel effortless.",
  story: [
    "Aman Mirza is the founder of Otterova, a software design and development studio based in Gurugram, India. He works with founders and growing businesses to turn rough ideas into websites, mobile apps and AI tools that people actually enjoy using.",
    "Aman stays hands-on in every project, from the first discovery call to architecture, design reviews and launch day. Clients talk to him directly, not through layers of account managers, which keeps decisions fast and feedback honest.",
    "Recent work includes a bilingual Italian–English website for Arya Veda Academy, an Ayurveda school in Milan, and Law Nation, an open-access law journal from New Delhi with online paper submission and advanced article search.",
  ],
  principles: [
    {
      title: "Clarity over jargon",
      text: "Plain language, fixed quotes and a clear plan. You always know what is being built, why, and when it will be ready.",
    },
    {
      title: "Ship, then improve",
      text: "Working software early and often. Real feedback from real users beats months of guessing.",
    },
    {
      title: "Built to be handed over",
      text: "Clean code, sensible technology and proper documentation, so your product never depends on one person.",
    },
  ],
  focus: ["Web development", "Mobile apps", "Product design", "AI integration", "SEO"],
  quote: "Good software should feel simple to the person using it, even when it is complex underneath.",
  instagram: "https://www.instagram.com/otterova.com00/",
};

export const cofounder = {
  name: "Aryan Mirza",
  role: "Co-founder, Development",
  intro: "Aryan leads development at Otterova and writes the code that brings every design to life.",
  story: [
    "Aryan Mirza is the co-founder of Otterova. He leads development, turning designs and ideas into fast, reliable websites, mobile apps and AI-powered tools.",
    "From architecture and clean code to testing, performance and launch, Aryan makes sure every product is built properly, runs smoothly and is ready to grow with the business.",
  ],
  focus: ["Frontend", "Backend", "Mobile apps", "AI integration", "Performance"],
};
