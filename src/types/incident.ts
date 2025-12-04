/**
 * Incident-related type definitions
 */

export interface IncidentSubmission {
  category: string;
  subcategory: string;
  description?: string;
  location?: string;
  reportedBy?: string;
  severity?: 'Low' | 'Medium' | 'High' | 'Critical';
  injuryType?: string;
  images?: string[];
  timestamp?: string;
}

export interface IncidentData extends IncidentSubmission {
  ticketId: string;
  id?: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  createdAt: string;
  updatedAt?: string;
  notes?: IncidentNote[];
  tags: string[];
}

export interface IncidentNote {
  text: string;
  author: string;
  timestamp: string;
}

export interface IncidentStatistics {
  total: number;
  byCategory: { [key: string]: number };
  bySeverity: { [key: string]: number };
  byStatus: { [key: string]: number };
}
