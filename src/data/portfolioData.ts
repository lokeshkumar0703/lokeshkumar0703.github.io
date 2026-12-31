import type {
  AchievementItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  NavItem,
  NowItem,
  ProjectItem,
  SkillCategory,
  SocialLink,
} from '../types/portfolio';

export const PROFILE = {
  monogram: 'LK',
  brandName: 'LOKESH',
  firstName: 'LOKESH',
  lastName: 'KUMAR',
  fullName: 'Lokesh Kumar S',
  title: 'Full-Stack Developer',
  roleMeta: 'Full-Stack Developer',
  roleStack: 'React · React Native · Node.js · Express · MongoDB',
  locationShort: 'India',
  locationFull: 'Madurai, Tamil Nadu, India',
  tagline:
    'I’m a developer who delivers full-stack web and cross-platform mobile apps with clean interfaces and solid engineering underneath.',
  email: 'lokeshkumar93605@gmail.com',
  githubUrl: 'https://github.com/lokeshkumar0703',
  linkedinUrl: 'https://www.linkedin.com/in/lokesh-kumar-s0803',
  resumeUrl: `${import.meta.env.BASE_URL}resume.pdf`,
  resumeDownloadName: 'Lokesh_Kumar_S_Resume.pdf',
  aboutLead:
    'I’m a Software Developer with hands-on experience delivering full-stack web and cross-platform mobile applications using React, React Native, Node.js, Express, and MongoDB.',
  aboutSub:
    'An MCA graduate (2026) from Thiagarajar College of Engineering, Madurai, I specialize in REST API integration, Redux state management, and responsive UI engineering—alongside published research in applied deep learning and computer vision.',
  quote: '“Slowly but surely.”',
  contactTagline: 'Open to Full-Stack, React, and React Native engineering roles.',
  footerLead: 'Developer · Building dependable web & mobile products from Madurai, India.',
  giantWordmark: 'LOKESH',
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'top', label: 'HOME', href: '#top', shortcut: 'H' },
  { id: 'about', label: 'ABOUT', href: '#about', shortcut: 'A' },
  { id: 'experience', label: 'EXPERIENCE', href: '#experience', shortcut: 'E' },
  { id: 'projects', label: 'PROJECTS', href: '#projects', shortcut: 'P' },
  { id: 'certs', label: 'CERTIFICATIONS', href: '#certs', shortcut: 'C' },
  { id: 'achievements', label: 'ACHIEVEMENTS', href: '#achievements', shortcut: 'W' },
  { id: 'contact', label: 'CONTACT', href: '#contact', shortcut: 'M' },
];

export const MARQUEE_SKILLS: string[] = [
  'React.js',
  'TypeScript',
  'React Native',
  'Redux',
  'Node.js',
  'Express.js',
  'MongoDB',
  'PostgreSQL',
  'RESTful APIs',
  'Tailwind CSS',
  'JavaScript',
  'HTML5 & CSS3',
  'Python',
  'Java',
  'SQL',
  'Git & GitHub',
  'Figma',
];

export const FLOATING_CANVAS_TAGS: string[] = [
  'React.js',
  'TypeScript',
  'React Native',
  'Node.js',
  'Redux',
  'MongoDB',
  'PostgreSQL',
  'Express.js',
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    skills: [
      'React.js',
      'TypeScript',
      'JavaScript',
      'HTML5',
      'CSS3',
      'Tailwind CSS',
      'Redux',
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    skills: ['Node.js', 'Express.js', 'RESTful APIs'],
  },
  {
    id: 'mobile',
    title: 'Mobile Development',
    skills: ['React Native', 'Redux', 'Multi-Screen Navigation', 'Responsive Mobile UI'],
  },
  {
    id: 'database',
    title: 'Database',
    skills: ['MongoDB', 'PostgreSQL', 'SQL'],
  },
  {
    id: 'tools',
    title: 'Languages & Tools',
    skills: ['Java', 'Python', 'C', 'Git', 'GitHub', 'Postman', 'VS Code', 'Figma', 'Excel'],
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    degree: 'Master of Computer Applications (MCA)',
    institution: 'Thiagarajar College of Engineering, Madurai',
    period: 'Sep 2024 – May 2026',
    gpa: 'GPA: 7.93 / 10',
  },
  {
    degree: 'Bachelor of Science in Computer Science',
    institution: 'Thiagarajar College of Arts and Science, Madurai',
    period: 'Sep 2021 – May 2024',
    gpa: 'GPA: 8.36 / 10',
  },
];

export const RIGHT_NOW_ITEMS: NowItem[] = [
  {
    label: 'Focus',
    detail:
      'Full-stack web engineering with React, TypeScript, Node.js, and cross-platform mobile apps in React Native.',
  },
  {
    label: 'Research',
    detail:
      'Published researcher in applied deep learning and computer vision using YOLO and CNN architectures.',
  },
  {
    label: 'Goal',
    detail:
      'Contribute to a product-focused engineering team building scalable, user-centered software.',
  },
  {
    label: 'Interests',
    detail:
      'UI engineering, system architecture, speed cubing, cricket, and football.',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: 'Software Developer Intern',
    company: 'BSEtec',
    location: 'Madurai, Tamil Nadu',
    period: 'Dec 2025 – Apr 2026',
    type: 'Internship',
    summary:
      'Built production mobile application features using React Native and Redux, integrating REST APIs and delivering responsive multi-screen user flows.',
    responsibilities: [
      'Developed a cross-platform hybrid mobile application in React Native, using Redux for centralized global state management.',
      'Integrated third-party REST APIs and implemented multi-screen navigation flows to extend application functionality.',
      'Engineered responsive UI screens that render consistently across a range of device sizes.',
      'Improved application performance by refactoring code and streamlining state handling.',
    ],
    technologies: ['React Native', 'Redux', 'REST APIs', 'JavaScript', 'Navigation Flows', 'Responsive UI'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'thebeebasket',
    index: '01',
    title: 'TheBeeBasket',
    subtitle: 'Online Honey Store',
    category: 'FULL-STACK E-COMMERCE',
    description:
      'Full-stack honey e-commerce platform with product browsing, pack-size selection, delivery ordering, and modular backend endpoints for catalog and order management.',
    features: [
      'Product catalog browsing with pack-size selection & delivery ordering',
      'Responsive TypeScript & Tailwind CSS storefront and admin workflows',
      'Modular Express REST API backed by structured product and order models',
    ],
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Express', 'MongoDB', 'PostgreSQL'],
    githubUrl: 'https://github.com/lokeshkumar0703/thebeebasket',
    accentTint: 'rgba(255, 166, 61, 0.16)',
    motif: 'honey',
  },
  {
    id: 'lensman',
    index: '02',
    title: 'Lensman',
    subtitle: 'Online Photographer Booking System',
    category: 'FULL-STACK WEB PLATFORM',
    description:
      'Led development of a full-stack booking platform connecting clients with photographers through separate client and photographer modules, portfolios, and booking workflows.',
    features: [
      'Separate client and photographer modules with role-based access control',
      'Authentication and REST APIs for profiles, portfolios, and bookings',
      'Responsive React interfaces for discovering photographers and managing schedules',
    ],
    technologies: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs'],
    githubUrl: 'https://github.com/lokeshkumar0703/Lensman',
    accentTint: 'rgba(124, 152, 255, 0.15)',
    motif: 'camera',
  },
  {
    id: 'fish-freshness',
    index: '03',
    title: 'Fish Freshness Detection',
    subtitle: 'Deep Learning Vision Pipeline',
    category: 'ACADEMIC RESEARCH · COMPUTER VISION',
    badge: '92.86% Accuracy',
    description:
      'Two-stage deep learning pipeline combining YOLO26n fish eye detection with MobileNetV3-Large freshness classification for automated image-based freshness assessment.',
    features: [
      'Stage 1: Automated fish eye region detection using YOLO26n',
      'Stage 2: Freshness classification using MobileNetV3-Large',
      'Achieved 92.86% classification accuracy in automated visual analysis',
    ],
    technologies: ['Python', 'PyTorch', 'YOLO26n', 'MobileNetV3-Large', 'Computer Vision'],
    accentTint: 'rgba(79, 209, 197, 0.14)',
    motif: 'vision',
  },
  {
    id: 'nike-animation',
    index: '04',
    title: 'Nike Spinning Logo Animation',
    subtitle: 'Interactive Motion Prototype',
    category: 'UI / MOTION DESIGN',
    description:
      'Designed a Nike-inspired spinning logo animation in Figma with deliberate attention to motion curves, transition timing, and crisp visual presentation.',
    features: [
      'Custom vector prototyping and frame choreography in Figma',
      'Smooth rotational timing and polished transition easing',
      'Clean component structure focused on modern UI motion design',
    ],
    technologies: ['Figma', 'Animation', 'UI Design'],
    accentTint: 'rgba(255, 90, 46, 0.16)',
    motif: 'motion',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'infosys-frontend',
    title: 'Front End Web Developer',
    issuer: 'Infosys Springboard',
    category: 'CERTIFICATION',
    description:
      'Completed structured certification covering modern frontend web architecture, responsive layout systems, and interactive JavaScript development.',
  },
  {
    id: 'nptel-data-analytics',
    title: 'Data Analytics with Python',
    issuer: 'NPTEL · IIT Roorkee',
    category: 'CERTIFICATION',
    description:
      'Completed IIT Roorkee NPTEL coursework in Python-based statistical analysis, data preprocessing, and analytical modeling.',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'sizzlers-2k25',
    year: '2025',
    title: 'First Prize — Logo and Web Designing',
    organization: 'Sizzlers 2k25 · MCA Event at Fatima College',
    description:
      'Awarded First Prize in Logo and Web Designing at the inter-collegiate MCA technical symposium Sizzlers 2k25 hosted by Fatima College.',
    tag: 'First Prize',
  },
  {
    id: 'nit-trichy-2025',
    year: '2025',
    title: 'MCA All India Meet 2025',
    organization: 'National Institute of Technology (NIT) Trichy',
    description:
      'Represented Thiagarajar College of Engineering across technical and non-technical events at the national-level MCA All India Meet hosted by NIT Trichy.',
    tag: 'National Event',
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'LinkedIn',
    href: PROFILE.linkedinUrl,
    kind: 'linkedin',
  },
  {
    label: 'Email',
    href: `mailto:${PROFILE.email}`,
    kind: 'email',
  },
  {
    label: 'GitHub',
    href: PROFILE.githubUrl,
    kind: 'github',
  },
];
