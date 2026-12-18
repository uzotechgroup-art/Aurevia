import type { User } from '@supabase/supabase-js';
import { getSupabaseClient, rpc } from '@/lib/api';
import type { AuthUser } from '@/types/banking';

export const mapUser = (user: User): AuthUser => ({
  id: user.id,
  email: user.email ?? '',
  username: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Customer',
});

const check = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

export const authService = {
  async sendOtp(email: string) {
    const { error } = await getSupabaseClient().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    check(error);
  },
  async verifyEmail(email: string, token: string) {
    const { error } = await getSupabaseClient().auth.verifyOtp({ email, token, type: 'email' });
    check(error);
  },
  async finishRegistration(email: string, password: string, fullName: string) {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.getUser();
    check(error);
    if (data.user?.email?.toLowerCase() !== email.toLowerCase()) {
      throw new Error('Verify this email before completing registration.');
    }
    const result = await client.auth.updateUser({ password, data: { full_name: fullName } });
    check(result.error);
    await rpc('complete_customer_registration');
  },
  async signIn(email: string, password: string) {
    const { error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
    check(error);
  },
  async recover(email: string) {
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    check(error);
  },
  async changePassword(password: string) {
    const { error } = await getSupabaseClient().auth.updateUser({ password });
    check(error);
  },
  async logout(all = false) {
    const { error } = await getSupabaseClient().auth.signOut({ scope: all ? 'global' : 'local' });
    check(error);
  },
  async assurance() {
    const { data, error } = await getSupabaseClient().auth.mfa.getAuthenticatorAssuranceLevel();
    check(error);
    return data!;
  },
  async factors() {
    const { data, error } = await getSupabaseClient().auth.mfa.listFactors();
    check(error);
    return data!;
  },
  async enroll() {
    const client = getSupabaseClient();
    // Clean up any unverified TOTP factors so re-opening setup doesn't throw a duplicate name error
    const { data: existing } = await client.auth.mfa.listFactors();
    const unverified = existing?.all.filter((f) => f.factor_type === 'totp' && f.status === 'unverified') ?? [];
    for (const factor of unverified) {
      await client.auth.mfa.unenroll({ factorId: factor.id });
    }

    const { data, error } = await client.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Aurevia Authenticator',
    });
    check(error);
    return data!;
  },
  async verify(factorId: string, code: string) {
    const client = getSupabaseClient();
    const { data: challenge, error: challengeError } = await client.auth.mfa.challenge({ factorId });
    check(challengeError);

    const { error: verifyError } = await client.auth.mfa.verify({
      factorId,
      challengeId: challenge!.id,
      code: code.trim(),
    });
    check(verifyError);
  },
  async unenroll(factorId: string) {
    const { error } = await getSupabaseClient().auth.mfa.unenroll({ factorId });
    check(error);
  },
};
