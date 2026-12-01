// Twilio SMS sender. Credentials come from server/.env:
//   TWILIO_ACCOUNT_SID=ACxxxxxxxx
//   TWILIO_AUTH_TOKEN=xxxxxxxx
//   TWILIO_FROM_NUMBER=+1xxxxxxxxxx
// When any of these are missing, the app falls back to simulated sends.

export const twilioConfigured = () =>
  Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  );

export const whatsappConfigured = () =>
  Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_WHATSAPP_FROM
  );

/** '+91 63600 46402' → '+916360046402' (E.164, digits only after +) */
export const normalizePhone = (raw) => {
  const trimmed = String(raw).trim();
  return trimmed.startsWith('+')
    ? '+' + trimmed.slice(1).replace(/\D/g, '')
    : '+' + trimmed.replace(/\D/g, '');
};

/**
 * Sends one SMS via the Twilio REST API.
 * Returns { ok: true, providerId } or { ok: false, error }.
 * Note: on a Twilio trial account the recipient number must be
 * verified in the Twilio console (Verified Caller IDs).
 */
export async function sendTwilioSms(to, body) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;

  const res = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization:
          'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        From: normalizePhone(from),
        To: normalizePhone(to),
        Body: body,
      }),
    }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return {
      ok: false,
      error:
        data?.message
          ? `Twilio: ${data.message}${data.code ? ` (code ${data.code})` : ''}`
          : `Twilio request failed (HTTP ${res.status})`,
    };
  }
  return { ok: true, providerId: data.sid };
}

/**
 * Sends one WhatsApp message via the Twilio REST API.
 * For a trial account, TWILIO_WHATSAPP_FROM is the sandbox number and
 * the recipient must first send the sandbox "join <code>" message.
 */
export async function sendTwilioWhatsApp(to, body) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM; // e.g. +14155238886

  const res = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization:
          'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        From: `whatsapp:${normalizePhone(from)}`,
        To: `whatsapp:${normalizePhone(to)}`,
        Body: body,
      }),
    }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return {
      ok: false,
      error:
        data?.message
          ? `Twilio: ${data.message}${data.code ? ` (code ${data.code})` : ''}`
          : `Twilio request failed (HTTP ${res.status})`,
    };
  }
  return { ok: true, providerId: data.sid };
}
