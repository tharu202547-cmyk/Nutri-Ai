'use server';
/**
 * @fileOverview A Genkit flow for real-time repetition counting and form tracking during bodyweight exercises.
 *
 * - trackRepAndForm - A function that processes a single video frame to count repetitions and provide form feedback.
 * - RepAndFormTrackingInput - The input type for the trackRepAndForm function.
 * - RepAndFormTrackingOutput - The return type for the trackRepAndForm function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RepAndFormTrackingInputSchema = z.object({
  exerciseType: z
    .enum(['push-ups', 'squats', 'plank', 'burpees', 'lunges', 'sit-ups'])
    .describe('The type of bodyweight exercise being performed.'),
  frameDataUri: z
    .string()
    .describe(
      "A single video frame from the user's camera, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  currentClientRepCount: z
    .number()
    .describe(
      'The current repetition count maintained by the client, to help the AI contextualize progress.'
    ),
  currentClientFormFeedback: z
    .string()
    .optional()
    .describe('Any previous form feedback from the AI, to maintain continuity.'),
});
export type RepAndFormTrackingInput = z.infer<
  typeof RepAndFormTrackingInputSchema
>;

const RepAndFormTrackingOutputSchema = z.object({
  recognizedExercise: z
    .string()
    .describe('The exercise recognized from the provided frame.'),
  repCountIncrement: z
    .number()
    .min(0)
    .max(1)
    .describe('Number of repetitions detected in this frame (0 or 1). Client should aggregate this value.'),
  formFeedback: z
    .string()
    .describe(
      'Detailed, actionable feedback on the user\u0027s form based on the current frame.'
    ),
  isGoodForm: z
    .boolean()
    .describe('True if the user\u0027s form in the current frame is considered good, false otherwise.'),
  formWarnings: z
    .array(z.string())
    .describe('Specific warnings or suggestions for immediate form correction.'),
});
export type RepAndFormTrackingOutput = z.infer<
  typeof RepAndFormTrackingOutputSchema
>;

export async function trackRepAndForm(
  input: RepAndFormTrackingInput
): Promise<RepAndFormTrackingOutput> {
  return repAndFormTrackingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'repAndFormTrackingPrompt',
  input: {schema: RepAndFormTrackingInputSchema},
  output: {schema: RepAndFormTrackingOutputSchema},
  model: 'googleai/gemini-2.5-flash-image',
  prompt: `You are an expert fitness coach and a highly accurate AI vision system for exercise form analysis.
Your task is to analyze the provided video frame of a user performing a bodyweight exercise and provide real-time feedback.
Focus on identifying the current stage of the exercise (e.g., top, bottom, descending, ascending) and provide precise form correction or encouragement.

Given the user intends to perform a '{{exerciseType}}' exercise, carefully analyze the image. Determine:
1. The actual exercise being performed in the image.
2. If a repetition was just completed (increment 'repCountIncrement' if a full and proper rep just finished). This should be 0 or 1.
3. Detailed, actionable feedback on the user's form based on the current frame.
4. Whether the overall form in this frame is good.
5. Any specific warnings or suggestions for immediate form correction.

Try to be concise and direct in your feedback.

Current client rep count: {{currentClientRepCount}}
Previous AI feedback: {{currentClientFormFeedback}}

Analyze this frame:
{{media url=frameDataUri}}`,
});

const repAndFormTrackingFlow = ai.defineFlow(
  {
    name: 'repAndFormTrackingFlow',
    inputSchema: RepAndFormTrackingInputSchema,
    outputSchema: RepAndFormTrackingOutputSchema,
  },
  async (input) => {
    // Correctly call the prompt object defined above
    const {output} = await prompt(input);
    return output!;
  }
);
