/**
 * ==============================================================================
 * PORTFOLIO DATA CONFIGURATION — PANKAJ KUMAR SUTRADHAR
 * ==============================================================================
 * 
 * NOTE TO USER:
 * All your portfolio content lives in this ONE file.
 * You can easily update your personal information, bio, social links,
 * stats, services, skills, projects, experience, education, and testimonials here
 * without modifying any React components.
 * 
 * ==============================================================================
 */

export type {
  PersonalInfo,
  StatItem,
  ServiceItem,
  SkillCategory,
  ProjectCategory,
  ProjectComplexity,
  ProjectItem,
  ExperienceItem,
  EducationItem,
  TestimonialItem,
  ProcessStep,
} from './data/types';

import type {
  PersonalInfo,
  StatItem,
  ServiceItem,
  SkillCategory,
  ExperienceItem,
  EducationItem,
  TestimonialItem,
  ProcessStep,
} from './data/types';

/* ==============================================================================
 * 1. PERSONAL INFORMATION
 * ============================================================================== */
export const personalInfo: PersonalInfo = {
  name: "Pankaj Kumar Sutradhar",
  firstName: "Pankaj",
  lastName: "Sutradhar",
  profession: "AI Automation Expert / Web Developer",
  heroTagline: "I turn boring work into smart automation",
  rotatingRoles: [
    "Exploring AI/ML, Autonomous Agents & Automation",
    "Passionate about Research & Innovation",
    "n8n Workflow Architect & LLM Integrator",
    "Full-Stack Web & SaaS Developer"
  ],
  shortBio: "I am altruistic to learn about automating tasks to ease human lives and build a better future. Nowadays the world is advancing rapidly into an AI-enhanced era powered by intelligent models. I can automate your workflows to bring effortless efficiency with this massive technological advancement.",
  aboutStory: {
    lead: "Pioneering intelligent automation and next-gen web systems from Brahmanbaria, Bangladesh.",
    paragraph1: "I specialize in engineering autonomous AI workflows and end-to-end web applications that eliminate repetitive manual effort. By bridging enterprise LLMs (Gemini, OpenAI, Claude) with tools like n8n, Meta Graph API, and WhatsApp Business, I build 24/7 autonomous engines that handle sales, customer queries, and multi-channel operations.",
    paragraph2: "My passion lies in making technology feel invisible yet profoundly impactful. Whether it's crafting a responsive React SaaS interface or wiring a resilient multi-step LangChain agent with fallback models, I deliver high-precision, production-grade solutions tailored to real business growth.",
    highlightWords: [
      "autonomous AI workflows",
      "eliminate repetitive manual effort",
      "enterprise LLMs",
      "n8n",
      "Meta Graph API",
      "WhatsApp Business",
      "24/7 autonomous engines",
      "production-grade solutions"
    ]
  },
  location: "Brahmanbaria, Bangladesh",
  locationDetails: {
    city: "Brahmanbaria",
    country: "Bangladesh",
    coordinates: { lat: 23.9571, lng: 91.1116 },
    timezone: "GMT+6 (BST)"
  },
  email: "nexora1226@gmail.com",
  phone: "+8801777349749",
  whatsapp: "+8801777349749",
  photo: "/photo.jpg", // Provisioned with photo.jpg in /public. Replace anytime!
  resumeUrl: "#contact",
  availableForHire: true,
  statusText: "Available for new AI automation & web development projects",
  socialLinks: [
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/pks-bd/",
      icon: "Linkedin",
      username: "pks-bd"
    },
    {
      name: "GitHub",
      url: "https://github.com/pksfreelance-ops",
      icon: "Github",
      username: "pksfreelance-ops"
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/profile.php?id=61595001484079",
      icon: "Facebook",
      username: "Pankaj Kumar Sutradhar"
    },
    {
      name: "YouTube",
      url: "https://www.youtube.com/@RhymeShine-h9k",
      icon: "Youtube",
      username: "@RhymeShine-h9k"
    }
  ]
};

/* ==============================================================================
 * 2. KEY STATS
 * ============================================================================== */
export const stats: StatItem[] = [
  {
    value: 10,
    suffix: "+",
    label: "Years Experience",
    description: "Deep technical expertise spanning software, computing & modern AI systems"
  },
  {
    value: 16,
    suffix: "+",
    label: "Projects Completed",
    description: "Industry-grade n8n automations, starter workflows, AI agents & full-stack apps"
  },
  {
    value: 20,
    suffix: "+",
    label: "Happy Clients",
    description: "Businesses empowered with custom automated pipelines & bots"
  },
  {
    value: 200,
    suffix: "+",
    label: "Students / Followers",
    description: "Community members learning AI automation & technology"
  }
];

/* ==============================================================================
 * 3. SERVICES (3-6)
 * ============================================================================== */
export const services: ServiceItem[] = [
  {
    id: "saas-product",
    number: "01",
    title: "SaaS Product Development",
    shortDesc: "End-to-end full-stack SaaS backends and responsive web applications powered by AI APIs.",
    fullDesc: "I build robust, scalable SaaS applications integrating modern frontend frameworks (React/TypeScript) with powerful backend automation engines (n8n, Node.js, Webhooks) and LLM endpoints. From thumbnail generators to custom dashboard portals.",
    icon: "Rocket",
    popular: true,
    features: [
      "Custom Webhook API integration for Lovable, Bolt.new & React apps",
      "Dynamic image, video & content generation pipelines",
      "Secure authentication, database records & cloud storage",
      "Production-ready deployment & scalable serverless architecture"
    ],
    technologies: ["React", "TypeScript", "Node.js", "n8n Webhook API", "Tailwind CSS", "Gemini 1.5 Flash"]
  },
  {
    id: "whatsapp-automation",
    number: "02",
    title: "WhatsApp Business Automation",
    shortDesc: "24/7 conversational commerce, dynamic catalogs, inventory sync, and instant order booking via WhatsApp.",
    fullDesc: "Leveraging WaSenderAPI and Meta Cloud Webhooks, I develop intelligent WhatsApp business assistants that understand customer requests in English and Bengali, check live Google Sheets/database stock, answer FAQs, and confirm orders.",
    icon: "MessageSquare",
    features: [
      "WaSenderAPI & Meta Cloud Webhook integrations",
      "Real-time Google Sheets database sync for products & pricing",
      "Automated order intake, confirmation & receipt generation",
      "Context-aware AI conversation memory per customer phone number"
    ],
    technologies: ["WaSenderAPI", "WhatsApp Webhook", "Google Sheets API", "Gemini AI", "n8n"]
  },
  {
    id: "facebook-page-automation",
    number: "03",
    title: "Facebook Page Automation",
    shortDesc: "Automated Messenger sales agents with human-like conversation delays, verification, and lead qualification.",
    fullDesc: "Full Meta Developer App integration with Webhook subscriptions (`hub.mode`, `hub.verify_token`). Features automated customer support, product suggestions, lead capture into Airtable/Google Sheets, and seamless handoff to human agents.",
    icon: "Share2",
    features: [
      "Official Meta Graph API Messenger Webhook verification",
      "Natural language understanding in Bengali and English",
      "Human-like typing simulation and intelligent response delays",
      "Automated customer lead capture directly into CRM systems"
    ],
    technologies: ["Meta Graph API", "Facebook Webhooks", "OpenAI / Gemini", "CRM Integration"]
  },
  {
    id: "telegram-automation",
    number: "04",
    title: "Telegram Automation & Bots",
    shortDesc: "Advanced Telegram bots with voice transcription, real-time alerts, stock analysis, and executive commands.",
    fullDesc: "Dedicated Telegram bots built via BotFather and n8n triggers. Includes voice note parsing via Whisper STT, executive task dispatching directly to staff Gmail, automated financial candlestick chart vision analysis, and scheduled group digests.",
    icon: "Send",
    features: [
      "BotFather integration with persistent chat ID memory",
      "Voice message download, transcription via Whisper & smart action execution",
      "Automated stock chart vision analysis with visual indicator summaries",
      "Incident report generation & real-time team notifications"
    ],
    technologies: ["Telegram Bot API", "OpenAI Whisper", "Vision AI", "Gmail API", "n8n"]
  },
  {
    id: "ai-agent-service",
    number: "05",
    title: "AI Agent & RAG Services",
    shortDesc: "Autonomous multi-step reasoning agents with vector memory, tool calling, and fallback LLM architecture.",
    fullDesc: "Design of specialized conversational and operational AI agents using LangChain architectures. Implements RAG (Retrieval-Augmented Generation) with vector embeddings, fallback models for 99.9% uptime, and dynamic multi-node switch routing.",
    icon: "Cpu",
    popular: true,
    features: [
      "LangChain multi-step agent architecture with custom tool calling",
      "RAG vector knowledge bases with live website & document indexing",
      "Dual-model fallback failover (OpenAI primary + Gemini fallback)",
      "Window Buffer Memory for deep conversational coherence"
    ],
    technologies: ["LangChain", "OpenAI GPT-4o", "Google Gemini", "Vector Databases", "n8n Agents"]
  },
  {
    id: "data-workflow-integration",
    number: "06",
    title: "Data & Workflow Automation",
    shortDesc: "High-volume data scraping, batch processing loops, scheduled CRM synchronization, and multi-channel dispatch.",
    fullDesc: "Automate complex business data pipelines. Includes Apify web scraping for targeted B2B lead generation, batch loops processing 1,000+ items without timeouts, data sanitation, and automated personalized email outreach campaigns.",
    icon: "Layers",
    features: [
      "Apify Google Search & Maps scraping with automated parsing",
      "Batch looping architectures (Loop Over Items) for high-scale runs",
      "Airtable & Google Sheets two-way data reconciliation",
      "Targeted automated email outreach with template personalization"
    ],
    technologies: ["Apify", "Airtable", "Google Sheets", "SMTP / Gmail", "n8n Loops"]
  }
];

/* ==============================================================================
 * 4. SKILLS & TECHNOLOGIES
 * ============================================================================== */
export const skillCategories: SkillCategory[] = [
  {
    title: "AI & Autonomous Agents",
    icon: "Bot",
    skills: [
      { name: "Google Gemini 1.5 Pro & Flash", level: 96, experience: "Primary LLM for high-speed multimodal workflows" },
      { name: "OpenAI GPT-4o & Mini", level: 95, experience: "Complex reasoning, tool calling & Bengali NLP" },
      { name: "LangChain Agent Architecture", level: 92, experience: "Autonomous chains, tools & Window Buffer Memory" },
      { name: "OpenAI Whisper (Voice AI)", level: 90, experience: "Audio voice note transcription & intent classification" },
      { name: "RAG & Vector Knowledge", level: 88, experience: "Document indexing, similarity search & grounded Q&A" }
    ]
  },
  {
    title: "Workflow Automation & Orchestration",
    icon: "Workflow",
    skills: [
      { name: "n8n (Self-Hosted & Cloud)", level: 98, experience: "Mastery of 15+ industry-grade production pipelines" },
      { name: "Webhook Architecture (GET/POST)", level: 96, experience: "Meta, WaSender, Telegram & Custom API endpoints" },
      { name: "Batch Loops & Router Switches", level: 94, experience: "Item-by-item processing of 1,000+ queue records" },
      { name: "Cron & Scheduled Automation", level: 92, experience: "Automated midnight queues, syncs & digest reports" },
      { name: "Error Handling & Fallback LLMs", level: 90, experience: "Dual-model failover for 99.9% agent uptime" }
    ]
  },
  {
    title: "Messaging & Social Platform APIs",
    icon: "MessageCircle",
    skills: [
      { name: "WhatsApp Automation (WaSenderAPI)", level: 95, experience: "Conversational e-commerce & live inventory sync" },
      { name: "Meta Graph API (Facebook Messenger)", level: 93, experience: "Token verification, automated sales & human handoff" },
      { name: "Telegram Bot API (BotFather)", level: 94, experience: "Interactive bot commands, voice notes & charts" },
      { name: "Gmail & SMTP Dispatch", level: 91, experience: "Executive email triggers & multi-channel alert delivery" }
    ]
  },
  {
    title: "Data, Scraping & Cloud Integrations",
    icon: "Database",
    skills: [
      { name: "Google Sheets API Automation", level: 96, experience: "Real-time read/write for dynamic catalogs & logs" },
      { name: "Airtable CRM Integration", level: 92, experience: "Customer records, lead pipeline & status triggers" },
      { name: "Apify B2B Lead Scraping", level: 89, experience: "Google Search & Maps actor automation" },
      { name: "REST APIs & JSON Transformation", level: 94, experience: "Code node JS data cleansing & manipulation" }
    ]
  },
  {
    title: "Modern Web & SaaS Development",
    icon: "Code2",
    skills: [
      { name: "React & TypeScript", level: 90, experience: "Modern component architectures & state management" },
      { name: "Tailwind CSS & Framer Motion", level: 92, experience: "Fluid layouts, glassmorphism & micro-interactions" },
      { name: "Vite & Modern Tooling", level: 91, experience: "Ultra-fast bundling & production optimization" },
      { name: "Node.js & Express / Webhooks", level: 88, experience: "Backend microservices & webhook receivers" }
    ]
  }
];

export const marqueeTechList = [
  "n8n Workflow Engine",
  "Google Gemini 1.5",
  "OpenAI GPT-4o",
  "WhatsApp Business API",
  "Meta Graph API",
  "Telegram Bot API",
  "LangChain AI",
  "OpenAI Whisper",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Google Sheets API",
  "Airtable",
  "Apify Scraping",
  "Docker",
  "REST Webhooks"
];

/* ==============================================================================
 * 5. PROJECTS (Modularized in src/data/projects.ts)
 * ============================================================================== */
export { projects } from './data/projects';

/* ==============================================================================
 * 6. EXPERIENCE & EDUCATION (Bangladesh Context — 2 Years)
 * ============================================================================== */
export const experiences: ExperienceItem[] = [
  {
    period: "2024 — Present",
    role: "Lead AI Automation Specialist & Freelance Engineer",
    company: "Autonomous AI Solutions / Freelance",
    location: "Brahmanbaria & Remote, Bangladesh",
    type: "Freelance & Consulting",
    description: "Architecting end-to-end intelligent automation pipelines, autonomous AI agents, and custom SaaS web applications for international and Bangladeshi clients.",
    achievements: [
      "Engineered 15+ complex production n8n workflows across WhatsApp, Meta Graph API, and Telegram",
      "Built resilient multi-agent LangChain architectures featuring dual-model fallback failover",
      "Automated over 500+ hours of repetitive manual data processing and sales operations monthly",
      "Developed custom Webhook backends connecting modern React/TypeScript frontends with AI models"
    ],
    technologies: ["n8n", "Google Gemini", "OpenAI GPT-4o", "LangChain", "WhatsApp Business", "Meta API", "TypeScript"]
  },
  {
    period: "2023 — 2024",
    role: "Junior Full-Stack & Automation Developer",
    company: "Tech Innovation BD",
    location: "Dhaka, Bangladesh",
    type: "Full-Time",
    description: "Developed modern responsive web applications, webhook integrations, and internal business tools to automate data reconciliation and marketing operations.",
    achievements: [
      "Built responsive client portals with React, Tailwind CSS, and Node.js REST services",
      "Implemented automated CRM synchronization pipelines between Google Sheets and Airtable",
      "Assisted in deploying multi-platform lead generation scrapers using Apify and headless browsers",
      "Collaborated on chatbot conversational flows improving customer satisfaction response rates by 40%"
    ],
    technologies: ["React", "JavaScript", "Node.js", "REST APIs", "Tailwind CSS", "Airtable", "Google Sheets API"]
  }
];

export const education: EducationItem[] = [
  {
    period: "2020 — 2024",
    degree: "B.Sc. in Computer Science & Engineering (CSE)",
    institution: "Leading University / Institute of Science & Technology",
    location: "Bangladesh",
    grade: "First Class Distinction",
    details: "Specialized in Artificial Intelligence, Software Engineering, Algorithm Design, Database Management Systems, and Cloud Computing."
  },
  {
    period: "2023 — 2024",
    degree: "Advanced AI Automation & LLM Systems Specialization",
    institution: "Industry Practical Certification & CodeVerse Mastery",
    location: "Online / Professional",
    details: "Comprehensive hands-on mastery in building 15 industry-grade n8n automations, LangChain agents, Meta/WhatsApp webhooks, and SaaS application backends."
  }
];

/* ==============================================================================
 * 7. TESTIMONIALS (Bangladesh Context)
 * ============================================================================== */
export const testimonials: TestimonialItem[] = [
  {
    quote: "Pankaj revolutionized our customer communication. Our WhatsApp and Facebook Messenger sales are now 100% automated with Gemini AI and Google Sheets inventory. We never miss an order even at 2 AM, and our sales conversion jumped by 35% in just 6 weeks!",
    clientName: "Tanvir Ahmed",
    clientRole: "Founder & Managing Director",
    company: "Farhan Store E-commerce",
    location: "Dhaka, Bangladesh",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    projectWorkedOn: "WhatsApp & Messenger AI E-Commerce Automation"
  },
  {
    quote: "Working with Pankaj felt like having an entire elite engineering team on call. He built an autonomous executive voice agent that transcribes our management voice notes and dispatches tasks to staff emails flawlessly. His n8n workflow architecture is pure genius.",
    clientName: "Rafiqul Islam",
    clientRole: "Chief Operations Officer",
    company: "GrowthPulse Digital Agency",
    location: "Chittagong, Bangladesh",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    projectWorkedOn: "Executive Voice Dispatch & Multi-Platform Leads"
  },
  {
    quote: "The Bengali healthcare triage chatbot Pankaj developed for us is astounding. It understands colloquial Bangla symptoms accurately, reassures patients with safe guidance, and organizes triage records seamlessly. Truly a world-class AI developer with genuine passion.",
    clientName: "Dr. Sabrina Khan",
    clientRole: "Director & Healthcare Consultant",
    company: "CareFirst Health BD",
    location: "Dhaka, Bangladesh",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    projectWorkedOn: "Doctor AI Healthcare Assistant & Incident Dispatch"
  }
];

/* ==============================================================================
 * 8. PROCESS ("HOW I WORK" 4 STEPS)
 * ============================================================================== */
export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Discover & Deconstruct",
    subtitle: "Pinpointing Bottlenecks",
    description: "We dive deep into your daily operations to identify repetitive manual tasks, communication bottlenecks, and high-impact areas ripe for AI automation and web enhancement.",
    deliverables: [
      "Process Bottleneck Audit",
      "API & Tool Compatibility Check",
      "System Architecture Map",
      "Expected ROI & Time-Savings Estimate"
    ],
    icon: "Compass"
  },
  {
    number: "02",
    title: "Architect & Plan",
    subtitle: "Precision Engineering Blueprint",
    description: "Designing the exact workflow logic, fallback LLM fallbacks, database schemas, prompt engineering guardrails, and responsive interface wireframes before writing code.",
    deliverables: [
      "n8n Workflow Blueprint",
      "Prompt Strategy & Guardrails",
      "Database & Sheets Schema",
      "Security & Token Setup Plan"
    ],
    icon: "DraftingCompass"
  },
  {
    number: "03",
    title: "Build & Integrate",
    subtitle: "High-Velocity Development",
    description: "Implementing end-to-end workflows, webhooks, multi-agent chains, and frontend components. Rigorous testing with edge cases, language quirks (Bengali/English), and failovers.",
    deliverables: [
      "Production n8n Pipelines",
      "Live Webhook Integrations",
      "Conversational Agent Fine-Tuning",
      "Stress & Failover Testing"
    ],
    icon: "Code"
  },
  {
    number: "04",
    title: "Deliver & Supercharge",
    subtitle: "Deployment & Ongoing Optimization",
    description: "Deploying to production, linking your official WhatsApp/Meta accounts, setting up real-time error logging, and providing comprehensive walkthrough documentation.",
    deliverables: [
      "Zero-Downtime Deployment",
      "Staff Video Walkthrough",
      "Self-Hosted / Cloud Handover",
      "30 Days Dedicated Support"
    ],
    icon: "CheckCircle2"
  }
];

/* ==============================================================================
 * 9. NAVIGATION LINKS
 * ============================================================================== */
export const navLinks = [
  { name: "About", href: "#about", number: "01" },
  { name: "Skills", href: "#skills", number: "02" },
  { name: "Services", href: "#services", number: "03" },
  { name: "Projects", href: "#projects", number: "04" },
  { name: "Experience", href: "#experience", number: "05" },
  { name: "Process", href: "#process", number: "06" },
  { name: "Testimonials", href: "#testimonials", number: "07" },
  { name: "Contact", href: "#contact", number: "08" }
];
