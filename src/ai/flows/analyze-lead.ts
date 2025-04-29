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
import type { Lead } from '@/services/crm'; // Import Lead type

// Define the structure of a single lead more flexibly for Zod validation
const LeadSchema = z.object({
    id: z.string().describe('The unique identifier of the lead.'),
    name: z.string().describe('The name of the lead.'),
    email: z.string().describe('The email address of the lead.'),
  }).catchall(z.any()); // Allow any other properties

const AnalyzeLeadInputSchema = z.object({
  lead: LeadSchema.describe('The lead object from the CRM.'),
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

// Define the schema for the prompt input, including the stringified details
const PromptInputSchema = z.object({
    lead: LeadSchema,
    leadDetailsString: z.string().describe('A JSON string representation of the full lead object.')
});


const prompt = ai.definePrompt({
  name: 'analyzeLeadPrompt',
  input: {
    schema: PromptInputSchema, // Use the updated schema
  },
  output: {
    schema: AnalyzeLeadOutputSchema, // Output schema remains the same
  },
  prompt: `You are an expert sales analyst. Analyze the lead data provided and classify the lead as either "hot" or "cold". Provide a brief reason for your classification.

Lead Data:
Name: {{{lead.name}}}
Email: {{{lead.email}}}
Other Details:
{{{leadDetailsString}}}

Classification:`,
});

const analyzeLeadFlow = ai.defineFlow<
  typeof AnalyzeLeadInputSchema, // Flow still accepts the original input
  typeof AnalyzeLeadOutputSchema
>({
  name: 'analyzeLeadFlow',
  inputSchema: AnalyzeLeadInputSchema,
  outputSchema: AnalyzeLeadOutputSchema,
}, async input => {
  // Stringify the lead details here before passing to the prompt
  const leadDetailsString = JSON.stringify(input.lead, null, 2);

  // Call the prompt with the original lead and the stringified details
  const {output} = await prompt({
      lead: input.lead,
      leadDetailsString: leadDetailsString
  });
  return output!;
});
