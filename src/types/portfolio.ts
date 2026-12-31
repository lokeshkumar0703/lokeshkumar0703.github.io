export interface NavItem {
  id: string;
  label: string;
  href: string;
  shortcut?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  skills: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  gpa: string;
}

export interface NowItem {
  label: string;
  detail: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  type: string;
  summary: string;
  responsibilities: string[];
  technologies: string[];
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  badge?: string;
  description: string;
  features: string[];
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  accentTint: string;
  motif: 'honey' | 'camera' | 'vision' | 'motion';
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  category: string;
  description: string;
}

export interface AchievementItem {
  id: string;
  year: string;
  title: string;
  organization: string;
  description: string;
  tag: string;
}

export interface SocialLink {
  label: string;
  href: string;
  kind: 'github' | 'linkedin' | 'email';
}
