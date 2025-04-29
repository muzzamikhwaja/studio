'use server';
/**
 * @fileOverview Generates a call script for contacting hot leads.
 *
 * - generateCallScript - A function that generates a call script for a hot lead.
 * - CallHotLeadInput - The input type for the generateCallScript function.
 * - CallHotLeadOutput - The return type for the generateCallScript function.
 */

import {ai} from '@/ai/ai-instance';
import {z} from 'genkit';

const CallHotLeadInputSchema = z.object({
  leadName: z.string().describe('The name of the hot lead.'),
  leadEmail: z.string().describe('The email address of the hot lead.'),
  company: z.string().optional().describe('The company the lead works for, if known.'),
  analysisReason: z.string().describe('The reason why the lead was classified as hot.'),
  leadDetails: z.string().optional().describe('Other lead details as a JSON string.'),
});
export type CallHotLeadInput = z.infer<typeof CallHotLeadInputSchema>;

const CallScriptSchema = z.object({
    opening: z.string().describe("The opening line(s) for the call, including greeting the lead by name."),
    keyPoints: z.array(z.string()).describe("Key talking points to cover during the call, focusing on the reason the lead is hot and potential solutions."),
    questionsToAsk: z.array(z.string()).describe("Relevant questions to ask the lead to understand their needs better."),
    closing: z.string().describe("The closing remarks, including next steps or a call to action."),
});

const CallHotLeadOutputSchema = z.object({
  callScript: CallScriptSchema.describe('The generated call script with different sections.'),
});
export type CallHotLeadOutput = z.infer<typeof CallHotLeadOutputSchema>;

export async function generateCallScript(input: CallHotLeadInput): Promise<CallHotLeadOutput> {
  return callHotLeadFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCallScriptPrompt',
  input: {
    schema: CallHotLeadInputSchema,
  },
  output: {
    schema: CallHotLeadOutputSchema,
  },
  prompt: `You are an expert sales assistant tasked with creating a concise and effective call script for a sales representative contacting a "hot" lead.

Lead Information:
Name: {{{leadName}}}
Email: {{{leadEmail}}}
{{#if company}}Company: {{{company}}}{{/if}}
Reason Classified as Hot: {{{analysisReason}}}
{{#if leadDetails}}Other Details: {{{leadDetails}}}{{/if}}

Generate a call script with the following sections:
1.  **Opening:** Start with a polite greeting, mentioning the lead's name. Briefly state the reason for the call, referencing why they are considered a 'hot' lead based on the analysis.
2.  **Key Points:** Outline 2-3 key talking points that directly address the likely needs or interests suggested by the 'hot' classification. Highlight the value proposition relevant to them.
3.  **Questions to Ask:** Provide 2-3 open-ended questions to uncover more about the lead's specific situation, challenges, and goals.
4.  **Closing:** Suggest a clear next step, like scheduling a follow-up meeting, sending more information, or offering a demo. End politely.

Keep the script natural-sounding and focused. Provide the output in the specified JSON format with sections for opening, keyPoints, questionsToAsk, and closing.
`,
});

const callHotLeadFlow = ai.defineFlow<
  typeof CallHotLeadInputSchema,
  typeof CallHotLeadOutputSchema
>(
  {
    name: 'callHotLeadFlow',
    inputSchema: CallHotLeadInputSchema,
    outputSchema: CallHotLeadOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    // Ensure the output structure is correct, especially the arrays within callScript
    if (!output?.callScript?.keyPoints) {
      output!.callScript.keyPoints = [];
    }
    if (!output?.callScript?.questionsToAsk) {
      output!.callScript.questionsToAsk = [];
    }
    return output!;
  }
);
