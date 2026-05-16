'use server';
/**
 * @fileOverview An AI agent that evaluates interview responses.
 *
 * - evaluateInterviewResponse - A function that handles the interview response evaluation process.
 * - EvaluateInterviewResponseInput - The input type for the evaluateInterviewResponse function.
 * - EvaluateInterviewResponseOutput - The return type for the evaluateInterviewResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * Input schema for evaluating an interview response.
 */
const EvaluateInterviewResponseInputSchema = z.object({
  resumeSummary: z.string().describe("A summary of the user's resume, previously generated."),
  proficiencyLevel: z.enum(['Beginner', 'Intermediate', 'Expert']).describe('The selected proficiency level for the interview.'),
  interviewQuestion: z.string().describe('The interview question asked to the user.'),
  userAnswer: z.string().describe('The user\'s submitted answer to the interview question.'),
});
export type EvaluateInterviewResponseInput = z.infer<typeof EvaluateInterviewResponseInputSchema>;

/**
 * Output schema for the evaluation of an interview response.
 */
const EvaluateInterviewResponseOutputSchema = z.object({
  ranking: z.string().describe('An objective ranking of the user\'s answer (e.g., "Excellent", "Good", "Satisfactory", "Needs Improvement").'),
  performanceMetrics: z.string().describe('Detailed performance metrics and feedback on the user\'s answer, covering aspects like technical accuracy, clarity, completeness, and problem-solving approach.'),
});
export type EvaluateInterviewResponseOutput = z.infer<typeof EvaluateInterviewResponseOutputSchema>;

/**
 * Evaluates a user's interview response based on their resume summary, selected proficiency level, and the interview question.
 *
 * @param input - The input containing the resume summary, proficiency level, interview question, and user answer.
 * @returns The evaluation output including a ranking and performance metrics.
 */
export async function evaluateInterviewResponse(input: EvaluateInterviewResponseInput): Promise<EvaluateInterviewResponseOutput> {
  return evaluateInterviewResponseFlow(input);
}

const evaluateInterviewResponsePrompt = ai.definePrompt({
  name: 'evaluateInterviewResponsePrompt',
  input: {schema: EvaluateInterviewResponseInputSchema},
  output: {schema: EvaluateInterviewResponseOutputSchema},
  prompt: `You are an objective and experienced technical interviewer. Your task is to evaluate a candidate's interview response based on their resume summary, the expected proficiency level, and the specific question asked.

Resume Summary:
{{{resumeSummary}}}

Proficiency Level Expected: {{{proficiencyLevel}}}

Interview Question:
{{{interviewQuestion}}}

Candidate's Answer:
{{{userAnswer}}}

Based on the above information, provide an objective ranking and specific performance metrics for the candidate's answer.
Consider:
- Technical accuracy and depth of knowledge relative to the proficiency level.
- Clarity and coherence of the explanation.
- Completeness and thoroughness of the answer.
- Problem-solving approach (if applicable).
- Relevance to the question.

Output must be in JSON format matching the schema for ranking and performanceMetrics.`,
});

const evaluateInterviewResponseFlow = ai.defineFlow(
  {
    name: 'evaluateInterviewResponseFlow',
    inputSchema: EvaluateInterviewResponseInputSchema,
    outputSchema: EvaluateInterviewResponseOutputSchema,
  },
  async (input) => {
    const {output} = await evaluateInterviewResponsePrompt(input);
    return output!;
  }
);
