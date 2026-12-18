import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ShieldCheck, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getTicketMessages, updateSupportTicket } from '@/hooks/useBanking';
import type { Ticket } from '@/types/banking';
import { dateTime } from '@/lib/format';
import ReplyForm from '@/components/forms/ReplyForm';
import QueryState from '@/components/features/QueryState';

interface ConversationProps {
  ticket: Ticket;
  staff?: boolean;
  readOnly?: boolean;
}

export default function Conversation({
  ticket,
  staff = false,
  readOnly = false,
}: ConversationProps) {
  const { user } = useAuth();
  const client = useQueryClient();

  const query = useQuery({
    queryKey: ['messages', ticket.id, user?.id],
    queryFn: () => getTicketMessages(ticket.id),
    refetchInterval: 3000,
  });

  const manage = useMutation({
    mutationFn: (values: { status: string; priority: string }) =>
      updateSupportTicket({
        ticketId: ticket.id,
        status: values.status,
        priority: values.priority,
      }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['support_tickets'] });
      toast.success('Ticket status updated.');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section className="rounded-xl border border-line bg-paper p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <h2 className="text-xl font-semibold text-ink">{ticket.subject}</h2>
          <p className="mt-1 text-xs text-muted">
            {ticket.category} · Opened {dateTime(ticket.created_at)}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
            ticket.status === 'open'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-gray-200 text-gray-700'
          }`}
        >
          {ticket.status} · {ticket.priority} priority
        </span>
      </div>

      {staff && (
        <div className="mt-4 flex flex-wrap gap-3 border-b border-line pb-4">
          <button
            className="button-secondary text-xs"
            disabled={manage.isPending}
            onClick={() =>
              manage.mutate({
                status: ticket.status === 'open' ? 'resolved' : 'open',
                priority: ticket.priority,
              })
            }
          >
            {ticket.status === 'open' ? 'Mark as Resolved' : 'Reopen Ticket'}
          </button>

          <button
            className="button-secondary text-xs"
            disabled={manage.isPending}
            onClick={() =>
              manage.mutate({
                status: ticket.status,
                priority: ticket.priority === 'high' ? 'normal' : 'high',
              })
            }
          >
            {ticket.priority === 'high' ? 'Set Normal Priority' : 'Escalate to High Priority'}
          </button>
        </div>
      )}

      <QueryState loading={query.isPending} error={query.error}>
        <div
          aria-live="polite"
          className="mt-5 max-h-[480px] space-y-4 overflow-y-auto pr-1"
        >
          {query.data?.map((message) => {
            const isStaffMessage = message.sender_id === 'staff_admin_officer' || message.sender_id !== ticket.user_id;
            const isMine = staff ? isStaffMessage : !isStaffMessage;

            return (
              <article
                key={message.id}
                className={`max-w-[85%] rounded-xl p-4 shadow-sm ${
                  isMine
                    ? 'ml-auto bg-[#1B4D2E] text-white'
                    : 'border border-line bg-cream text-ink'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold opacity-90">
                  {isStaffMessage ? <ShieldCheck size={14} /> : <User size={14} />}
                  <span>
                    {isStaffMessage
                      ? 'Aurevia Private Client Desk'
                      : staff
                      ? 'Client'
                      : 'You'}
                  </span>
                </div>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {message.body}
                </p>

                <time className="mt-2 block text-[11px] opacity-75">
                  {dateTime(message.created_at)}
                </time>
              </article>
            );
          })}
        </div>
      </QueryState>

      <ReplyForm
        key={ticket.id}
        ticketId={ticket.id}
        closed={readOnly || ticket.status === 'resolved'}
        staff={staff}
      />

      <p className="mt-3 text-xs text-muted">
        Encrypted private banking channel · Syncs automatically every 3 seconds.
      </p>
    </section>
  );
}
