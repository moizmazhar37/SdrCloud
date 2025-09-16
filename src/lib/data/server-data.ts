// --- Server-side data functions ---

import type { LegalDocument } from '@/lib/types';
import legalData from '@/lib/data/cms/legal.json';

// This function can be safely called from Server Components and Server Actions.
export async function getLegalDocs(): Promise<LegalDocument[]> {
    // In a real app, this would fetch from a database.
    // For this mock, we read directly from the JSON file.
    return Promise.resolve(legalData.docs);
}
