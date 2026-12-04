import type {CareerTrack} from '../types';

/**
 * Curated career tracks with required skills and starter roadmaps.
 */
export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'frontend-engineer',
    title: 'Frontend Product Engineer',
    summary:
      'Build accessible, high-speed web applications using TypeScript, React, automated testing, and modern CSS architecture.',
    salaryRange: '$95k - $135k',
    growthOutlook: '+18% 5-year demand',
    requiredSkills: [
      'TypeScript',
      'React',
      'Tailwind CSS',
      'Testing',
      'Accessibility',
      'REST APIs',
    ],
    recommendedTags: ['frontend', 'ui', 'ux', 'design'],
    defaultMilestones: [
      {
        id: 'fe-m1',
        title: 'Master TypeScript Strict Mode & React Hooks',
        description: 'Build a typed multi-step form with custom hooks and zero any usage.',
        estimatedHours: 8,
        phase: 'Foundation',
        completed: false,
      },
      {
        id: 'fe-m2',
        title: 'Implement WCAG AA Accessible Components',
        description:
          'Audit keyboard navigation, ARIA labels, and focus states across interactive views.',
        estimatedHours: 6,
        phase: 'Foundation',
        completed: false,
      },
      {
        id: 'fe-m3',
        title: 'Write Automated Vitest & Testing Library Suite',
        description:
          'Reach >80% coverage across unit utilities, mocked API services, and UI flows.',
        estimatedHours: 10,
        phase: 'Build',
        completed: false,
      },
      {
        id: 'fe-m4',
        title: 'Ship Deployed Portfolio Case Study',
        description: 'Publish a production project with CI checks, README docs, and live demo.',
        estimatedHours: 12,
        phase: 'Launch',
        completed: false,
      },
    ],
  },
  {
    id: 'ml-data-engineer',
    title: 'Applied AI & Data Engineer',
    summary:
      'Turn raw datasets into reliable pipelines, evaluation benchmarks, and production AI-powered user workflows.',
    salaryRange: '$105k - $150k',
    growthOutlook: '+26% 5-year demand',
    requiredSkills: ['Python', 'SQL', 'Data Modeling', 'Evaluation', 'APIs', 'Statistics'],
    recommendedTags: ['data', 'ml', 'analytics'],
    defaultMilestones: [
      {
        id: 'ml-m1',
        title: 'SQL & Relational Data Modeling Fundamentals',
        description:
          'Write window functions, joins, and clean schema migrations on sample datasets.',
        estimatedHours: 8,
        phase: 'Foundation',
        completed: false,
      },
      {
        id: 'ml-m2',
        title: 'Structured LLM Prompting & Schema Validation',
        description: 'Enforce deterministic JSON outputs with Zod or Pydantic validation schemas.',
        estimatedHours: 7,
        phase: 'Foundation',
        completed: false,
      },
      {
        id: 'ml-m3',
        title: 'Build an End-to-End Evaluation Harness',
        description: 'Benchmark model accuracy, latency, and fallback behavior across edge cases.',
        estimatedHours: 12,
        phase: 'Build',
        completed: false,
      },
      {
        id: 'ml-m4',
        title: 'Publish Reproducible Data Project',
        description: 'Document dataset lineage, experiments, and reproducible test scripts.',
        estimatedHours: 10,
        phase: 'Launch',
        completed: false,
      },
    ],
  },
  {
    id: 'backend-cloud-engineer',
    title: 'Backend & Cloud Engineer',
    summary:
      'Design resilient APIs, authentication boundaries, observability, and automated deployment pipelines.',
    salaryRange: '$100k - $145k',
    growthOutlook: '+21% 5-year demand',
    requiredSkills: ['Node.js', 'TypeScript', 'SQL', 'APIs', 'Testing', 'CI/CD'],
    recommendedTags: ['backend', 'cloud', 'systems'],
    defaultMilestones: [
      {
        id: 'be-m1',
        title: 'REST API Design & Input Validation',
        description:
          'Build typed Express endpoints with schema validation and clean HTTP status codes.',
        estimatedHours: 8,
        phase: 'Foundation',
        completed: false,
      },
      {
        id: 'be-m2',
        title: 'Relational Persistence & Query Optimization',
        description: 'Design normalized tables, indexes, and safe parameterized queries.',
        estimatedHours: 10,
        phase: 'Foundation',
        completed: false,
      },
      {
        id: 'be-m3',
        title: 'Service Mocking & Integration Testing',
        description:
          'Test error handling, retries, and timeouts with mocked downstream dependencies.',
        estimatedHours: 8,
        phase: 'Build',
        completed: false,
      },
      {
        id: 'be-m4',
        title: 'Containerized CI/CD Deployment',
        description: 'Automate lint, type-check, test, and build verification in GitHub Actions.',
        estimatedHours: 9,
        phase: 'Launch',
        completed: false,
      },
    ],
  },
  {
    id: 'technical-product-manager',
    title: 'Technical Product Manager',
    summary:
      'Bridge user research, engineering trade-offs, and measurable product outcomes from discovery to launch.',
    salaryRange: '$95k - $140k',
    growthOutlook: '+15% 5-year demand',
    requiredSkills: [
      'User Research',
      'Product Strategy',
      'SQL',
      'Prototyping',
      'Analytics',
      'Communication',
    ],
    recommendedTags: ['product', 'strategy', 'ux'],
    defaultMilestones: [
      {
        id: 'pm-m1',
        title: 'Conduct 5 Structured Student User Interviews',
        description: 'Synthesize recurring friction points into a prioritized problem statement.',
        estimatedHours: 6,
        phase: 'Foundation',
        completed: false,
      },
      {
        id: 'pm-m2',
        title: 'Author a Scoped Product Requirements Doc',
        description: 'Define success metrics, non-goals, edge cases, and acceptance criteria.',
        estimatedHours: 6,
        phase: 'Foundation',
        completed: false,
      },
      {
        id: 'pm-m3',
        title: 'Analyze Funnel Metrics with SQL',
        description:
          'Track activation, retention, and drop-off rates for a real feature prototype.',
        estimatedHours: 8,
        phase: 'Build',
        completed: false,
      },
      {
        id: 'pm-m4',
        title: 'Present Capstone Product Case Study',
        description:
          'Walk through discovery, launch trade-offs, and measurable post-launch impact.',
        estimatedHours: 8,
        phase: 'Launch',
        completed: false,
      },
    ],
  },
];
