export interface UserDetails {
  exists: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    stripeKey?: string;
    subscriptionId?: string;
    subscriptionStatus?: string;
    paymentIntentId?: string;
    subscriptionEndDate?: Date;
    invoicesSent: number;
    plan: string;
  };
}

export interface ProposalData {
  client_name: string;
  project_scope: string;
  timeline: string;
  budget: number;
  deliverables: string[];
}

export enum InvoiceStep {
  CREATE_PROPOSAL = 0,
  REVIEW_LINK = 1,
  CLIENT_DETAILS = 2,
  CREATE_BUSINESS_PROPOSAL = 3,
  CONFIRMATION = 4
} 


