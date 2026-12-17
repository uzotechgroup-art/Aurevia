import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { rpc } from '@/lib/api';
import FormField from '@/components/forms/FormField';
const schema = z.object({ body: z.string().trim().min(10, 'Write at least 10 characters.').max(2000) });
interface CustomerNoteFormProps { userId: string }
export default function CustomerNoteForm({ userId }: CustomerNoteFormProps) {
 const client = useQueryClient();
 const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
 const mutation = useMutation({ mutationFn: (value: z.infer<typeof schema>) => rpc('add_customer_note', { p_user: userId, p_body: value.body }), onSuccess: () => { reset(); void client.invalidateQueries({ queryKey: ['customer-detail', userId] }); toast.success('Internal note saved with an audit record.'); }, onError: (error: Error) => toast.error(error.message) });
 return <form onSubmit={handleSubmit(value => mutation.mutate(value))} className="mt-6 space-y-4"><FormField id="internal-note" label="New internal note" error={errors.body?.message}><textarea id="internal-note" rows={4} className="field" aria-invalid={!!errors.body} {...register('body')} /></FormField><p className="text-sm text-muted">Staff-only, immutable record. Do not include passwords, card details, or identity documents.</p><button className="button-primary" disabled={mutation.isPending}>{mutation.isPending ? 'Saving note…' : 'Save internal note'}</button></form>;
}
