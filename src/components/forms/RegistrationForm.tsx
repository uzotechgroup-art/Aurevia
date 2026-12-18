import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { registrationSchema, type RegistrationInput } from '@/lib/validations';
import FormField from '@/components/forms/FormField';
import PasswordField from '@/components/forms/PasswordField';
import EmailVerification from '@/components/forms/EmailVerification';

export default function RegistrationForm() {
  const [details, setDetails] = useState<RegistrationInput | null>(null);
  const { service } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { terms: false },
  });

  const mutation = useMutation({
    mutationFn: async (v: RegistrationInput) => {
      await service.sendOtp(v.email);
      return v;
    },
    onSuccess: (v) => {
      setDetails(v);
      toast.success('Check your email for the verification code.');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (details) return <EmailVerification details={details} />;

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5">
      <FormField id="fullName" label="Full Legal Name *" error={errors.fullName?.message}>
        <input
          id="fullName"
          autoComplete="name"
          placeholder="e.g. Alexander Vance"
          className="field"
          {...register('fullName')}
        />
      </FormField>

      <FormField id="email" label="Email *" error={errors.email?.message}>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="client@aurevia.com"
          className="field"
          {...register('email')}
        />
      </FormField>

      <PasswordField
        id="password"
        label="Password *"
        autoComplete="new-password"
        registration={register('password')}
        error={errors.password?.message}
      />
      <p className="-mt-2 text-xs text-muted">
        At least 12 characters, including uppercase, lowercase, and a number.
      </p>

      <PasswordField
        id="confirmPassword"
        label="Confirm Password *"
        autoComplete="new-password"
        registration={register('confirmPassword')}
        error={errors.confirmPassword?.message}
      />

      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-line/70 bg-cream/40 p-3.5 text-xs leading-5 text-muted">
        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#276738]" {...register('terms')} />
        <span>
          I accept the{' '}
          <Link to="/legal/terms" className="font-semibold text-[#276738] underline">
            Terms &amp; Conditions
          </Link>{' '}
          and acknowledge the{' '}
          <Link to="/legal/privacy" className="font-semibold text-[#276738] underline">
            Privacy Notice
          </Link>{' '}
          of Aurevia Swiss Private Bank.
        </span>
      </label>
      {errors.terms && (
        <p role="alert" className="text-sm text-danger">
          {errors.terms.message}
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#276738] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1B4D2E] disabled:opacity-50"
      >
        <ArrowRight size={17} />
        {mutation.isPending ? 'Sending verification code…' : '1/2 Next Step'}
      </button>

      <p className="pt-1 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#276738] hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}
