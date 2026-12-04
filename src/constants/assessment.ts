import type {AssessmentQuestion} from '../types';

/**
 * Assessment questions used to match students with suitable career tracks.
 */
export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'q1-work-style',
    prompt: 'Which type of problem energizes you most during a class project?',
    category: 'Problem Solving',
    options: [
      {
        id: 'q1-frontend',
        label: 'Designing intuitive interfaces and interactive user experiences',
        weightTags: ['frontend', 'design', 'ui'],
      },
      {
        id: 'q1-data',
        label: 'Exploring datasets to uncover trends and build predictive models',
        weightTags: ['data', 'ml', 'analytics'],
      },
      {
        id: 'q1-backend',
        label: 'Architecting APIs, databases, and scalable cloud services',
        weightTags: ['backend', 'cloud', 'systems'],
      },
      {
        id: 'q1-product',
        label: 'Talking to users, defining priorities, and coordinating launches',
        weightTags: ['product', 'strategy', 'ux'],
      },
    ],
  },
  {
    id: 'q2-tools',
    prompt: 'Which toolset feels most natural for you to spend a weekend learning?',
    category: 'Technical Affinity',
    options: [
      {
        id: 'q2-react',
        label: 'TypeScript, React, Tailwind CSS, and browser DevTools',
        weightTags: ['frontend', 'ui'],
      },
      {
        id: 'q2-python',
        label: 'Python, SQL, notebooks, and visualization libraries',
        weightTags: ['data', 'ml'],
      },
      {
        id: 'q2-infra',
        label: 'Node.js, PostgreSQL, Docker, and automated CI pipelines',
        weightTags: ['backend', 'cloud'],
      },
      {
        id: 'q2-figma',
        label: 'Figma wireframes, user interviews, and product roadmaps',
        weightTags: ['product', 'design'],
      },
    ],
  },
  {
    id: 'q3-impact',
    prompt: 'What outcome makes you proudest when shipping a team project?',
    category: 'Impact Orientation',
    options: [
      {
        id: 'q3-polish',
        label: 'Users immediately understand the workflow without needing instructions',
        weightTags: ['frontend', 'ux', 'design'],
      },
      {
        id: 'q3-accuracy',
        label: 'Our predictions and metrics measurably improve decision quality',
        weightTags: ['data', 'analytics', 'ml'],
      },
      {
        id: 'q3-reliability',
        label: 'The system handles traffic spikes with zero downtime and clean tests',
        weightTags: ['backend', 'systems', 'cloud'],
      },
      {
        id: 'q3-adoption',
        label: 'The team solved the right user pain point ahead of schedule',
        weightTags: ['product', 'strategy'],
      },
    ],
  },
  {
    id: 'q4-environment',
    prompt: 'What kind of internship environment are you targeting next?',
    category: 'Career Horizon',
    options: [
      {
        id: 'q4-startup',
        label: 'Fast-moving product team shipping weekly customer-facing features',
        weightTags: ['frontend', 'product'],
      },
      {
        id: 'q4-research',
        label: 'Applied AI or data science team solving complex modeling challenges',
        weightTags: ['data', 'ml'],
      },
      {
        id: 'q4-platform',
        label: 'Platform engineering team focused on APIs, reliability, and security',
        weightTags: ['backend', 'cloud', 'systems'],
      },
      {
        id: 'q4-growth',
        label: 'Cross-functional product squad bridging engineering and design',
        weightTags: ['product', 'ux'],
      },
    ],
  },
];
