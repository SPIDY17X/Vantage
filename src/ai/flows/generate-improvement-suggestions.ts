'use server';
/**
 * @fileOverview A Genkit flow for generating actionable improvement suggestions based on interview performance.
 *
 * - generateImprovementSuggestions - A function that handles the generation of improvement suggestions.
 * - GenerateImprovementSuggestionsInput - The input type for the generateImprovementSuggestions function.
 * - GenerateImprovementSuggestionsOutput - The return type for the generateImprovementSuggestions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateImprovementSuggestionsInputSchema = z.object({
  interviewQuestions: z
    .array(z.string())
    .describe('A list of the interview questions asked.'),
  userAnswers: z
    .array(z.string())
    .describe('A list of the user\'s corresponding answers to the interview questions.'),
  ranking: z.string().describe('The overall ranking or score given to the user\'s interview performance.'),
  performanceMetrics: z
    .string()
    .describe(
      'Detailed performance metrics and evaluation from the previous AI tool, possibly in JSON format or descriptive text.'
    ),
});
export type GenerateImprovementSuggestionsInput = z.infer<
  typeof GenerateImprovementSuggestionsInputSchema
>;

const GenerateImprovementSuggestionsOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the main areas for improvement identified.'),
  actionableSuggestions: z
    .array(z.string())
    .describe('A list of concrete, actionable steps the user can take to improve their skills and interview performance.'),
});
export type GenerateImprovementSuggestionsOutput = z.infer<
  typeof GenerateImprovementSuggestionsOutputSchema
>;

export async function generateImprovementSuggestions(
  input: GenerateImprovementSuggestionsInput
): Promise<GenerateImprovementSuggestionsOutput> {
  return generateImprovementSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateImprovementSuggestionsPrompt',
  input: { schema: GenerateImprovementSuggestionsInputSchema },
  output: { schema: GenerateImprovementSuggestionsOutputSchema },
  prompt: `You are an expert career coach specialized in interview preparation and performance improvement.
Your goal is to provide concise and actionable feedback to a user based on their interview performance.

Here are the details of the interview:

### Interview Questions:
{{#each interviewQuestions}}- {{{this}}}
{{/each}}

### User's Answers:
{{#each userAnswers}}- {{{this}}}
{{/each}}

### Overall Ranking:
{{{ranking}}}

### Detailed Performance Metrics:
{{{performanceMetrics}}}

Based on the above information, provide:
1. A concise summary of the main areas where the user needs to improve.
2. A list of specific, actionable suggestions. Each suggestion should be a practical step the user can take to enhance their skills, technical accuracy, and interview delivery.

Focus on constructive and forward-looking advice. Ensure the suggestions are clear, easy to understand, and directly related to the provided performance data.`,
});

const generateImprovementSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateImprovementSuggestionsFlow',
    inputSchema: GenerateImprovementSuggestionsInputSchema,
    outputSchema: GenerateImprovementSuggestionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
