export interface PersonalInfo {
  name: string;
  firstName: string;
  lastName: string;
  profession: string;
  heroTagline: string;
  rotatingRoles: string[];
  shortBio: string;
  aboutStory: {
    lead: string;
    paragraph1: string;
    paragraph2: string;
    highlightWords: string[];
  };
  location: string;
  locationDetails: {
    city: string;
    country: string;
    coordinates: { lat: number; lng: number };
    timezone: string;
  };
  email: string;
  phone: string;
  whatsapp: string;
  photo: string;
  resumeUrl: string;
  availableForHire: boolean;
  statusText: string;
  socialLinks: {
    name: string;
    url: string;
    icon: string;
    username: string;
  }[];
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  icon: string;
  features: string[];
  technologies: string[];
  popular?: boolean;
}

export interface SkillCategory {
  title: string;
  icon: string;
  skills: {
    name: string;
    level: number;
    experience: string;
    icon?: string;
  }[];
}

export type ProjectCategory =
  | 'Basic Automation'
  | 'AI Agents'
  | 'Messaging & Social'
  | 'SaaS & Web'
  | 'Workflow Automation';

export type ProjectComplexity = 'Starter' | 'Standard' | 'Advanced';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  complexity?: ProjectComplexity;
  shortDescription: string;
  fullDescription: string;
  image: string;
  featured: boolean;
  metrics: {
    label: string;
    value: string;
  }[];
  tools: string[];
  highlights: string[];
  workflowDetails: string;
  demoAvailable?: boolean;
  demoBadge?: string;
  demoButtonLabel?: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  type: string;
  description: string;
  achievements: string[];
  technologies: string[];
}

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  location: string;
  grade?: string;
  details: string;
}

export interface TestimonialItem {
  quote: string;
  clientName: string;
  clientRole: string;
  company: string;
  location: string;
  avatar: string;
  rating: number;
  projectWorkedOn: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  icon: string;
}
