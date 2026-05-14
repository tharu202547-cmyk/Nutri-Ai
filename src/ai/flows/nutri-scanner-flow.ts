'use server';
/**
 * @fileOverview This file implements a Genkit flow for the Visionary Nutri-Scanner feature.
 *
 * - scanMeal - A function that processes a photo of food to identify it, estimate portion size, and calculate macronutrients.
 * - NutriScannerInput - The input type for the scanMeal function.
 * - NutriScannerOutput - The return type for the scanMeal function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const NutriScannerInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of food, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  clarifyingQuestionResponse: z.string().optional().describe('The user\u0027s response to a previous clarifying question, if any.'),
});
export type NutriScannerInput = z.infer<typeof NutriScannerInputSchema>;

const NutriScannerOutputSchema = z.object({
  identifiedFood: z.string().describe('The identified food item.'),
  portionSizeEstimate: z.string().describe('An estimate of the portion size, e.g., \"150g\", \"one cup\".'),
  calories: z.number().nullable().describe('Estimated calories.'),
  protein: z.number().nullable().describe('Estimated protein in grams.'),
  carbs: z.number().nullable().describe('Estimated carbohydrates in grams.'),
  fat: z.number().nullable().describe('Estimated fat in grams.'),
  clarifyingQuestion: z.string().optional().describe(
    'A question to the user if the model is unsure about the food or its preparation, which should be answered in a subsequent call. If this is present, nutritional values might be null.'
  ),
});
export type NutriScannerOutput = z.infer<typeof NutriScannerOutputSchema>;

export async function scanMeal(input: NutriScannerInput): Promise<NutriScannerOutput> {
  return nutriScannerFlow(input);
}

const nutriScannerPrompt = ai.definePrompt({
  name: 'nutriScannerPrompt',
  input: { schema: NutriScannerInputSchema },
  output: { schema: NutriScannerOutputSchema },
  model: 'googleai/gemini-2.5-flash-image',
  prompt: `You are an expert nutritionist AI. Your task is to analyze a photo of food to identify it, estimate its portion size, and calculate its macronutrient breakdown.\n\nInstructions:\n1. Carefully examine the food in the image.\n2. Identify the primary food item(s) and provide a descriptive name.\n3. Estimate a reasonable portion size for the identified food.\n4. Calculate the estimated calories, protein (in grams), carbohydrates (in grams), and fat (in grams) for that estimated portion.\n\n{{#if clarifyingQuestionResponse}}\nThe user previously asked for clarification and responded with: '{{{clarifyingQuestionResponse}}}'. Use this information to re-evaluate and provide a confident nutritional breakdown. If you are still unsure, you may ask another clarifying question, but try to be as precise as possible now.\n{{/if}}\n\nIf you are highly confident in your identification and macro estimation based on the image (and any provided clarification), populate all the nutritional fields (calories, protein, carbs, fat) with numbers and leave \`clarifyingQuestion\` empty.\n\nIf, however, you are uncertain about the food item, its preparation (e.g., fried vs. grilled), or an accurate portion size, then set the nutritional fields (calories, protein, carbs, fat) to \`null\` and formulate a concise clarifying question for the user in the \`clarifyingQuestion\` field. Do not provide specific nutritional values if you are asking a clarifying question.\n\nPhoto: {{media url=photoDataUri}}`,
});

const nutriScannerFlow = ai.defineFlow(
  {
    name: 'nutriScannerFlow',
    inputSchema: NutriScannerInputSchema,
    outputSchema: NutriScannerOutputSchema,
  },
  async (input) => {
    const { output } = await nutriScannerPrompt(input);
    if (!output) {
      throw new Error('Failed to get output from nutriScannerPrompt');
    }
    return output;
  }
);
