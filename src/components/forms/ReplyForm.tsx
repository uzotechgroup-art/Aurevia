import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { replySupportTicket } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import FormField from '@/components/forms/FormField';

const schema = z.object({
  body: z.string().trim().min(1, 'Write a message.').max(4000),
});

interface ReplyFormProps {
  ticketId: string;
  closed: boolean;
  staff?: boolean;
}

export default function ReplyForm({ ticketId, closed, staff = false }: ReplyFormProps) {
  const { user } = useAuth();
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: (v: z.infer<typeof schema>) =>
      replySupportTicket({
        ticketId,
        senderId: staff ? 'staff_admin_officer' : user!.id,
        body: v.body,
      }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['messages', ticketId] });
      reset();
      toast.success(staff ? 'Official response sent to client.' : 'Reply sent to support.');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <form
      onSubmit={handleSubmit((v) => mutation.mutate(v))}
      className="mt-6 space-y-4 border-t border-line pt-5"
    >
      <FormField
        id="reply"
        label={closed ? 'Conversation resolved' : staff ? 'Official Support Response' : 'Write a reply'}
        error={errors.body?.message}
      >
        <textarea
          id="reply"
          disabled={closed}
          className="field"
          rows={3}
          placeholder={
            closed
              ? 'This ticket has been marked as resolved.'
              : staff
              ? 'Enter official bank response for the client...'
              : 'Type your follow-up message...'
          }
          {...register('body')}
        />
      </FormField>

      <button disabled={closed || mutation.isPending} className="button-primary">
        {mutation.isPending ? 'Sending…' : staff ? 'Send Official Response' : 'Send Reply'}
      </button>
    </form>
  );
}
