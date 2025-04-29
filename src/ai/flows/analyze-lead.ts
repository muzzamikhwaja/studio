'use server';

/**
 * @fileOverview A lead analysis AI agent.
 *
 * - analyzeLead - A function that handles the lead analysis process.
 * - AnalyzeLeadInput - The input type for the analyzeLead function.
 * - AnalyzeLeadOutput - The return type for the analyzeLead function.
 */

import {ai} from '@/ai/ai-instance';
import {z} from 'genkit';
import {Lead} from '@/services/crm';

const AnalyzeLeadInputSchema = z.object({
  lead: z.object({
    id: z.string().describe('The unique identifier of the lead.'),
    name: z.string().describe('The name of the lead.'),
    email: z.string().describe('The email address of the lead.'),
    [z.literal('key')]: z.any().optional(),
  }).describe('The lead object from the CRM.'),
});
export type AnalyzeLeadInput = z.infer<typeof AnalyzeLeadInputSchema>;

const AnalyzeLeadOutputSchema = z.object({
  temperature: z.enum(['hot', 'cold']).describe('The temperature of the lead.'),
  reason: z.string().describe('The reason for the lead temperature classification.'),
});
export type AnalyzeLeadOutput = z.infer<typeof AnalyzeLeadOutputSchema>;

export async function analyzeLead(input: AnalyzeLeadInput): Promise<AnalyzeLeadOutput> {
  return analyzeLeadFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeLeadPrompt',
  input: {
    schema: z.object({
      lead: z.object({
        id: z.string().describe('The unique identifier of the lead.'),
        name: z.string().describe('The name of the lead.'),
        email: z.string().describe('The email address of the lead.'),
        [z.literal('key')]: z.any().optional(),
      }).describe('The lead object from the CRM.'),
    }),
  },
  output: {
    schema: z.object({
      temperature: z.enum(['hot', 'cold']).describe('The temperature of the lead.'),
      reason: z.string().describe('The reason for the lead temperature classification.'),
    }),
  },
  prompt: `You are an expert sales analyst. Analyze the lead data provided and classify the lead as either \"hot\" or \"cold\". Provide a brief reason for your classification.\n\nLead Data:\nName: {{{lead.name}}}\nEmail: {{{lead.email}}}\nOther Details: {{{stringify lead}}}\n\nClassification:`, // Using stringify helper to include all lead details
  helpers: {
    stringify: (lead: Lead) => JSON.stringify(lead, null, 2),
  },
});

const analyzeLeadFlow = ai.defineFlow<
  typeof AnalyzeLeadInputSchema,
  typeof AnalyzeLeadOutputSchema
>({
  name: 'analyzeLeadFlow',
  inputSchema: AnalyzeLeadInputSchema,
  outputSchema: AnalyzeLeadOutputSchema,
}, async input => {
  const {output} = await prompt(input);
  return output!;
});
