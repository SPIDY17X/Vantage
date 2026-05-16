'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ResumeAnalysisAndSummaryInputSchema = z.object({
  resumeDataUri: z.string().describe(
    "The resume content as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'. This can be a text file, PDF, or similar document type converted to text."
  ),
});

export type ResumeAnalysisAndSummaryInput = z.infer<typeof ResumeAnalysisAndSummaryInputSchema>;

const ResumeAnalysisAndSummaryOutputSchema = z.object({
  summary: z.string().describe("A concise summary of the user's professional experience, no more than 3-4 sentences."),
  skills: z.array(z.string()).describe("A comprehensive list of distinct skills identified from the resume."),
});

export type ResumeAnalysisAndSummaryOutput = z.infer<typeof ResumeAnalysisAndSummaryOutputSchema>;

export async function analyzeResume(input: ResumeAnalysisAndSummaryInput): Promise<ResumeAnalysisAndSummaryOutput> {
  return resumeAnalysisAndSummaryFlow(input);
}

const resumeAnalysisAndSummaryPrompt = ai.definePrompt({
  name: 'resumeAnalysisAndSummaryPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: { schema: ResumeAnalysisAndSummaryInputSchema },
  output: { schema: ResumeAnalysisAndSummaryOutputSchema },
  prompt: `You are an expert career advisor specializing in resume analysis.

Analyze the provided resume content. Based on the resume, generate:
1. A concise summary of the user's professional experience. This summary should be no more than 3-4 sentences.
2. A comprehensive list of distinct technical and soft skills identified from the resume. Present these as a clear, comma-separated list or an array of strings.

Resume content: {{media url=resumeDataUri}}`,
});

const resumeAnalysisAndSummaryFlow = ai.defineFlow(
  {
    name: 'resumeAnalysisAndSummaryFlow',
    inputSchema: ResumeAnalysisAndSummaryInputSchema,
    outputSchema: ResumeAnalysisAndSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await resumeAnalysisAndSummaryPrompt(input);
    return output!;
  }
);