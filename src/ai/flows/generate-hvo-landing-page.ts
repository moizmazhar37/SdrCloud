'use server';
/**
 * @fileOverview Generates a personalized High-Value Offer (HVO) landing page for a prospect.
 *
 * - generateHvoLandingPage - A function that generates the HTML content for a personalized landing page.
 * - GenerateHvoLandingPageInput - The input type for the generateHvoLandingPage function.
 * - GenerateHvoLandingPageOutput - The return type for the generateHvoLandingPage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHvoLandingPageInputSchema = z.object({
  prospectName: z.string().describe('The name of the prospect.'),
  prospectCompany: z.string().describe('The company the prospect works for.'),
  prospectTitle: z.string().describe('The job title of the prospect.'),
  campaignGoal: z.string().describe('The primary goal of the campaign (e.g., Book a Demo).'),
  companyName: z.string().describe('The name of the company running the campaign.'),
});
export type GenerateHvoLandingPageInput = z.infer<typeof GenerateHvoLandingPageInputSchema>;

const GenerateHvoLandingPageOutputSchema = z.object({
  htmlContent: z.string().describe('The full HTML content for the personalized landing page.'),
});
export type GenerateHvoLandingPageOutput = z.infer<typeof GenerateHvoLandingPageOutputSchema>;

export async function generateHvoLandingPage(input: GenerateHvoLandingPageInput): Promise<GenerateHvoLandingPageOutput> {
  return generateHvoLandingPageFlow(input);
}

const generateHvoLandingPageFlow = ai.defineFlow(
  {
    name: 'generateHvoLandingPageFlow',
    inputSchema: GenerateHvoLandingPageInputSchema,
    outputSchema: GenerateHvoLandingPageOutputSchema,
  },
  async (input) => {
    const {output} = await ai.generate({
        model: 'googleai/gemini-2.5-flash-latest',
        prompt: `
            You are an expert web developer and marketer. Your task is to generate the complete HTML for a personalized High-Value Offer (HVO) landing page.
            The page should be visually appealing, modern, and professional, using inline Tailwind CSS classes for styling. Do not include any external stylesheets or script tags.
            The page should be a single HTML file.

            Use the following information to personalize the page:
            - Prospect's Name: ${input.prospectName}
            - Prospect's Company: ${input.prospectCompany}
            - Prospect's Title: ${input.prospectTitle}
            - Your Company's Name: ${input.companyName}
            - Campaign Goal: ${input.campaignGoal}

            **Page Structure Requirements:**
            1.  **Hero Section:**
                - A welcoming headline that personally addresses the prospect (e.g., "Hi, ${input.prospectName}!").
                - A sub-headline that connects your product to their company (e.g., "A new way for ${input.prospectCompany} to achieve...").
                - A clear call-to-action button related to the campaign goal (e.g., "Book Your Demo").
            2.  **Value Proposition Section:**
                - A section that clearly explains the benefit for them. Title could be something like "How ${input.companyName} helps teams at companies like ${input.prospectCompany}".
                - 2-3 key benefit points with icons.
            3.  **Personalized Video Section (Placeholder):**
                - A section with a placeholder for a personalized video. It should look like a video player. Use a placeholder image from placehold.co.
                - A headline like "A special message for you, ${input.prospectName}".
            4.  **Final Call-to-Action:**
                - A final, compelling CTA to encourage the prospect to take action.

            **Styling Guidelines:**
            - Use Tailwind CSS classes directly in the HTML elements.
            - Use a color palette with a primary color of Slate Blue, a light gray background, and a warm orange accent.
            - Ensure the design is clean, with plenty of whitespace.
            - The entire output must be a single block of valid HTML code.
        `,
        output: {
            schema: GenerateHvoLandingPageOutputSchema,
        }
    });
    return output!;
  }
);
