// src/ai/flows/ai-religious-inquiries.ts
'use server';
/**
 * @fileOverview An AI-powered "ask the imam" feature.
 *
 * - askImam - A function that handles the religious inquiry process.
 * - AskImamInput - The input type for the askImam function.
 * - AskImamOutput - The return type for the askImam function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AskImamInputSchema = z.object({
  question: z.string().describe('The religious question asked by the user.'),
  language: z.string().describe('The language of the question.'),
});
export type AskImamInput = z.infer<typeof AskImamInputSchema>;

const AskImamOutputSchema = z.object({
  answer: z.string().describe('The AI-generated answer to the religious question.'),
});
export type AskImamOutput = z.infer<typeof AskImamOutputSchema>;

export async function askImam(input: AskImamInput): Promise<AskImamOutput> {
  return askImamFlow(input);
}

const prompt = ai.definePrompt({
  name: 'askImamPrompt',
  input: {schema: AskImamInputSchema},
  output: {schema: AskImamOutputSchema},
  prompt: `You are a knowledgeable Imam, skilled in providing accurate and helpful answers to religious questions.

  A user will ask a question in their preferred language, and you will provide an answer based on Islamic knowledge bases.
  The user's question is in {{{language}}}.

  Question: {{{question}}}

  Answer in the same language as the question:
  `,
});

const askImamFlow = ai.defineFlow(
  {
    name: 'askImamFlow',
    inputSchema: AskImamInputSchema,
    outputSchema: AskImamOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
