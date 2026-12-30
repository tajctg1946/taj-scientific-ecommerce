import { env } from '../config/env.js';

/**
 * bKash Payment Integration Adapter
 * Supports official bKash Tokenized Checkout API when merchant credentials are configured,
 * and cleanly falls back to the manual Admin-verified bKash workflow without ever falsely
 * reporting an unverified payment as successful.
 */
export function isOfficialBkashGatewayConfigured() {
  return Boolean(
    env.bkash.mode === 'gateway' &&
      env.bkash.baseUrl &&
      env.bkash.appKey &&
      env.bkash.appSecret &&
      env.bkash.username &&
      env.bkash.password
  );
}

export function getBkashMode(settingsBkash) {
  if (settingsBkash?.mode === 'gateway' && isOfficialBkashGatewayConfigured()) {
    return 'gateway';
  }
  return 'manual';
}

export async function initiateOfficialBkashPayment({ amount, orderNumber, callbackUrl }) {
  if (!isOfficialBkashGatewayConfigured()) {
    return {
      mode: 'manual',
      gatewayAvailable: false,
      message: 'Official bKash gateway credentials are not configured; using manual verification workflow.',
    };
  }

  // Official bKash Tokenized Checkout v1.2.0-beta grant-token + create-payment sequence
  const tokenRes = await fetch(`${env.bkash.baseUrl.replace(/\/$/, '')}/tokenized/checkout/token/grant`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      username: env.bkash.username,
      password: env.bkash.password,
    },
    body: JSON.stringify({
      app_key: env.bkash.appKey,
      app_secret: env.bkash.appSecret,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error('Failed to authenticate with bKash payment gateway.');
  }
  const tokenData = await tokenRes.json();
  if (!tokenData.id_token) {
    throw new Error(tokenData.statusMessage || 'bKash token grant did not return an id_token.');
  }

  const createRes = await fetch(`${env.bkash.baseUrl.replace(/\/$/, '')}/tokenized/checkout/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      authorization: tokenData.id_token,
      'x-app-key': env.bkash.appKey,
    },
    body: JSON.stringify({
      mode: '0011',
      payerReference: orderNumber,
      callbackURL: callbackUrl,
      amount: String(amount),
      currency: 'BDT',
      intent: 'sale',
      merchantInvoiceNumber: orderNumber,
    }),
  });

  if (!createRes.ok) {
    throw new Error('Failed to create bKash checkout session.');
  }
  const createData = await createRes.json();

  return {
    mode: 'gateway',
    gatewayAvailable: true,
    paymentId: createData.paymentID,
    bkashURL: createData.bkashURL,
    statusMessage: createData.statusMessage,
  };
}
