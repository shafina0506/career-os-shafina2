import type {ZodType} from 'zod';

/**
 * Result returned by parseAiJsonWithFallback containing parsed data and fallback status.
 */
export interface JsonParseResult<T> {
  data: T;
  usedFallback: boolean;
  error?: string;
}

/**
 * Extracts raw JSON text from potential Markdown code fences before parsing.
 *
 * @param rawText - Raw string returned by an AI model or API endpoint.
 * @returns Trimmed JSON candidate string.
 */
export function stripMarkdownCodeFences(rawText: string): string {
  const trimmed = rawText.trim();
  const fenceMatch = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }
  return trimmed;
}

/**
 * Safely parses JSON text, validates it against a Zod schema, and returns a typed fallback on failure.
 *
 * @param rawText - Raw string response to parse.
 * @param schema - Zod schema used to validate the parsed payload.
 * @param fallback - Default valid value returned if parsing or validation fails.
 * @returns Parsed data along with whether the fallback value was used.
 */
export function parseAiJsonWithFallback<T>(
  rawText: string | null | undefined,
  schema: ZodType<T>,
  fallback: T,
): JsonParseResult<T> {
  if (!rawText || rawText.trim().length === 0) {
    return {
      data: fallback,
      usedFallback: true,
      error: 'Empty response received from AI service.',
    };
  }

  const cleaned = stripMarkdownCodeFences(rawText);

  try {
    const parsed: unknown = JSON.parse(cleaned);
    const validated = schema.safeParse(parsed);

    if (!validated.success) {
      return {
        data: fallback,
        usedFallback: true,
        error: `Response schema validation failed: ${validated.error.issues[0]?.message ?? 'Invalid shape'}`,
      };
    }

    return {
      data: validated.data,
      usedFallback: false,
    };
  } catch {
    return {
      data: fallback,
      usedFallback: true,
      error: 'Malformed JSON received from AI service.',
    };
  }
}
