export type ProjectId = 'faultforge' | 'msit-placement-portal';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectHighlight {
  title: string;
  detail: string;
}

export interface ArchitectureStage {
  id: string;
  label: string;
  sublabel: string;
  layer: 'ingress' | 'core' | 'data' | 'verify';
}

export interface ProjectItem {
  id: ProjectId;
  index: string;
  title: string;
  subtitle: string;
  shortSummary: string;
  summary: string;
  year: string;
  stack: string[];
  metrics: ProjectMetric[];
  highlights: ProjectHighlight[];
  architectureCaption: string;
  architectureStages: ArchitectureStage[];
  architectureEdges: Array<[string, string]>;
  repoUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  points: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date?: string;
  detail: string;
  /** Easy-to-replace path under public/ (e.g. "/certificates/nvidia-ai-infra.jpg" or ".pdf") */
  filePath: string;
}

export interface AboutProfile {
  eyebrow: string;
  lead: string;
  paragraphs: string[];
  details: Array<{ label: string; value: string }>;
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  score: string;
}

export interface StackCategory {
  id: string;
  category: string;
  /** Exactly 6 labels rendered across the 6 faces of the interactive 3D cube */
  faces: [string, string, string, string, string, string];
  /** Complete scannable list of skills displayed underneath the cube */
  items: string[];
}

export interface HeroSkillBlock {
  id: string;
  index: string;
  title: string;
  faces: [string, string, string, string, string, string];
  description: string;
}

export interface CvConfig {
  title: string;
  subtitle: string;
  /** Easy-to-replace path under public/ (e.g. "/cv/harsh-deshwal-cv.pdf" or ".jpg"/".png") */
  filePath: string;
  downloadName: string;
}

export const CV_CONFIG: CvConfig = {
  title: 'Harsh Deshwal — Curriculum Vitae',
  subtitle: 'B.Tech CSE, MSIT · Software, Data & Systems',
  filePath: '/cv/harsh-deshwal-cv.pdf',
  downloadName: 'Harsh-Deshwal-CV.pdf',
};

export const PROFILE = {
  name: 'Harsh Deshwal',
  monogram: 'HARSH DESHWAL',
  headline: 'Engineering Software, Data & Systems.',
  subheadline:
    'B.Tech Computer Science student at MSIT (8.82 CGPA). Building reliable software, structured data pipelines, and scalable applications.',
  email: 'deshwalharsh24@gmail.com',
  phone: '+91 79822 87011',
  phoneHref: 'tel:+917982287011',
  githubUrl: 'https://github.com/Harshuu-04',
  githubLabel: 'github.com/Harshuu-04',
  linkedinUrl: 'https://www.linkedin.com/in/harsh-deshwal-69b441323/',
  location: 'New Delhi, India',
};

export const HERO_SKILL_BLOCKS: HeroSkillBlock[] = [
  {
    id: 'backend-data',
    index: '01',
    title: 'Backend & Data',
    faces: ['Python', 'FastAPI', 'PostgreSQL', 'SQLAlchemy', 'Prisma', 'REST APIs'],
    description: 'Transactional APIs, row-locked workers, ORM migrations, and relational query engineering.',
  },
  {
    id: 'cloud-devops',
    index: '02',
    title: 'Cloud & DevOps',
    faces: ['Docker', 'Kubernetes', 'Jenkins', 'Linux', 'AWS CLI', 'Prometheus'],
    description: 'Containerized deployments, kind cluster failover drills, CI test gates, and host checks.',
  },
  {
    id: 'fullstack-core',
    index: '03',
    title: 'Full-Stack & Core',
    faces: ['TypeScript', 'Next.js', 'React', 'Bash', 'Grafana', 'SQL'],
    description: 'Scoped full-stack web applications, observability dashboards, and automation scripting.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'faultforge',
    index: '01',
    title: 'FaultForge',
    subtitle: 'Cloud Infrastructure Operations & Automation Platform',
    shortSummary:
      'Simulated fault-recovery, observability, and CI/CD automation platform built on FastAPI, PostgreSQL, and Kubernetes.',
    summary:
      'A simulated fault-recovery and observability platform combining idempotent FastAPI/PostgreSQL workers, Docker Compose telemetry, Jenkins CI gates, Kubernetes self-healing drills, and SHA-256 verified backups.',
    year: '2026',
    stack: [
      'Python',
      'FastAPI',
      'PostgreSQL',
      'SQLAlchemy',
      'Alembic',
      'Docker Compose',
      'Bash',
      'Prometheus',
      'Grafana',
      'Jenkins',
      'Kubernetes (kind)',
    ],
    metrics: [
      { label: 'Pod Recovery', value: '2.379s' },
      { label: 'HTTP 200 Samples', value: '21/21' },
      { label: 'CI Backend Tests', value: '48' },
      { label: 'Strict Gate Rejected', value: '12 skips' },
      { label: 'Backup Integrity', value: 'SHA-256' },
    ],
    highlights: [
      {
        title: 'Safe Recovery Workflow',
        detail:
          'FastAPI/PostgreSQL worker with row locks, allowlists, approval/cooldown checks, execution reservations, idempotency keys, and audit events to prevent duplicate jobs (simulated recovery).',
      },
      {
        title: 'Linux & Observability',
        detail:
          'Full stack (API, worker, PostgreSQL, Prometheus, Grafana) in Docker Compose with a read-only Bash health-check toolkit covering CPU, memory, disk, process, DNS/TCP, and logs.',
      },
      {
        title: 'Jenkins CI',
        detail:
          '48 backend tests executed on disposable PostgreSQL; strict JUnit gate rejected a build with 12 skips; cancellation auto-cleaned both the DB container and volume.',
      },
      {
        title: 'Kubernetes',
        detail:
          '3-node kind cluster running a custom metrics collector; native ReplicaSet reconciliation replaced a deleted Pod in 2.379s with 21/21 HTTP 200 samples.',
      },
      {
        title: 'Backup Drill',
        detail:
          'Verified PostgreSQL backup/restore workflow using SHA-256 checksums; rejected corrupt archives and verified restored data integrity.',
      },
    ],
    architectureCaption: 'Figure 01 — FaultForge control loop, worker lock boundary, and observability pipeline',
    architectureStages: [
      { id: 'api', label: 'FastAPI Control', sublabel: 'Allowlist, Idempotency', layer: 'ingress' },
      { id: 'worker', label: 'Recovery Worker', sublabel: 'Row Locks, Cooldown', layer: 'core' },
      { id: 'pg', label: 'PostgreSQL', sublabel: 'Reservations, Audit Log', layer: 'data' },
      { id: 'obs', label: 'Prometheus / Grafana', sublabel: 'Metrics, Bash Checks', layer: 'verify' },
      { id: 'k8s', label: '3-Node kind Cluster', sublabel: '2.379s ReplicaSet Heal', layer: 'core' },
      { id: 'ci', label: 'Jenkins & SHA-256', sublabel: '48 Tests, Restore Drill', layer: 'verify' },
    ],
    architectureEdges: [
      ['api', 'worker'],
      ['worker', 'pg'],
      ['api', 'pg'],
      ['worker', 'k8s'],
      ['k8s', 'obs'],
      ['pg', 'ci'],
    ],
    repoUrl: 'https://github.com/Harshuu-04',
  },
  {
    id: 'msit-placement-portal',
    index: '02',
    title: 'MSIT College Placement Portal',
    subtitle: 'Full-Stack Campus Recruitment Application',
    shortSummary:
      'Role-scoped full-stack campus recruitment platform covering approvals, drive registrations, documents, and audit logs.',
    summary:
      'End-to-end campus recruitment portal for students, faculty, and placement staff supporting drive registrations, role-scoped authorization, document access, audit logs, and batched email campaigns.',
    year: '2026',
    stack: [
      'TypeScript',
      'Next.js (App Router)',
      'React',
      'Tailwind CSS',
      'PostgreSQL',
      'Prisma',
      'Auth.js',
      'JWT',
      'bcrypt',
      'Vercel Blob',
      'Resend',
    ],
    metrics: [
      { label: 'DB Migrations', value: '9' },
      { label: 'Test Suite', value: '12 tests' },
      { label: 'Auth Scopes', value: 'Role + Class' },
      { label: 'Storage', value: 'Private Blob' },
    ],
    highlights: [
      {
        title: 'Recruitment Lifecycle',
        detail:
          'Portal for students, faculty, and placement staff covering enrollment, profile verification, approvals, drive registration, placement records, and batched email campaigns.',
      },
      {
        title: 'Security & Data Integrity',
        detail:
          'Role- and class-scoped REST API authorization, JWT session invalidation on password reset, mandatory temp-password rotation, and PostgreSQL transactions with unique constraints preventing duplicate registrations.',
      },
      {
        title: 'Verification & Auditability',
        detail:
          'Private document access through Vercel Blob, structured audit logs, 9 database migrations, 12 tests, and TypeScript/production build checks.',
      },
    ],
    architectureCaption: 'Figure 02 — Role-scoped Next.js App Router, Auth.js session boundary, and transactional store',
    architectureStages: [
      { id: 'ui', label: 'Next.js App Router', sublabel: 'Student, Faculty, Staff', layer: 'ingress' },
      { id: 'auth', label: 'Auth.js + JWT', sublabel: 'RBAC, Reset Invalidation', layer: 'core' },
      { id: 'api', label: 'Scoped REST APIs', sublabel: 'Class & Role Guards', layer: 'core' },
      { id: 'db', label: 'PostgreSQL + Prisma', sublabel: '9 Migrations, Tx Locks', layer: 'data' },
      { id: 'blob', label: 'Vercel Blob', sublabel: 'Private Documents', layer: 'verify' },
      { id: 'mail', label: 'Resend Batcher', sublabel: 'Campaigns, Audit Trail', layer: 'verify' },
    ],
    architectureEdges: [
      ['ui', 'auth'],
      ['auth', 'api'],
      ['api', 'db'],
      ['api', 'blob'],
      ['api', 'mail'],
      ['db', 'mail'],
    ],
    repoUrl: 'https://github.com/Harshuu-04',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'ethereal',
    role: 'Database Manager Intern',
    organization: 'Ethereal Informatics',
    period: 'June 2026 – August 2026',
    points: [
      'Managed and maintained databases containing live banking data.',
      'Executed SQL-based data cleaning to resolve inconsistent, duplicate, and incomplete records.',
      'Authored SQL validation and transformation queries for sensitive financial datasets with strict accuracy and integrity.',
    ],
  },
  {
    id: 'tnp-msit',
    role: 'Head Student Placement Coordinator',
    organization: 'Training & Placement Cell, MSIT',
    period: 'Present',
    points: [
      'Leading placement coordination across students, faculty, placement staff, and visiting companies.',
    ],
  },
  {
    id: 'hackquest',
    role: 'Developer Advocate',
    organization: 'HackQuest',
    period: 'Sept 2025 – Present',
    points: [
      'Organized technical workshops and hosted online hackathons to drive developer engagement.',
    ],
  },
];

export const ABOUT: AboutProfile = {
  eyebrow: 'Profile',
  lead: 'Third-year B.Tech Computer Science & Engineering student at Maharaja Surajmal Institute of Technology (MSIT), New Delhi (CGPA: 8.82 / 10).',
  paragraphs: [
    'Focused on building reliable backend systems, full-stack web applications, and well-structured data workflows. My work spans transactional APIs, relational database engineering, containerization, and reproducible automation — approached with equal care across software development, data/analytics, and systems engineering.',
    'As a Database Manager Intern at Ethereal Informatics, I worked directly with live SQL-based banking datasets, executing cleaning, validation, and transformation queries under strict accuracy and integrity requirements.',
    'Beyond coursework and engineering projects, I serve as Head Student Placement Coordinator at MSIT and Developer Advocate at HackQuest, alongside co-authoring award-winning research in AI/ML & Blockchain presented at NMIC 2026.',
  ],
  details: [
    { label: 'Education', value: 'B.Tech CSE, MSIT · 8.82 / 10' },
    { label: 'Experience', value: 'Database Manager Intern, Ethereal Informatics' },
    { label: 'Community', value: 'Head Placement Coordinator · HackQuest Advocate' },
    { label: 'Focus Areas', value: 'Software Dev · Data & SQL · Systems' },
  ],
};

export const RESEARCH = {
  conference: 'NMIC 2026',
  title: 'BlockAid Nexus: A Blockchain-Based Platform for Transparent Disaster Relief Distribution',
  description:
    'Co-authored and presented paper utilizing printed QR codes and SMS relay for low-connectivity relief distribution.',
  award: 'Smt. Lalati Devi Memorial Award in AI & ML',
  awardContext: 'NMIC 2026',
};

/**
 * Central certificates list powering both the Certifications section and the Certificate Viewer modal.
 * Drop actual certificate images (.jpg/.png/.webp) or PDFs (.pdf) into `public/certificates/`
 * using the matching filenames below (or update `filePath` here).
 */
export const CERTIFICATES: CertificationItem[] = [
  {
    id: 'nvidia-ai-infra',
    title: 'AI Infrastructure and Operations Fundamentals',
    issuer: 'NVIDIA Training (Coursera)',
    date: 'Dec 2, 2026',
    detail: 'GPU/CPU compute, AI clusters, networking, provisioning, orchestration, and MLOps.',
    filePath: '/certificates/nvidia-ai-infra.jpg',
  },
  {
    id: 'aws-cli',
    title: 'AWS CLI: Getting Started',
    issuer: 'AWS Training',
    detail: 'Terminal-based AWS service management.',
    filePath: '/certificates/aws-cli.jpg',
  },
];

export const CERTIFICATIONS: CertificationItem[] = CERTIFICATES;

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Maharaja Surajmal Institute of Technology, New Delhi',
    degree: 'Bachelor of Technology — Computer Science & Engineering',
    period: '2024–2028',
    score: 'CGPA: 8.82 / 10',
  },
  {
    institution: 'Kendriya Vidyalaya',
    degree: 'Senior Secondary (Class XII) · Secondary (Class X)',
    period: 'Schooling',
    score: 'Class XII: 92%  |  Class X: 88.6%',
  },
];

export const STACK_MATRIX: StackCategory[] = [
  {
    id: 'languages',
    category: 'Languages',
    faces: ['Python', 'TypeScript', 'Java', 'C', 'SQL', 'Bash'],
    items: ['Python', 'TypeScript', 'Java', 'C', 'SQL', 'Bash'],
  },
  {
    id: 'backend-databases',
    category: 'Backend & Databases',
    faces: ['FastAPI / REST', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'Prisma', 'Auth.js'],
    items: ['FastAPI', 'REST APIs', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'Prisma', 'Auth.js'],
  },
  {
    id: 'cloud-infrastructure',
    category: 'Cloud & Infrastructure',
    faces: ['Linux', 'AWS CLI / Cloud', 'Docker', 'Compose', 'Kubernetes', 'Prometheus'],
    items: [
      'Linux',
      'AWS Fundamentals',
      'AWS CLI',
      'Docker',
      'Docker Compose',
      'Kubernetes',
      'Prometheus',
      'Grafana',
    ],
  },
  {
    id: 'data-analytics',
    category: 'Data & Analytics',
    faces: [
      'SQL',
      'Data Cleaning',
      'Data Validation',
      'Transformation',
      'Query Writing',
      'Grafana',
    ],
    items: [
      'SQL',
      'Data Cleaning',
      'Data Validation',
      'Data Transformation',
      'Query Writing',
      'Grafana Dashboards',
    ],
  },
  {
    id: 'networking-devtools',
    category: 'Networking & DevTools',
    faces: ['IP Addressing', 'DNS / TCP/IP', 'Git', 'GitHub', 'Pytest', 'Jenkins'],
    items: ['IP Addressing', 'DNS', 'TCP/IP', 'Git', 'GitHub', 'Pytest', 'Jenkins'],
  },
  {
    id: 'web-technologies',
    category: 'Web Technologies',
    faces: ['Next.js', 'React', 'Tailwind CSS', 'Next.js', 'React', 'Tailwind CSS'],
    items: ['Next.js', 'React', 'Tailwind CSS'],
  },
];

export const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Research', href: '#research' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Education', href: '#education' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];
