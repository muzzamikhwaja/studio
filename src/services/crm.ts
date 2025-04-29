/**
 * Represents a lead in the CRM.
 */
export interface Lead {
  /**
   * The unique identifier of the lead.
   */
  id: string;
  /**
   * The name of the lead.
   */
  name: string;
  /**
   * The email address of the lead.
   */
  email: string;
   /**
   * The company the lead works for (optional).
   */
  company?: string;
  /**
   * How the lead was acquired (optional).
   */
  source?: string;
  /**
   * Other lead details.
   */
  [key: string]: any;
}

/**
 * Asynchronously retrieves leads from the CRM.
 *
 * @returns A promise that resolves to an array of Lead objects.
 */
export async function getLeads(): Promise<Lead[]> {
  // TODO: Implement this by calling your CRM API.

  return [
    {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      company: 'Example Corp',
      source: 'Website Form', // Added source for demonstration
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      company: 'Another Corp',
    },
      {
      id: '3',
      name: 'Alex Johnson',
      email: 'alex.j@sample.net',
      source: 'Referral',
    },
     {
      id: '4',
      name: 'Sarah Connor',
      email: 's.connor@cyberdyne.io',
      company: 'Cyberdyne Systems',
      lastInteraction: '2024-07-15',
    },
  ];
}

/**
 * Asynchronously updates a lead in the CRM.
 *
 * @param lead The lead to update.
 * @returns A promise that resolves when the lead is successfully updated.
 */
export async function updateLead(lead: Lead): Promise<void> {
  // TODO: Implement this by calling your CRM API.
  console.log(`Updated lead ${lead.id} in CRM`);
}
