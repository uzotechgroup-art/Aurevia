import type { ReactNode } from 'react';
interface QueryStateProps { loading?: boolean; error?: Error | null; children?: ReactNode }
export default function QueryState({ loading, error, children }: QueryStateProps) {
 if (loading) return <div role="status" className="rounded border border-line bg-paper p-8 text-muted">Loading secure records…</div>;
 if (error) return <div role="alert" className="rounded border border-danger/30 bg-paper p-6"><h2 className="font-semibold text-danger">Unable to load records</h2><p className="mt-2 text-muted">{error.message}</p><p className="mt-2 text-sm">Check your connection and refresh the page.</p></div>;
 return <>{children}</>;
}
