import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { authDestination } from '@/lib/authDestination';
import { toast } from 'sonner';
import { z } from 'zod';
import { loginSchema } from '@/lib/validations';
import { useAuth } from '@/hooks/useAuth';
import { rpc } from '@/lib/api';
import FormField from '@/components/forms/FormField';
import PasswordField from '@/components/forms/PasswordField';

export default function LoginForm() {
  const { user, loading, service, recovery } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = authDestination((location.state as { from?: unknown } | null)?.from);
  const [rememberMe, setRememberMe] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  const mutation = useMutation({
    mutationFn: (v: z.infer<typeof loginSchema>) => service.signIn(v.email, v.password),
    onSuccess: () => {
      toast.success('Signed in to Aurevia Swiss Private Bank.');
      void rpc('record_security_event', {
        p_event: 'login',
        p_device: navigator.userAgent,
      }).catch((e: Error) => toast.error(e.message));
    },
    onError: (e: Error) => toast.error(e.message),
  });

  useEffect(() => {
    if (!loading && user) {
      navigate(recovery ? '/reset-password' : destination, { replace: true });
    }
  }, [user, loading, recovery, destination, navigate]);

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5">
      <FormField id="email" label="Email or Username" error={errors.email?.message}>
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
        label="Password"
        registration={register('password')}
        error={errors.password?.message}
      />

      <div className="flex items-center justify-between gap-3 pt-1 text-sm">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-muted">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded-full accent-[#276738]"
          />
          <span>Remember me</span>
        </label>

        <Link to="/forgot-password" className="font-medium text-[#276738] hover:underline">
          Forget Password
        </Link>
      </div>

      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#276738] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1B4D2E] disabled:opacity-50"
      >
        <KeyRound size={17} />
        {mutation.isPending ? 'Signing in…' : 'Sign in'}
      </button>

      <p className="pt-2 text-center text-sm text-muted">
        Don&apos;t have an account?{' '}
        <Link className="font-semibold text-[#276738] hover:underline" to="/register">
          Create account
        </Link>
      </p>
    </form>
  );
}
