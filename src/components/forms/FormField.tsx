import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
interface FormFieldProps { label: string; id: string; error?: string; children: ReactNode }
export default function FormField({ label, id, error, children }: FormFieldProps) {
 return <div><label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>{children}{error && <p id={`${id}-error`} role="alert" className="mt-2 flex items-center gap-2 text-sm text-danger"><CircleAlert size={16}/>{error}</p>}</div>;
}
