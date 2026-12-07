export function hasQuoteContact(phone: unknown, email: unknown) {
  return [phone, email].some(value => typeof value === 'string' && value.trim().length > 0);
}

export function quoteDelivery() {
  const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  const endpoint = localPreview ? '/api/handyman-quote' : import.meta.env.VITE_HANDYMAN_QUOTE_ENDPOINT?.trim();
  return { endpoint, localPreview };
}

export async function sendQuoteRequest(endpoint: string, values: Record<string, FormDataEntryValue>) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Quote was not accepted');
  const receipt = await response.json();
  if (receipt?.success !== true && receipt?.ok !== true) throw new Error('Quote was not accepted');
}
