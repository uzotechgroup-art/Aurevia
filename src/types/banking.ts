export interface AuthUser { id: string; email: string; username: string }
export interface CustomerProfile { user_id: string; full_name: string; phone: string; created_at: string }
export interface Application { id: string; user_id: string; account_type: string; status: string; kyc_status: string; kyc_provider: string | null; created_at: string }
export interface Account { id: string; user_id?: string; account_number: string; account_type: string; currency: string; status: string; ledger_minor: number; available_minor: number; pending_deposits_minor: number; pending_outgoing_minor: number }
export interface Transaction { id: string; account_id: string; reference: string; kind: string; description: string; currency: string; debit_minor: number; credit_minor: number; balance_minor: number; created_at: string }
export interface Beneficiary { id: string; name: string; destination: string; currency: string; bank_name: string; verified: boolean; created_at: string }
export interface Operation { id: string; user_id: string; kind: string; amount_minor: number; currency: string; status: string; description: string; payment_reference: string | null; created_at: string }
export interface Notification { id: string; user_id: string; title: string; body: string; read_at: string | null; created_at: string }
export interface Ticket { id: string; user_id: string; subject: string; category: string; status: string; priority: string; assigned_to: string | null; created_at: string }
export interface Message { id: string; ticket_id: string; sender_id: string; body: string; created_at: string }
export interface AuditEvent { id: string; actor_id: string; action: string; entity_type: string; entity_id: string | null; detail: Record<string, unknown>; created_at: string }
export interface ApplicationEvent { id: string; application_id: string; action: string; comment: string; created_at: string }
export interface SecurityEvent { id: string; event: string; device: string; created_at: string }
export interface Configuration { key: string; enabled: boolean; public_details: Record<string, unknown> }
