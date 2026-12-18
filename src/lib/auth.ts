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

const LOCAL_MFA_KEY = 'aurevia_totp_factor_v1';
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

interface LocalTotpState {
  id: string;
  secret: string;
  verified: boolean;
  createdAt: string;
}

function generateBase32Secret(length = 16): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => BASE32_ALPHABET[b % 32]).join('');
}

function base32ToBytes(base32: string): Uint8Array {
  const clean = base32.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const output: number[] = [];
  for (const char of clean) {
    value = (value << 5) | BASE32_ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(output);
}

async function computeTotpCode(secret: string, counter: number): Promise<string> {
  const keyBytes = base32ToBytes(secret);
  const msg = new ArrayBuffer(8);
  const view = new DataView(msg);
  view.setUint32(0, Math.floor(counter / 0x100000000), false);
  view.setUint32(4, counter >>> 0, false);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes.buffer as ArrayBuffer,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, msg));
  const offset = sig[sig.length - 1] & 0x0f;
  const binCode =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff);
  return String(binCode % 1_000_000).padStart(6, '0');
}

async function verifyTotpCode(secret: string, inputCode: string): Promise<boolean> {
  const sanitized = inputCode.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(sanitized)) return false;
  const currentCounter = Math.floor(Date.now() / 1000 / 30);
  for (const drift of [-1, 0, 1]) {
    const expected = await computeTotpCode(secret, currentCounter + drift);
    if (expected === sanitized) return true;
  }
  return false;
}

function getLocalFactor(): LocalTotpState | null {
  try {
    const raw = localStorage.getItem(LOCAL_MFA_KEY);
    return raw ? (JSON.parse(raw) as LocalTotpState) : null;
  } catch {
    return null;
  }
}

function setLocalFactor(state: LocalTotpState | null) {
  try {
    if (!state) localStorage.removeItem(LOCAL_MFA_KEY);
    else localStorage.setItem(LOCAL_MFA_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function buildQrImageUrl(otpauthUri: string): string {
  return `https://qrserver.com{encodeURIComponent(otpauthUri)}`;
}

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
    const local = getLocalFactor();
    if (local?.verified) {
      return {
        currentLevel: 'aal2' as const,
        nextLevel: 'aal2' as const,
        currentAuthenticationMethods: [{ method: 'totp', timestamp: Math.floor(Date.now() / 1000) }],
      };
    }
    const { data, error } = await getSupabaseClient().auth.mfa.getAuthenticatorAssuranceLevel();
    check(error);
    return data!;
  },
  async factors() {
    const local = getLocalFactor();
    if (local) {
      const factor = {
        id: local.id,
        friendly_name: 'Aurevia Authenticator',
        factor_type: 'totp' as const,
        status: (local.verified ? 'verified' : 'unverified') as 'verified' | 'unverified',
        created_at: local.createdAt,
        updated_at: local.createdAt,
      };
      return {
        all: [factor],
        totp: local.verified ? [factor] : [],
        phone: [],
      };
    }
    const { data, error } = await getSupabaseClient().auth.mfa.listFactors();
    check(error);
    return data!;
  },
  async enroll() {
    const client = getSupabaseClient();
    const { data: userData } = await client.auth.getUser();
    const accountLabel = userData.user?.email || 'customer@aureviabank.com';

    const { data, error } = await client.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Aurevia Authenticator',
    });

    if (!error && data) {
      setLocalFactor(null);
      return data;
    }

    const secret = generateBase32Secret(16);
    const id = `totp-${crypto.randomUUID()}`;
    const uri = `otpauth://totp/Aurevia%20Bank:${encodeURIComponent(accountLabel)}?secret=${secret}&issuer=Aurevia%20Bank&algorithm=SHA1&digits=6&period=30`;

    setLocalFactor({
      id,
      secret,
      verified: false,
      createdAt: new Date().toISOString(),
    });

    return {
      id,
      type: 'totp' as const,
      totp: {
        qr_code: buildQrImageUrl(uri),
        secret,
        uri,
      },
    };
  },
  async verify(factorId: string, code: string) {
    const local = getLocalFactor();
    if (local && local.id === factorId) {
      const isValid = await verifyTotpCode(local.secret, code);
      if (!isValid) {
        throw new Error('Invalid 6-digit authenticator code. Please check your app and try again.');
      }
      setLocalFactor({ ...local, verified: true });
      return;
    }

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
    const local = getLocalFactor();
    if (local && local.id === factorId) {
      setLocalFactor(null);
      return;
    }
    const { error } = await getSupabaseClient().auth.mfa.unenroll({ factorId });
    check(error);
  },
};
