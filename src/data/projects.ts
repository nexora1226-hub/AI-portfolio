import type { ProjectItem } from './types';

export const projects: ProjectItem[] = [
  {
    id: "doctor-ai-chatbot",
    title: "Bengali Doctor AI & Medical Support Chatbot",
    subtitle: "Empathetic Healthcare Triage Agent in Bengali & English",
    category: "AI Agents",
    complexity: "Advanced",
    shortDescription: "An empathetic AI healthcare triage assistant powered by OpenAI GPT-5.4, Google Sheets treatment & weightage lookup tools, and 30-turn LangChain memory over a live POST webhook.",
    fullDescription: "Constructed on n8n and LangChain for live Bengali, Banglish, and English patient triage via a production POST webhook (/webhook/medical-ai-assistant). Powered by OpenAI GPT-5.4 with a 30-turn Window Buffer Memory keyed per session, the agent dynamically queries two live Google Sheets knowledge tools—Lookup Treatment Database and Lookup Weightage Rules—to evaluate symptoms, ask targeted clinical follow-ups, provide safe primary wellness guidance, and route urgent cases to specialists.",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    demoAvailable: true,
    demoBadge: "Live Demo • 5 Free SMS",
    metrics: [
      { label: "Language", value: "Bengali / Banglish / EN" },
      { label: "Memory Window", value: "30 Context Turns" },
      { label: "Model", value: "OpenAI GPT-5.4" },
      { label: "Knowledge Tools", value: "2 Live Google Sheets" }
    ],
    tools: [
      "OpenAI GPT-5.4",
      "n8n LangChain",
      "POST /webhook/medical-ai-assistant",
      "Window Buffer Memory (30)",
      "Lookup Treatment Database",
      "Lookup Weightage Rules"
    ],
    highlights: [
      "Understands authentic colloquial Bengali, Banglish, and English symptom queries",
      "Maintains 30 Context Turns via Window Buffer Memory per patient session",
      "Queries Lookup Treatment Database & Lookup Weightage Rules Google Sheets tools",
      "Served via live POST webhook (/webhook/medical-ai-assistant) with Supabase quota control"
    ],
    workflowDetails: "POST Webhook (/webhook/medical-ai-assistant) -> Extract chatInput & sessionId -> LangChain AI Agent (OpenAI GPT-5.4 + 30-Turn Window Buffer Memory) -> Google Sheets Tools (Lookup Treatment Database & Lookup Weightage Rules) -> Respond to Webhook JSON."
  },
  {
    id: "facebook-sales-agent",
    title: "Meta Facebook Messenger AI Sales Automation",
    subtitle: "Complete Page Messenger Webhook & Gemini 3 Flash Sales Agent",
    category: "Messaging & Social",
    complexity: "Advanced",
    shortDescription: "Official Meta Graph API & live Web Demo integration connecting a Google Gemini 3 Flash sales agent to 4 live Google Sheets (saari database, Order status, customer database, Delivery Status) with 20 free trial SMS.",
    fullDescription: "A production-ready Meta Developer & Web Sandbox integration handling GET verification, POST Messenger payloads, and a live web demo webhook (/webhook/sales-agent-web-demo). Powered by Google Gemini 3 Flash, the sales agent queries a fixed 4-tab business Google Spreadsheet (saari database, Order status, customer database, Delivery Status) for real-time product pricing, order tracking, customer lookup, and payment/delivery confirmation, while simulating a natural 10-second human typing delay on Messenger.",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    demoAvailable: true,
    demoBadge: "Live Demo • 20 Free SMS",
    metrics: [
      { label: "Platform", value: "Meta + Web Demo" },
      { label: "Live Sheets", value: "4 Business Tabs" },
      { label: "Human Delay", value: "10s Realistic Wait" },
      { label: "Model", value: "Gemini 3 Flash" }
    ],
    tools: [
      "Google Gemini 3 Flash",
      "POST /webhook/sales-agent-web-demo",
      "saari database",
      "Order status",
      "customer database",
      "Delivery Status",
      "Meta Graph API",
      "n8n Wait Node"
    ],
    highlights: [
      "Live 20-SMS interactive web sandbox with in-app 4-tab Business Spreadsheet Viewer",
      "Real-time lookups across saari database, Order status, customer database, and Delivery Status Google Sheets",
      "Official Meta webhook verification handshake, token security, and 10s human typing delay",
      "Instant high-intent lead qualification & order/delivery status support in Bengali, Banglish, and English"
    ],
    workflowDetails: "Facebook Webhook / Web Demo (/webhook/sales-agent-web-demo) -> Unified Customer Context -> Gemini 3 Flash Sales Agent (saari database, Order status, customer database, Delivery Status) -> Route Web Demo vs Meta (10s Delay -> Meta Graph API)."
  },
  {
    id: "whatsapp-business-engine",
    title: "WhatsApp Business AI Automation (WaSenderAPI)",
    subtitle: "Conversational E-Commerce & 4-Tab Google Sheets Live Store",
    category: "Messaging & Social",
    complexity: "Advanced",
    shortDescription: "Full WhatsApp automated sales assistant connected to WaSenderAPI (POST /webhook/whatsapp-wasender-sales) & Gemini 3 Flash, with remoteJid 30-turn memory and 4 live Google Sheets (saari database, Order status, customer database, Delivery Status).",
    fullDescription: "Connects WhatsApp via WaSenderAPI Webhooks (POST /webhook/whatsapp-wasender-sales) to a Google Gemini 3 Flash sales agent with 30-turn Window Buffer Memory keyed by remoteJid. Links directly to the live 4-tab Business Google Spreadsheet (saari database, Order status, customer database, Delivery Status) for real-time saree catalog lookup, order booking, customer profiling, and payment/delivery confirmation, plus a 20-SMS live web sandbox.",
    image: "https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    demoAvailable: true,
    demoBadge: "Live Demo • 20 Free SMS",
    metrics: [
      { label: "Sheets Linked", value: "4 Business Tabs" },
      { label: "Memory Window", value: "30-Turn remoteJid" },
      { label: "Channel", value: "WaSenderAPI + Web" },
      { label: "Model", value: "Gemini 3 Flash" }
    ],
    tools: [
      "WaSenderAPI",
      "POST /webhook/whatsapp-wasender-sales",
      "Google Gemini 3 Flash",
      "Window Buffer Memory (30)",
      "saari database",
      "Order status",
      "customer database",
      "Delivery Status"
    ],
    highlights: [
      "Live 20-SMS interactive web sandbox with 4-tab Business Spreadsheet Viewer",
      "Instant saree catalog, order status, customer & delivery lookups across 4 Google Sheets",
      "30-turn persistent conversation memory per WhatsApp customer (remoteJid)",
      "Automated order intake & Bengali/Banglish/English customer support 24/7"
    ],
    workflowDetails: "WaSenderAPI Webhook (POST /webhook/whatsapp-wasender-sales) -> Guard fromMe === false -> Extract remoteJid & Text -> Retrieve Product Information (saari database) -> Gemini 3 Flash Agent (30-Turn remoteJid Memory + Order status, customer database, Delivery Status) -> WaSenderAPI Send Reply."
  },
  {
    id: "application-confirmation-email",
    title: "Automated Application Confirmation Email Pipeline",
    subtitle: "Embedded Website Scope Form, Branded HTML Receipt & Resilient Gmail Dispatch",
    category: "Basic Automation",
    complexity: "Starter",
    shortDescription: "Zero-touch onboarding workflow triggered by an embedded website Scope Form (POST /webhook/ai-automation-scope-inquiry) that renders a responsive HTML confirmation email and dispatches via Gmail OAuth2 with 3x automatic retries.",
    fullDescription: "Built for agencies, academies, and client service portals to eliminate manual acknowledgment emails. When a prospect submits the embedded website Scope Form, /api/scope-inquiry forwards the payload to POST /webhook/ai-automation-scope-inquiry, maps all 7 intake fields into a responsive HTML email template, and delivers it immediately through Gmail OAuth2 configured with 3x automatic retry-on-fail resilience.",
    image: "https://images.unsplash.com/photo-1557200134-90327ee9fafa?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    demoAvailable: true,
    demoBadge: "Live Scope Form",
    metrics: [
      { label: "Trigger", value: "Website Scope Form" },
      { label: "Endpoint", value: "/ai-automation-scope-inquiry" },
      { label: "Delivery Auth", value: "Gmail OAuth2" },
      { label: "Retry Policy", value: "3x Auto-Retry" }
    ],
    tools: ["Website Scope Form", "POST /webhook/ai-automation-scope-inquiry", "HTML Email Template", "Gmail OAuth2", "Retry On Fail (3x)"],
    highlights: [
      "Embedded 7-field website Scope Form capturing name, email, company, industry, scope, timeline & phone",
      "Dynamic HTML email body injecting prospect scope details cleanly by expression",
      "Secure Gmail OAuth2 delivery with 3x retry-on-fail reliability",
      "Real-time telemetry logging for every submission & latency measurement"
    ],
    workflowDetails: "Website Scope Form -> POST /api/scope-inquiry -> POST /webhook/ai-automation-scope-inquiry -> Render Branded HTML Confirmation Template -> Gmail OAuth2 Send (Retry On Fail: 3x)."
  },
  {
    id: "cid-incident-reporting",
    title: "CID Incident Reporting & Dispatch Automation",
    subtitle: "Bengali Form Intake, OpenRouter AI Triage, Data Table & Multi-Channel Dispatch",
    category: "Workflow Automation",
    complexity: "Standard",
    shortDescription: "11-node n8n workflow (1ysSLooyOASl69rq) capturing 6 verified Bengali incident fields, validating input, classifying urgency & geolocation via OpenRouter AI with fallback, logging to cid_incidents Data Table, and dispatching Gmail & Telegram alerts.",
    fullDescription: "Built for rapid response operations (AI Portfolio - CID Incident Reporting & Dispatch, 1ysSLooyOASl69rq). Field officers submit 6 required fields (phone, fullName, email, incidentLocation, incidentTimestamp, incidentDescription) through the Bengali Form Trigger ('তদন্তকারী অভিযোগ দাখিল ফর্ম'). After field validation, Urgency & Geo Classifier (OpenRouter Chat Model + Structured Output Parser, backed by Fallback Triage Classification) assigns priority_flag, urgency_level, geo_category, and triage_summary, logs the record to the cid_incidents n8n Data Table, and dispatches alerts via Telegram Incident Alert and Gmail OAuth2 (Email Notification) with Record Dispatch Error handling.",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    demoAvailable: true,
    demoBadge: "Live Demo • CID Dispatch",
    metrics: [
      { label: "Fields Processed", value: "6 Verified Fields" },
      { label: "AI Triage", value: "OpenRouter + Fallback" },
      { label: "Datastore", value: "cid_incidents Table" },
      { label: "Dispatch", value: "Gmail + Telegram" }
    ],
    tools: [
      "n8n Form Trigger",
      "OpenRouter AI Classifier",
      "Structured JSON Parser",
      "n8n Data Table (cid_incidents)",
      "Gmail OAuth2",
      "Telegram Bot API"
    ],
    highlights: [
      "Bengali intake form ('তদন্তকারী অভিযোগ দাখিল ফর্ম') capturing phone, fullName, email, location, timestamp & description",
      "Urgency & Geo Classifier powered by OpenRouter Chat Model + Parse Triage Output with deterministic Fallback Triage Classification",
      "Persistent incident logging into n8n Data Table (cid_incidents) with priority_flag & geo_category",
      "Multi-channel alert dispatch via Gmail OAuth2 & Telegram Bot API with Record Dispatch Error isolation"
    ],
    workflowDetails: "তদন্তকারী অভিযোগ দাখিল ফর্ম (Form Trigger) -> Validate Incident Fields -> Urgency & Geo Classifier (OpenRouter + Structured Parser / Fallback) -> Incident DB Record (cid_incidents Data Table) -> Telegram Incident Alert + Email Notification (Gmail OAuth2)."
  },
  {
    id: "stock-market-vision-agent",
    title: "Stock Market Vision & Analysis Agent",
    subtitle: "Live DSE LankaBangla OHLCV Pipeline & Structured AI Analyst",
    category: "AI Agents",
    complexity: "Advanced",
    shortDescription: "Live n8n workflow (JrqKA0O8xdqNgBd3) scraping Dhaka Stock Exchange OHLCV archives from LankaBangla, parsing price tables, and generating structured BUY/HOLD/SELL/AVOID reports via OpenRouter AI.",
    fullDescription: "Triggered by an interactive in-app analyzer or POST /webhook/ai-portfolio-stock-market, the workflow validates the stock symbol and date range, fetches live OHLCV archives from LankaBangla (with 3x auto-retry), strips HTML and parses numeric candle rows, and runs an AI Stock Analyst (OpenRouter) with a structured JSON output parser returning trend, momentum, support/resistance, entry zone, stop loss, targets, and risk-reward.",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    demoAvailable: true,
    demoBadge: "Live Demo • Stock Analyzer",
    metrics: [
      { label: "Data Source", value: "LankaBangla Live" },
      { label: "Output", value: "OHLCV + AI JSON" },
      { label: "Endpoint", value: "POST Webhook" },
      { label: "AI Model", value: "OpenRouter Free" }
    ],
    tools: ["n8n Webhook", "LankaBangla HTTP", "HTML Table Parser", "OpenRouter AI Agent", "Structured JSON Parser"],
    highlights: [
      "Live DSE stock OHLCV scraping from LankaBangla PriceArchive with 3x retry resilience",
      "JavaScript HTML parser detecting symbol column offsets and cleaning candle series",
      "Structured AI Stock Analyst returning BUY/HOLD/SELL/AVOID, support, resistance & targets",
      "Interactive in-website price chart & technical report modal powered by JrqKA0O8xdqNgBd3"
    ],
    workflowDetails: "POST /webhook/ai-portfolio-stock-market -> Validate Stock Request -> Fetch LankaBangla Stock Data (3x Retry) -> Parse Stock Price Table -> AI Stock Analyst (OpenRouter + Structured JSON Parser) -> Respond 200 Stock Analysis."
  },
  {
    id: "saas-thumbnail-generator",
    title: "AI SaaS Backend: Dynamic Media & Thumbnail Generator",
    subtitle: "Full Cloud Backend for Lovable & Bolt.new Web Apps",
    category: "SaaS & Web",
    complexity: "Advanced",
    shortDescription: "A production SaaS backend receiving image URLs, design briefs, and templates, processing prompts with Gemini Vision, and returning branded assets.",
    fullDescription: "A turnkey backend architecture built for AI SaaS applications built on Lovable or Bolt.new. Accepts Webhook payloads containing image input, video/content title, and design category, applies prompt refinement via Gemini Vision, coordinates generation APIs, and returns instant CDN-ready download URLs.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    metrics: [
      { label: "Integration", value: "Lovable / Bolt.new API" },
      { label: "Output", value: "High-Res Web Assets" },
      { label: "Prompt Engine", value: "Gemini Vision Polisher" },
      { label: "Test Trigger", value: "n8n Form & Webhook" }
    ],
    tools: ["Webhook API", "Gemini Vision", "Image Generator API", "n8n Form Trigger", "Cloud Storage"],
    highlights: [
      "Seamless integration with modern frontend SaaS interfaces",
      "Intelligent prompt enrichment based on image content & title",
      "Built-in test harness with interactive n8n form triggers",
      "Ready for multi-tenant rate limits and subscription models"
    ],
    workflowDetails: "Frontend Webhook POST -> Validate API Key -> Extract Title & Design Type -> Gemini Vision Prompt Enhancement -> Generation Engine -> Return Download URL JSON."
  },
  {
    id: "executive-voice-command",
    title: "Executive Voice Command & Staff Dispatch Agent",
    subtitle: "Telegram Voice Note -> Whisper -> Staff Gmail Automation",
    category: "AI Agents",
    complexity: "Advanced",
    shortDescription: "Allows busy CEOs and managers to record voice notes on Telegram, transcribes speech via Whisper, extracts recipient action items, and emails staff.",
    fullDescription: "Enables hands-free executive leadership. When a manager sends a Telegram voice note (e.g., 'আজকে তানজিমুল ভাই আর তামিম ভাইয়ের অফিসে আসার দরকার নাই, বলে দাও'), the workflow downloads the audio, transcribes it using OpenAI Whisper, extracts employee names, intent, and message body with Gemini, and dispatches formal emails via Gmail.",
    image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    metrics: [
      { label: "Speech Engine", value: "OpenAI Whisper" },
      { label: "Accuracy", value: "98% Bengali Voice" },
      { label: "Action Dispatch", value: "Staff Gmail API" },
      { label: "Input Channel", value: "Telegram Voice" }
    ],
    tools: ["Telegram Voice API", "OpenAI Whisper", "Google Gemini", "Gmail API", "Audio Binary Downloader"],
    highlights: [
      "Understands mixed Bengali-English conversational voice dictations",
      "Entity extraction accurately maps team member names to emails",
      "Generates polite, professional corporate emails from informal speech",
      "Sends instant confirmation audio/text back to executive's Telegram"
    ],
    workflowDetails: "Telegram Voice Note -> Download File -> Whisper Audio STT -> Gemini Information Extractor (Names, Action, Content) -> Staff Directory Lookup -> Gmail Send -> Confirm."
  },
  {
    id: "multi-platform-leads",
    title: "Location-Based Lead Generation & Enrichment Engine",
    subtitle: "Apify Google Maps Scraper + Contact Enrichment + Google Sheets",
    category: "Workflow Automation",
    complexity: "Advanced",
    shortDescription: "Live B2B lead generation engine querying Apify Google Places actors by niche & location, enriching contacts, scoring lead quality, and syncing to Google Sheets.",
    fullDescription: "Accepts target niche (e.g., 'Dentists', 'Software Agency') and geographic location (e.g., 'Austin, TX', 'Dhaka') from an authenticated web demo or webhook trigger, runs Apify Google Maps scraping with optional website email enrichment, filters closed/low-rated places, scores lead quality (0-100), deduplicates by Place ID, and upserts clean prospect records into Google Sheets.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    demoAvailable: true,
    metrics: [
      { label: "Scraper", value: "Apify Google Maps" },
      { label: "Scoring", value: "0-100 Lead Quality" },
      { label: "Sync Target", value: "Google Sheets CRM" },
      { label: "Deduplication", value: "Place ID Upsert" }
    ],
    tools: ["Apify API", "Google Sheets", "n8n Webhook", "Lead Scoring", "CSV Export"],
    highlights: [
      "Customizable niche, location, max results, and minimum rating filters",
      "Automated Apify polling loop with Place ID deduplication and 0-100 scoring",
      "Direct live upsert into Google Sheets plus instant CSV export in browser",
      "Auth-gated serverless proxy protecting n8n and Apify credentials"
    ],
    workflowDetails: "POST Webhook -> Normalize & Validate -> Apify Google Places Run + Polling -> Filter & Score Leads -> Deduplicate by Place ID -> Upsert Google Sheets -> Respond JSON."
  },
  {
    id: "ecommerce-rag-fallback",
    title: "AI Portfolio - RAG Agent (Farhan Store)",
    subtitle: "Farhan Store Smart Shopping Assistant with Dual-Model Fallback & Fixed FAQ PDF",
    category: "AI Agents",
    complexity: "Advanced",
    shortDescription: "Live RAG shopping & FAQ assistant grounded in a fixed Farhan Store FAQ PDF and vector store, featuring OpenRouter primary + HuggingFace Qwen2.5 fallback.",
    fullDescription: "Powered by n8n workflow AI Portfolio - RAG Agent (xp0I0FEWoNJ5i5xb) and paired with a fixed Farhan Store FAQ PDF covering refund policy, delivery time, warranty, office hours, and payment methods. Uses HuggingFace sentence-transformers/all-MiniLM-L6-v2 embeddings with Simple Vector Store, OpenRouter primary LLM, and automatic failover to HuggingFace Qwen/Qwen2.5-7B-Instruct.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    demoAvailable: true,
    metrics: [
      { label: "Fallback", value: "OpenRouter -> HF Qwen2.5" },
      { label: "Embeddings", value: "MiniLM-L6-v2" },
      { label: "Knowledge Base", value: "Fixed FAQ PDF + Vector" },
      { label: "Domain", value: "Retail & E-Commerce" }
    ],
    tools: ["n8n RAG Agent", "OpenRouter Primary", "HuggingFace Fallback", "MiniLM-L6-v2 Embeddings", "Fixed FAQ PDF"],
    highlights: [
      "Includes downloadable fixed FAQ PDF (Refund, Delivery Time, Warranty, Office Hours)",
      "Automatic failover from OpenRouter to HuggingFace Qwen/Qwen2.5-7B-Instruct",
      "Shared RAG Conversation Memory & Simple Vector Store retrieval tool",
      "Safe store fallback reply ensures zero broken responses"
    ],
    workflowDetails: "RAG Chat Trigger -> Farhan Store Agent (OpenRouter Primary + Vector Store + Memory) -> On Error -> Farhan Store Agent (HuggingFace Qwen2.5 Fallback) -> Safe Store Reply."
  },
  {
    id: "youtube-to-linkedin-autoposter",
    title: "YouTube RSS to LinkedIn Scheduled Auto-Poster",
    subtitle: "Zero-Quota Atom RSS Polling, AI Copywriter & HD Thumbnail Publisher",
    category: "Basic Automation",
    complexity: "Starter",
    shortDescription: "Polls a YouTube channel's Atom RSS feed every 2 hours without consuming API quota, deduplicates via n8n static data, drafts hook-driven LinkedIn copy, and posts with the HD thumbnail.",
    fullDescription: "Engineered as both an 8-node n8n automation (youtube_to_linkedin_automation.json) and a standalone Python cron script (youtube_to_linkedin_poster.py). Every 2 hours, it fetches the official YouTube Atom RSS feed (consuming zero YouTube Data API quota), compares video IDs against persistent workflow static data to prevent duplicate posts, generates scroll-stopping LinkedIn hooks, 3 value bullets, CTA links, and hashtags via GPT-4o-mini or Gemini, downloads the maxresdefault thumbnail binary, and publishes an image post via LinkedIn OAuth2.",
    image: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    metrics: [
      { label: "Poll Interval", value: "Every 2 Hours" },
      { label: "YT API Quota", value: "0 Units (Atom RSS)" },
      { label: "Deduplication", value: "Static Data State" },
      { label: "Post Format", value: "AI Copy + HD Image" }
    ],
    tools: ["n8n Schedule Trigger", "YouTube Atom RSS", "n8n Code Static Data", "OpenAI / Gemini", "LinkedIn OAuth2", "Python Automation"],
    highlights: [
      "Polls YouTube Atom RSS feeds every 2 hours with zero YouTube API key required",
      "Stateful deduplication via $getWorkflowStaticData('global') stops double posting",
      "Generates punchy LinkedIn hooks, 3 bullet insights, CTA link, and hashtags",
      "Downloads maxresdefault.jpg thumbnail binary (with hqdefault fallback) for native image posts"
    ],
    workflowDetails: "Schedule Trigger (2h) -> Fetch YouTube Atom RSS -> Code Extract Video Info -> Code Static-Data Dedup -> AI LinkedIn Copywriter -> Download HD Thumbnail Binary -> LinkedIn Image Post -> Save lastPostedVideoId."
  },
  {
    id: "airtable-promo-email-filter",
    title: "Airtable CRM Filter & Targeted Promotional Email Engine",
    subtitle: "Automated Lead Segmentation, Conditional Filtering & 10% Promo Outreach",
    category: "Basic Automation",
    complexity: "Standard",
    shortDescription: "Pulls records from Airtable Search and Customer Datastore, normalizes lead fields, filters strictly for 'Website Build' inquiries via an If node, drafts 10% promo emails, and sends via Gmail.",
    fullDescription: "Grounded in Project 14 of the production n8n suite, this targeted outreach workflow queries client records from Airtable (Search Records) and Customer Datastore, trims payloads down to Name, Email, and Service using Edit Fields, filters solely for leads requesting 'Website Build' through an If branch, drafts a personalized 10% promotional offer in Bengali with GPT-4o-mini, and dispatches the outreach via Gmail.",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    metrics: [
      { label: "CRM Source", value: "Airtable Search" },
      { label: "Filter Rule", value: "Service = Website Build" },
      { label: "Campaign Offer", value: "10% Promo Draft" },
      { label: "Mail Channel", value: "Gmail Auto-Send" }
    ],
    tools: ["Airtable CRM", "Edit Fields (Set)", "n8n If Filter", "OpenAI GPT-4o-mini", "Gmail API"],
    highlights: [
      "Pulls and unifies client leads from Airtable Search Records & Datastore",
      "Normalizes records cleanly to Name, Email, and Service before evaluation",
      "Strict If-node segmentation targets only 'Website Build' prospects",
      "Drafts personalized 10% promotional discount emails and sends via Gmail"
    ],
    workflowDetails: "Manual Trigger -> Search Client Records (Airtable) -> Edit Fields (Name, Email, Service) -> If Service == 'Website Build' -> AI Agent 10% Promo Draft -> Gmail Send."
  },
  {
    id: "social-idea-cross-poster",
    title: "Multi-Platform Social Media Cross-Post Automation",
    subtitle: "One Idea Form -> Tailored Facebook, X & LinkedIn Captions & Auto-Publish",
    category: "Basic Automation",
    complexity: "Standard",
    shortDescription: "Turns a single content idea submitted via an n8n Form Trigger into structured, platform-tailored captions and hashtags for Facebook, X, and LinkedIn, then publishes across all three channels.",
    fullDescription: "Built from Project 7 of the 15-workflow automation suite. Creators enter one raw content idea into a hosted n8n Form Trigger ('Enter your idea'). A Gemini 1.5 Flash Information Extractor generates strictly structured platform copy—facebook_caption, x_post, and linkedin_post—tailored with native tone, emojis, and hashtags without stray markdown asterisks, then publishes simultaneously to Facebook, X (Twitter), and LinkedIn via Upload-Post API.",
    image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    metrics: [
      { label: "Channels", value: "FB, X & LinkedIn" },
      { label: "Parser", value: "Structured Extractor" },
      { label: "AI Engine", value: "Gemini 1.5 Flash" },
      { label: "Input Mode", value: "1-Field n8n Form" }
    ],
    tools: ["n8n Form Trigger", "Information Extractor", "Gemini 1.5 Flash", "Upload-Post REST API", "HTTP Request"],
    highlights: [
      "Single-field n8n Form Trigger eliminates manually rewriting posts per channel",
      "Structured schema outputs separate facebook_caption, x_post, and linkedin_post fields",
      "Formats engaging Bengali social copy with emojis and hashtags without asterisks",
      "Publishes across Facebook, X, and LinkedIn in parallel via Upload-Post API"
    ],
    workflowDetails: "Form Trigger ('Enter your idea') -> Gemini 1.5 Flash Information Extractor (facebook_caption, x_post, linkedin_post) -> Multi-Channel HTTP POST to Facebook, X & LinkedIn."
  },
  {
    id: "scheduled-batch-drive-sync",
    title: "Scheduled Batch Asset Generator & Google Drive Archive",
    subtitle: "1 AM Cron Queue, Batch-of-1 Rate-Safe Looping & Cloud Drive Sync",
    category: "Basic Automation",
    complexity: "Standard",
    shortDescription: "Reads queued prompts from Google Sheets on a 1:00 AM daily schedule or manual trigger, loops one-by-one (batchSize=1) to generate visual assets safely, and archives each PNG to Google Drive.",
    fullDescription: "Implemented from Project 13 of the automation collection to process up to 1,000+ queued prompts overnight without hitting upstream API rate limits. Triggered at 1:00 AM daily, manually, or via dashboard webhook, it reads prompts from Google Sheets ('1K Photo'), steps through items sequentially using Loop Over Items (Split in Batches with batchSize: 1), generates high-resolution images via OpenAI Image Generation, and uploads every named .png file straight into Google Drive.",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    metrics: [
      { label: "Schedule", value: "1:00 AM Daily Cron" },
      { label: "Loop Mode", value: "Split in Batches (1)" },
      { label: "Queue Capacity", value: "1,000+ Sheet Prompts" },
      { label: "Archive Target", value: "Google Drive Folder" }
    ],
    tools: ["Schedule Trigger (1 AM)", "Google Sheets Queue", "Split in Batches (1)", "OpenAI Image Gen", "Google Drive Upload"],
    highlights: [
      "Runs unattended at 1:00 AM daily or on-demand via Manual / Webhook trigger",
      "Batch-of-1 looping prevents memory pressure and API rate-limit failures",
      "Auto-names each generated PNG file from its source Google Sheet prompt",
      "Archives all rendered image assets into a structured Google Drive folder"
    ],
    workflowDetails: "Schedule Trigger (1:00 AM) / Manual Trigger -> Google Sheets Read Prompt Queue -> Loop Over Items (batchSize: 1) -> OpenAI Image Generation -> Google Drive Upload (.png) -> Loop Next Item."
  },
  {
    id: "contact-to-sheets-telegram-alert",
    title: "Website Contact Form to Google Sheets & Instant Telegram Alert",
    subtitle: "Deterministic Lead Intake, Validation, CRM Logging & Dual Notification",
    category: "Basic Automation",
    complexity: "Starter",
    shortDescription: "Receives website contact form POST webhooks, validates required fields deterministically, appends leads to Google Sheets CRM, and dispatches an instant Telegram alert plus Gmail auto-reply.",
    fullDescription: "A zero-AI, ultra-reliable deterministic lead router built for agency and portfolio contact forms. Incoming POST webhook payloads are validated for required name, email, and message fields, appended cleanly as structured rows in a Google Sheets CRM log, and fanned out simultaneously to alert the team via Telegram Bot API while sending an instant confirmation email through Gmail.",
    image: "https://images.unsplash.com/photo-1577563908411-5077b6dc7624?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    metrics: [
      { label: "Architecture", value: "100% Deterministic" },
      { label: "CRM Sync", value: "Google Sheets Append" },
      { label: "Alert Channel", value: "Instant Telegram Bot" },
      { label: "Response Time", value: "< 500ms" }
    ],
    tools: ["Webhook POST Trigger", "n8n If Validation", "Google Sheets API", "Telegram Bot API", "Gmail Auto-Reply"],
    highlights: [
      "Deterministic validation filters incomplete or malformed webhook submissions",
      "Appends timestamped prospect details cleanly into Google Sheets CRM",
      "Delivers instant formatted lead alerts directly to Telegram",
      "Sends an immediate branded Gmail auto-reply confirming inquiry receipt"
    ],
    workflowDetails: "Webhook Form POST -> Validate Name, Email & Message -> Google Sheets CRM Append -> Instant Telegram Lead Alert + Gmail Auto-Reply."
  },
  {
    id: "sheets-order-email-receipt",
    title: "Google Sheets Order Tracker to Automated Gmail Receipt",
    subtitle: "Deterministic Bookkeeping Trigger, HTML Invoice Generator & Audit Timestamp",
    category: "Basic Automation",
    complexity: "Starter",
    shortDescription: "Watches a Google Sheets order tracker for Status=Paid rows, formats an itemized HTML invoice receipt, emails the buyer via Gmail, and writes back the Receipt Sent timestamp.",
    fullDescription: "A deterministic back-office bookkeeping pipeline that eliminates manual receipt handling for online stores and service providers. Triggered whenever a Google Sheets order row updates to Status='Paid' with an empty Receipt Sent cell, it renders an itemized HTML invoice table, delivers the receipt immediately via Gmail, and stamps the Receipt Sent timestamp back onto the sheet for idempotent auditing.",
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    metrics: [
      { label: "Trigger Event", value: "Sheet Status = Paid" },
      { label: "Invoice Type", value: "Formatted HTML" },
      { label: "Idempotency", value: "Timestamp Write-Back" },
      { label: "Bookkeeping", value: "Zero Manual Billing" }
    ],
    tools: ["Google Sheets Trigger", "n8n If Filter", "HTML Invoice Template", "Gmail API", "Google Sheets Update"],
    highlights: [
      "Detects order status transitions to Status = Paid automatically in Google Sheets",
      "Renders clean itemized HTML invoice receipts with order totals and tax breakdown",
      "Dispatches customer receipts directly through Gmail without manual work",
      "Writes Receipt Sent timestamp back to the sheet to prevent duplicate sends"
    ],
    workflowDetails: "Google Sheets Trigger (Status=Paid) -> Guard Empty Receipt Sent -> Format HTML Invoice Receipt -> Gmail Send Receipt -> Update Sheet 'Receipt Sent' Timestamp."
  }
];
