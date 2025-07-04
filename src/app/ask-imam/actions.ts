'use server';

import { askImam, AskImamInput, AskImamOutput } from '@/ai/flows/ai-religious-inquiries';
import { z } from 'zod';

const AskImamSchema = z.object({
  question: z.string(),
  language: z.string(),
});

type State = {
  data: AskImamOutput | null;
  error: string | null;
};

export async function askImamAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = AskImamSchema.safeParse({
    question: formData.get('question'),
    language: formData.get('language'),
  });

  if (!validatedFields.success) {
    return {
      data: null,
      error: 'Invalid form data. Please check your inputs.',
    };
  }

  try {
    const input: AskImamInput = validatedFields.data;
    const result = await askImam(input);
    return { data: result, error: null };
  } catch (error) {
    console.error(error);
    return {
      data: null,
      error: 'An unexpected error occurred. Please try again later.',
    };
  }
}
