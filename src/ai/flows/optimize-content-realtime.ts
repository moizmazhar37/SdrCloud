'use server';

/**
 * @fileOverview An AI agent that optimizes content in real-time based on prospect engagement.
 *
 * - optimizeContentRealTime - A function that handles the content optimization process.
 * - OptimizeContentRealTimeInput - The input type for the optimizeContentRealTime function.
 * - OptimizeContentRealTimeOutput - The return type for the optimizeContentRealTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeContentRealTimeInputSchema = z.object({
  prospectId: z.string().describe('The unique identifier of the prospect.'),
  engagementData: z.object({
    emailOpenRate: z.number().describe('The percentage of emails opened by the prospect.'),
    clickThroughRate: z.number().describe('The percentage of email links clicked by the prospect.'),
    smsResponseRate: z.number().describe('The percentage of SMS messages responded to by the prospect.'),
    voiceCallDuration: z.number().describe('The average duration of voice calls with the prospect in seconds.'),
    preferredChannel: z.string().describe("The prospect's preferred communication channel (email, SMS, voice)."),
    interactionHistory: z.array(z.string()).describe('List of recent interactions with the prospect.'),
  }).describe('Real-time engagement data for the prospect.'),
  currentMessage: z.string().describe('The current message being used for outreach.'),
  currentChannel: z.enum(['email', 'sms', 'voice']).describe('The channel the current message is intended for.'),
});
export type OptimizeContentRealTimeInput = z.infer<typeof OptimizeContentRealTimeInputSchema>;

const OptimizeContentRealTimeOutputSchema = z.object({
  optimizedMessage: z.string().describe('The optimized message content for the prospect.'),
  recommendedChannel: z.enum(['email', 'sms', 'voice']).describe('The recommended communication channel for the next interaction.'),
});
export type OptimizeContentRealTimeOutput = z.infer<typeof OptimizeContentRealTimeOutputSchema>;


const optimizeContentRealTimeFlow = ai.defineFlow(
  {
    name: 'optimizeContentRealTimeFlow',
    inputSchema: OptimizeContentRealTimeInputSchema,
    outputSchema: OptimizeContentRealTimeOutputSchema,
  },
  async input => {
    const prompt = `You are an expert AI Sales Assistant. Your task is to analyze a prospect's engagement data and a draft message to recommend an optimized message and communication channel.

    **Analysis of Prospect Engagement Data:**

    - **Prospect ID**: ${input.prospectId}
    - **Email Open Rate**: ${input.engagementData.emailOpenRate}%
    - **Click-Through Rate**: ${input.engagementData.clickThroughRate}%
    - **SMS Response Rate**: ${input.engagementData.smsResponseRate}%
    - **Average Call Duration**: ${input.engagementData.voiceCallDuration} seconds
    - **Preferred Channel**: ${input.engagementData.preferredChannel}
    - **Interaction History**:
        ${input.engagementData.interactionHistory.map(item => `- ${item}`).join('\n')}

    **Message to Optimize:**

    - **Current Channel**: ${input.currentChannel}
    - **Draft Message**:
        "${input.currentMessage}"

    **Your Task:**

    1.  **Recommend the Best Channel**: Based on the prospect's preferred channel and which channel has the highest engagement (opens, clicks, responses), recommend the single best channel ('email', 'sms', 'or 'voice') for the next interaction.
    2.  **Optimize the Message**: Rewrite the draft message to be more effective for the recommended channel. The message should be concise, personalized, and include a clear call-to-action. If the recommended channel is 'voice', the message should be a script for a voicemail.

    Return your response in the specified JSON format.`;

    const {output} = await ai.generate({
        model: 'googleai/gemini-2.5-flash-latest',
        prompt: prompt,
        output: {
            schema: OptimizeContentRealTimeOutputSchema,
        }
    });
    return output!;
  }
);


export async function optimizeContentRealTime(input: OptimizeContentRealTimeInput): Promise<OptimizeContentRealTimeOutput> {
  return optimizeContentRealTimeFlow(input);
}
