import 'dotenv/config';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),

  // Auth — swap for Supabase/Firebase Auth's own server SDK; this JWT
  // secret is only used if you keep issuing your own tokens.
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',

  // PayFast (sandbox defaults are PayFast's own published test credentials —
  // https://developers.payfast.co.za/docs#testing — replace with your live
  // merchant details before going live).
  payfast: {
    merchantId: process.env.PAYFAST_MERCHANT_ID ?? '10000100',
    merchantKey: process.env.PAYFAST_MERCHANT_KEY ?? '46f0cd694581a',
    passphrase: process.env.PAYFAST_PASSPHRASE ?? '',
    sandbox: (process.env.PAYFAST_SANDBOX ?? 'true') === 'true',
    returnUrl: process.env.PAYFAST_RETURN_URL ?? 'nearby://payment/success',
    cancelUrl: process.env.PAYFAST_CANCEL_URL ?? 'nearby://payment/cancel',
    notifyUrl: required('PAYFAST_NOTIFY_URL', 'https://api.example.com/api/subscriptions/itn'),
  },

  // ID verification provider (Smile ID / Onfido) — this backend only
  // relays their webhook; the actual capture flow happens in their SDK.
  verificationProvider: {
    webhookSecret: process.env.VERIFICATION_WEBHOOK_SECRET ?? '',
  },

  corsOrigins: (process.env.CORS_ORIGINS ?? '*').split(',').map((s) => s.trim()),
} as const;
