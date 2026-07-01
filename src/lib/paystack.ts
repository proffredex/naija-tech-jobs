// Server-only Paystack helpers. Paystack is the primary rail because Stripe
// doesn't cleanly serve Nigerian-registered businesses taking naira. Amounts
// are in KOBO (1 naira = 100 kobo).

const PAYSTACK_BASE = "https://api.paystack.co";

function headers() {
  return {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    "Content-Type": "application/json",
  };
}

export async function initializeTransaction(params: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}) {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      email: params.email,
      amount: params.amountKobo,
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    }),
  });
  const json = await res.json();
  if (!json.status) throw new Error(json.message || "Paystack init failed");
  // Returns { authorization_url, access_code, reference }
  return json.data as { authorization_url: string; reference: string };
}

export async function verifyTransaction(reference: string) {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/verify/${reference}`, {
    headers: headers(),
  });
  const json = await res.json();
  if (!json.status) throw new Error(json.message || "Paystack verify failed");
  // data.status === 'success' means paid.
  return json.data as { status: string; amount: number; reference: string; metadata: any };
}
