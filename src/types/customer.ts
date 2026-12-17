import type { Account, Application, ApplicationEvent, CustomerProfile, Transaction } from '@/types/banking';
export interface CustomerNote { id: string; user_id: string; actor_id: string; body: string; created_at: string }
export interface CustomerDetail {
 profile: CustomerProfile & { email: string };
 application: Application | null;
 accounts: Account[];
 events: ApplicationEvent[];
 notes: CustomerNote[];
 transactions: Transaction[];
}
