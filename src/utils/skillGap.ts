import type {AssessmentQuestion, CareerTrack, SkillGapReport} from '../types';

/**
 * Computes matched skills, missing skills, match percentage, and top priority gap for a target career.
 *
 * @param studentSkills - Skills currently listed on the student's profile.
 * @param requiredSkills - Skills required by the target career track.
 * @returns Detailed skill gap analysis report.
 */
export function calculateSkillGap(
  studentSkills: string[],
  requiredSkills: string[],
): SkillGapReport {
  if (requiredSkills.length === 0) {
    return {
      matchedSkills: [],
      missingSkills: [],
      matchPercentage: 0,
      prioritySkill: null,
    };
  }

  const normalizedStudentSkills = new Set(
    studentSkills.map((skill) => skill.trim().toLowerCase()).filter(Boolean),
  );

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const reqSkill of requiredSkills) {
    if (normalizedStudentSkills.has(reqSkill.trim().toLowerCase())) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  const matchPercentage = Math.round((matchedSkills.length / requiredSkills.length) * 100);

  return {
    matchedSkills,
    missingSkills,
    matchPercentage,
    prioritySkill: missingSkills[0] ?? null,
  };
}

/**
 * Recommends the best-matching career track based on assessment answers and student skills.
 *
 * @param answers - Map of question IDs to selected option IDs.
 * @param questions - Available assessment questions.
 * @param careers - Available career tracks.
 * @param studentSkills - Optional list of student skills to boost matching.
 * @returns Best matching CareerTrack or null if no answers are provided.
 */
export function recommendCareerFromAssessment(
  answers: Record<string, string>,
  questions: AssessmentQuestion[],
  careers: CareerTrack[],
  studentSkills: string[] = [],
): CareerTrack | null {
  const selectedOptionIds = Object.values(answers).filter(Boolean);
  if (selectedOptionIds.length === 0 || careers.length === 0) {
    return null;
  }

  const tagCounts = new Map<string, number>();

  for (const question of questions) {
    const chosenId = answers[question.id];
    if (!chosenId) {
      continue;
    }
    const option = question.options.find((opt) => opt.id === chosenId);
    if (!option) {
      continue;
    }
    for (const tag of option.weightTags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  let bestCareer = careers[0];
  let bestScore = -1;

  for (const career of careers) {
    let score = 0;
    for (const tag of career.recommendedTags) {
      score += tagCounts.get(tag) ?? 0;
    }
    const gap = calculateSkillGap(studentSkills, career.requiredSkills);
    score += gap.matchedSkills.length * 0.25;

    if (score > bestScore) {
      bestScore = score;
      bestCareer = career;
    }
  }

  return bestCareer;
}
