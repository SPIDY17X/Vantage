'use server';
/**
 * @fileOverview A Genkit flow for generating interview questions based on a resume summary and proficiency level.
 *
 * - generateInterviewQuestions - A function that generates interview questions.
 * - GenerateInterviewQuestionsInput - The input type for the generateInterviewQuestions function.
 * - GenerateInterviewQuestionsOutput - The return type for the generateInterviewQuestions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ProficiencyLevelSchema = z.enum(['Beginner', 'Intermediate', 'Expert']);

const GenerateInterviewQuestionsInputSchema = z.object({
  resumeSummary: z
    .string()
    .describe('A summary of the user\'s resume, including skills and experience.'),
  proficiencyLevel: ProficiencyLevelSchema.describe(
    'The user\'s self-declared proficiency level (Beginner, Intermediate, Expert).'
  ),
});
export type GenerateInterviewQuestionsInput = z.infer<
  typeof GenerateInterviewQuestionsInputSchema
>;

const GenerateInterviewQuestionsOutputSchema = z.object({
  questions: z
    .array(z.string())
    .describe('A list of relevant interview questions tailored to the resume and proficiency level.'),
});
export type GenerateInterviewQuestionsOutput = z.infer<
  typeof GenerateInterviewQuestionsOutputSchema
>;

export async function generateInterviewQuestions(
  input: GenerateInterviewQuestionsInput
): Promise<GenerateInterviewQuestionsOutput> {
  return generateInterviewQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInterviewQuestionsPrompt',
  input: { schema: GenerateInterviewQuestionsInputSchema },
  output: { schema: GenerateInterviewQuestionsOutputSchema },
  prompt: `You are an expert interviewer. Your task is to generate a list of interview questions based on the provided resume summary and the desired proficiency level.

The questions should be highly relevant and tailored to the candidate's background and skill set as described in the resume summary.
Adjust the complexity and depth of the questions according to the specified proficiency level.

Resume Summary: {{{resumeSummary}}}
Proficiency Level: {{{proficiencyLevel}}}

Generate at least 5 to 7 unique interview questions.`,
});

const generateInterviewQuestionsFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionsFlow',
    inputSchema: GenerateInterviewQuestionsInputSchema,
    outputSchema: GenerateInterviewQuestionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
