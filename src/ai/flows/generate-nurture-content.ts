'use server';
/**
 * @fileOverview Generates personalized nurture email content (subject line and body) based on lead temperature.
 *
 * - generateNurtureContent - A function that generates nurture content for a lead.
 * - GenerateNurtureContentInput - The input type for the generateNurtureContent function.
 * - GenerateNurtureContentOutput - The return type for the generateNurtureContent function.
 */

import {ai} from '@/ai/ai-instance';
import {z} from 'genkit';

const GenerateNurtureContentInputSchema = z.object({
  leadName: z.string().describe('The name of the lead.'),
  leadEmail: z.string().describe('The email address of the lead.'),
  leadTemperature: z.enum(['hot', 'cold']).describe('The temperature of the lead (hot or cold).'),
  leadDetails: z.string().optional().describe('Other lead details.'),
});
export type GenerateNurtureContentInput = z.infer<typeof GenerateNurtureContentInputSchema>;

const GenerateNurtureContentOutputSchema = z.object({
  emailSubject: z.string().describe('The subject line of the nurture email.'),
  emailBody: z.string().describe('The body of the nurture email.'),
});
export type GenerateNurtureContentOutput = z.infer<typeof GenerateNurtureContentOutputSchema>;

export async function generateNurtureContent(input: GenerateNurtureContentInput): Promise<GenerateNurtureContentOutput> {
  return generateNurtureContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNurtureContentPrompt',
  input: {
    schema: z.object({
      leadName: z.string().describe('The name of the lead.'),
      leadEmail: z.string().describe('The email address of the lead.'),
      leadTemperature: z.enum(['hot', 'cold']).describe('The temperature of the lead (hot or cold).'),
      leadDetails: z.string().optional().describe('Other lead details.'),
    }),
  },
  output: {
    schema: z.object({
      emailSubject: z.string().describe('The subject line of the nurture email.'),
      emailBody: z.string().describe('The body of the nurture email.'),
    }),
  },
  prompt: `You are an AI assistant specialized in generating personalized nurture email content for leads in a CRM system.

  Based on the lead temperature (hot or cold), generate an engaging and effective email subject line and body.

  Lead Name: {{{leadName}}}
  Lead Email: {{{leadEmail}}}
  Lead Temperature: {{{leadTemperature}}}
  Lead Details: {{{leadDetails}}}

  Consider the following when generating the email content:
  - For hot leads, focus on immediate value and action, highlighting key benefits and offering a clear call to action.
  - For cold leads, focus on building trust and providing valuable information, with a softer call to action.

  Ensure the email subject is concise and attention-grabbing.
  Ensure the email body is well-written, personalized, and tailored to the lead's temperature.
  `,
});

const generateNurtureContentFlow = ai.defineFlow<
  typeof GenerateNurtureContentInputSchema,
  typeof GenerateNurtureContentOutputSchema
>(
  {
    name: 'generateNurtureContentFlow',
    inputSchema: GenerateNurtureContentInputSchema,
    outputSchema: GenerateNurtureContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
