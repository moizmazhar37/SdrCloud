'use server';

/**
 * @fileOverview Generates personalized messages for prospects based on their profile and interaction history.
 *
 * - generatePersonalizedMessages - A function that generates personalized messages.
 * - GeneratePersonalizedMessagesInput - The input type for the generatePersonalizedMessages function.
 * - GeneratePersonalizedMessagesOutput - The return type for the generatePersonalizedMessages function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedMessagesInputSchema = z.object({
  prospectProfile: z.string().describe('The profile of the prospect, including their name, job title, and company.'),
  interactionHistory: z.string().describe('The interaction history of the prospect, including previous emails, SMS messages, and voice calls.'),
  campaignGoals: z.string().describe('The goals of the campaign, including the desired outcome and call to action.'),
  messageType: z.enum(['email', 'sms', 'voice']).describe('The type of message to generate.'),
});
export type GeneratePersonalizedMessagesInput = z.infer<typeof GeneratePersonalizedMessagesInputSchema>;

const GeneratePersonalizedMessagesOutputSchema = z.object({
  message: z.string().describe('The personalized message for the prospect.'),
});
export type GeneratePersonalizedMessagesOutput = z.infer<typeof GeneratePersonalizedMessagesOutputSchema>;

const generatePersonalizedMessagesFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedMessagesFlow',
    inputSchema: GeneratePersonalizedMessagesInputSchema,
    outputSchema: GeneratePersonalizedMessagesOutputSchema,
  },
  async input => {
    const prompt = `You are an AI-powered sales assistant that generates personalized messages for prospects.

        Based on the prospect's profile, interaction history, and campaign goals, generate a personalized message of type ${input.messageType} that is tailored to the prospect and will increase engagement.
    
        If the messageType is 'voice', the output should be a script for a voicemail.
    
        Prospect Profile: ${input.prospectProfile}
        Interaction History: ${input.interactionHistory}
        Campaign Goals: ${input.campaignGoals}
    
        Personalized Message:`;

    const {output} = await ai.generate({
        model: 'googleai/gemini-2.5-flash-latest',
        prompt: prompt,
        output: {
            schema: GeneratePersonalizedMessagesOutputSchema,
        }
    });
    return output!;
  }
);


export async function generatePersonalizedMessages(input: GeneratePersonalizedMessagesInput): Promise<GeneratePersonalizedMessagesOutput> {
  return generatePersonalizedMessagesFlow(input);
}
