'use server';
/**
 * @fileOverview An AI fitness coach flow that analyzes user data and provides personalized recommendations.
 *
 * - getCoachingRecommendation - A function that handles the AI coaching recommendation process.
 * - CoachingRecommendationInput - The input type for the getCoachingRecommendation function.
 * - CoachingRecommendationOutput - The return type for the getCoachingRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CoachingRecommendationInputSchema = z.object({
  userGoal: z
    .enum(['fat loss', 'muscle gain', 'fitness'])
    .describe('The user\'s primary fitness goal.'),
  loggedFoodSummary: z
    .string()
    .describe(
      'A summary of the user\'s logged food and nutrition data (e.g., "Ate 2000 calories, 150g protein, 200g carbs, 60g fat. Mostly chicken and rice.").'
    ),
  workoutSummary: z
    .string()
    .describe(
      'A summary of the user\'s recent workout data (e.g., "Completed 3 strength training sessions this week, focused on upper body. Lifts are improving slowly.").'
    ),
  sleepSummary: z
    .string()
    .describe(
      'A summary of the user\'s recent sleep data (e.g., "Averaging 6 hours of sleep per night, often interrupted.").'
    ),
  progressSummary: z
    .string()
    .describe(
      'A summary of the user\'s recent progress towards their goal (e.g., "Weight has plateaued for 2 weeks, no visible muscle gain.").'
    ),
});
export type CoachingRecommendationInput = z.infer<
  typeof CoachingRecommendationInputSchema
>;

const CoachingRecommendationOutputSchema = z.object({
  recommendation: z
    .string()
    .describe('A comprehensive, personalized fitness recommendation or advice.'),
  actionableTips: z
    .array(z.string())
    .describe(
      'A list of specific, actionable tips for the user (e.g., "Increase protein intake by 20g", "Add 15 minutes of cardio", "Aim for 7-8 hours of sleep").'
    ),
  reasoning: z
    .string()
    .describe(
      'The reasoning behind the given recommendation, based on the provided data and user goal.'
    ),
});
export type CoachingRecommendationOutput = z.infer<
  typeof CoachingRecommendationOutputSchema
>;

export async function getCoachingRecommendation(
  input: CoachingRecommendationInput
): Promise<CoachingRecommendationOutput> {
  return coachingRecommendationFlow(input);
}

const coachingRecommendationPrompt = ai.definePrompt({
  name: 'coachingRecommendationPrompt',
  input: {schema: CoachingRecommendationInputSchema},
  output: {schema: CoachingRecommendationOutputSchema},
  prompt: `You are an intelligent, personalized fitness coach named Nutri AI. Your goal is to analyze the user's data and provide actionable advice to help them achieve their fitness goal.

Here is the user's current data:

User's Primary Goal: {{{userGoal}}}
Logged Food Summary: {{{loggedFoodSummary}}}
Workout Summary: {{{workoutSummary}}}
Sleep Summary: {{{sleepSummary}}}
Progress Summary: {{{progressSummary}}}

Based on this information, provide a personalized recommendation.
Your advice should be encouraging, specific, and actionable. Focus on guiding the user towards their goal while considering their current status in nutrition, exercise, sleep, and progress.

Consider aspects like:
- Adjusting nutrition (e.g., protein, carbs, fat intake, overall calories).
- Modifying workout routine (e.g., type of exercise, intensity, rest days).
- Improving sleep habits.
- General recovery and well-being.

Your response must be in the following JSON format:
{{jsonSchema CoachingRecommendationOutputSchema}}
`,
});

const coachingRecommendationFlow = ai.defineFlow(
  {
    name: 'coachingRecommendationFlow',
    inputSchema: CoachingRecommendationInputSchema,
    outputSchema: CoachingRecommendationOutputSchema,
  },
  async input => {
    const {output} = await coachingRecommendationPrompt(input);
    return output!;
  }
);
