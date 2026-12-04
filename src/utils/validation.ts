import {z} from 'zod';

/**
 * Result of validating user input.
 */
export interface ValidationResult {
  valid: boolean;
  sanitized: string;
  error?: string;
}

const HTML_TAG_REGEX = /<[^>]*>/g;

function stripControlCharacters(value: string): string {
  let result = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if ((code >= 32 && code !== 127) || code === 9 || code === 10 || code === 13) {
      result += value[i];
    }
  }
  return result;
}

/**
 * Sanitizes free-form user text by stripping HTML tags, control characters, and collapsing extra whitespace.
 *
 * @param input - Raw user-provided string.
 * @returns Sanitized plain text string.
 */
export function sanitizeTextInput(input: string): string {
  return stripControlCharacters(input).replace(HTML_TAG_REGEX, '').replace(/\s+/g, ' ').trim();
}

const chatInputSchema = z
  .string()
  .min(1, 'Please enter a message before sending.')
  .max(500, 'Message must be 500 characters or fewer.');

/**
 * Validates and sanitizes an AI mentor chat message from the user.
 *
 * @param rawMessage - Raw chat message typed by the user.
 * @returns Validation result containing sanitized text or a user-friendly error.
 */
export function validateChatMessage(rawMessage: string): ValidationResult {
  const sanitized = sanitizeTextInput(rawMessage);
  const result = chatInputSchema.safeParse(sanitized);

  if (!result.success) {
    return {
      valid: false,
      sanitized,
      error: result.error.issues[0]?.message ?? 'Invalid chat message.',
    };
  }

  return {
    valid: true,
    sanitized: result.data,
  };
}

const skillInputSchema = z
  .string()
  .min(2, 'Skill name must be at least 2 characters.')
  .max(40, 'Skill name must be 40 characters or fewer.');

/**
 * Validates and sanitizes a custom skill added to the student's profile.
 *
 * @param rawSkill - Raw skill name entered by the student.
 * @returns Validation result with sanitized skill or error message.
 */
export function validateSkillInput(rawSkill: string): ValidationResult {
  const sanitized = sanitizeTextInput(rawSkill);
  const result = skillInputSchema.safeParse(sanitized);

  if (!result.success) {
    return {
      valid: false,
      sanitized,
      error: result.error.issues[0]?.message ?? 'Invalid skill name.',
    };
  }

  return {
    valid: true,
    sanitized: result.data,
  };
}

const studentNameSchema = z
  .string()
  .min(1, 'Name cannot be empty.')
  .max(60, 'Name must be 60 characters or fewer.');

/**
 * Validates and sanitizes a student's display name.
 *
 * @param rawName - Raw name input.
 * @returns Validation result with sanitized name or error message.
 */
export function validateStudentName(rawName: string): ValidationResult {
  const sanitized = sanitizeTextInput(rawName);
  const result = studentNameSchema.safeParse(sanitized);

  if (!result.success) {
    return {
      valid: false,
      sanitized,
      error: result.error.issues[0]?.message ?? 'Invalid name.',
    };
  }

  return {
    valid: true,
    sanitized: result.data,
  };
}
