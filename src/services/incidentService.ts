import { IncidentData } from '../types/incident';

// Temporary mock implementation. Replace with real API call when backend is ready.
export const getUserIncidents = async (userName: string): Promise<IncidentData[]> => {
  // TODO: Integrate with real API using fetch/axios.
  const mockIncidents: IncidentData[] = [];
  return mockIncidents;
};
