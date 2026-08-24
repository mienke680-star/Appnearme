import crypto from 'node:crypto';
import { env } from '../config/env';

const PAYFAST_HOST = env.payfast.sandbox ? 'sandbox.payfast.co.za' : 'www.payfast.co.za';

/**
 * PayFast signs both outgoing checkout requests and incoming ITN payloads
 * the same way: concatenate every non-empty field **in the order given**
 * (not alphabetical) as `key=urlencode(value)`, joined with `&`, with the
 * merchant passphrase appended if one is set, then MD5 the result.
 * https://developers.payfast.co.za/docs#step_2_signature
 */
export function generateSignature(fields: Record<string, string | number | undefined>): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') continue;
    if (key === 'signature') continue;
    const encoded = encodeURIComponent(String(value).trim()).replace(/%20/g, '+');
    parts.push(`${key}=${encoded}`);
  }
  let paramString = parts.join('&');
  if (env.payfast.passphrase) {
    paramString += `&passphrase=${encodeURIComponent(env.payfast.passphrase).replace(/%20/g, '+')}`;
  }
  return crypto.createHash('md5').update(paramString).digest('hex');
}

export interface SubscriptionCheckoutInput {
  businessId: string;
  planName: 'local' | 'growth' | 'region';
  priceZar: number;
  businessName: string;
  buyerEmail: string;
}

/**
 * Builds the field set + redirect URL for PayFast's hosted "Subscribe"
 * checkout (recurring billing) — the app opens `url` with these fields as
 * a POST/query payload. Not the Split Payments API: this app never routes
 * money between a searcher and a business, only the business's own
 * recurring listing subscription.
 */
export function buildSubscriptionCheckout(input: SubscriptionCheckoutInput) {
  const fields: Record<string, string | number> = {
    merchant_id: env.payfast.merchantId,
    merchant_key: env.payfast.merchantKey,
    return_url: env.payfast.returnUrl,
    cancel_url: env.payfast.cancelUrl,
    notify_url: env.payfast.notifyUrl,
    email_address: input.buyerEmail,
    m_payment_id: input.businessId,
    amount: input.priceZar.toFixed(2),
    item_name: `Nearby ${input.planName} listing — ${input.businessName}`,
    subscription_type: 1, // 1 = subscription
    billing_date: new Date().toISOString().slice(0, 10),
    recurring_amount: input.priceZar.toFixed(2),
    frequency: 3, // 3 = monthly, per PayFast's frequency enum
    cycles: 0, // 0 = indefinite, until cancelled
  };

  const signature = generateSignature(fields);

  return {
    url: `https://${PAYFAST_HOST}/eng/process`,
    fields: { ...fields, signature },
  };
}

/**
 * Second-factor ITN validation: PayFast recommends posting the raw
 * notification straight back to their validation endpoint and checking for
 * a "VALID" response, in addition to checking the signature and that the
 * request originated from a PayFast IP (see the itnHandler in
 * routes/subscriptions.ts for the full checklist).
 */
export async function confirmWithPayfast(rawBody: string): Promise<boolean> {
  const response = await fetch(`https://${PAYFAST_HOST}/eng/query/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: rawBody,
  });
  const text = await response.text();
  return text.trim() === 'VALID';
}
