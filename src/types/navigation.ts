export type RootStackParamList = {
  Home: undefined;
  IncidentCategory: undefined;
  Subcategory: { categoryId: string };
  IncidentSubmission: { categoryId?: string };
  IncidentDetail: { ticketId: string };
  IncidentList: undefined;
  Confirmation: undefined;
  TicketForm: { categoryId: string; subcategory: string };
  TicketSuccess: { ticketId: string; subcategory: string };
};