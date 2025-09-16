'use server';
/**
 * @fileOverview An AI agent that summarizes a prospect's activity and provides advice.
 *
 * - summarizeProspectActivity - A function that handles the summary process.
 * - SummarizeProspectActivityInput - The input type for the summarizeProspectActivity function.
 * - SummarizeProspectActivityOutput - The return type for the summarizeProspectActivity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeProspectActivityInputSchema = z.object({
  prospectId: z.string().describe('The unique identifier of the prospect.'),
  prospectName: z.string().describe("The name of the prospect."),
  interactionHistory: z.array(z.string()).describe('A list of all interactions with the prospect.'),
});
export type SummarizeProspectActivityInput = z.infer<typeof SummarizeProspectActivityInputSchema>;

const SummarizeProspectActivityOutputSchema = z.object({
  summary: z.string().describe("A brief, one to two sentence summary of the prospect's engagement and current status, followed by a short, actionable piece of advice for the sales representative on the next best step."),
});
export type SummarizeProspectActivityOutput = z.infer<typeof SummarizeProspectActivityOutputSchema>;

const summarizeProspectActivityFlow = ai.defineFlow(
  {
    name: 'summarizeProspectActivityFlow',
    inputSchema: SummarizeProspectActivityInputSchema,
    outputSchema: SummarizeProspectActivityOutputSchema,
  },
  async input => {
    if (!input.interactionHistory || input.interactionHistory.length === 0) {
        return {
            summary: `${input.prospectName} is a new prospect with no prior interactions. The next best step is to send an initial outreach email to introduce our services.`
        };
    }
    
    try {
        const prompt = `You are an expert AI Sales Assistant. Your role is to analyze a prospect's interaction history and provide a clear, concise summary and actionable advice for a sales representative.

        The sales representative needs to quickly understand the current situation with the prospect named ${input.prospectName}.
    
        Analyze the following interaction history:
        ${input.interactionHistory.map(item => `- ${item}`).join('\n')}
    
        **Summary**: In one or two sentences, summarize the key events and the prospect's current stage of engagement. Then, provide a single, actionable recommendation for the sales representative's next step. Combine these into a single response.
        `;

        const {output} = await ai.generate({
            model: 'googleai/gemini-2.5-flash-latest',
            prompt: prompt,
            output: {
                schema: SummarizeProspectActivityOutputSchema,
            }
        });
        return output!;
    } catch(e: any) {
        throw new Error(`Error summarizing activity: ${e.message}`);
    }
  }
);


export async function summarizeProspectActivity(input: SummarizeProspectActivityInput): Promise<SummarizeProspectActivityOutput> {
  return summarizeProspectActivityFlow(input);
}
