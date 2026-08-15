export type InvoiceStatus = 'draft' | 'pending' | 'paid' | 'overdue';

export interface Client {
  id: string;
  user_id: string;
  name: string;
  contact_person: string;
  email: string;
  address?: string | null;
  created_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Invoice {
  id: string;
  user_id: string;
  client_id?: string | null;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  status: InvoiceStatus;
  subtotal: number;
  tax_rate: number;
  total: number;
  notes?: string | null;
  created_at: string;
  // Included when joining relations in queries
  clients?: Client | null;
  invoice_items?: InvoiceItem[];
}

export interface Template {
  id: string;
  user_id: string;
  name: string;
  configuration: Record<string, unknown>;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}