import { config } from 'dotenv';
config();

import '@/ai/flows/generate-interview-questions.ts';
import '@/ai/flows/generate-improvement-suggestions.ts';
import '@/ai/flows/resume-analysis-and-summary.ts';
import '@/ai/flows/evaluate-interview-response-flow.ts';