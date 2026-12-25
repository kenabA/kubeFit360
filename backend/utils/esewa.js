const crypto = require('crypto');

// eSewa signs the fields as "name=value" pairs, joined by commas
const sign = (fields, names) =>
  crypto
    .createHmac('sha256', process.env.SECRET)
    .update(names.map((name) => `${name}=${fields[name]}`).join(','))
    .digest('base64');

const isSameSignature = (a, b) => {
  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));
  return first.length === second.length && crypto.timingSafeEqual(first, second);
};

// The fields of the form that takes the member to the eSewa payment page
exports.getPaymentFields = (transaction, siteUrl) => {
  const names = ['total_amount', 'transaction_uuid', 'product_code'];
  const fields = {
    amount: transaction.amount,
    tax_amount: 0,
    product_service_charge: 0,
    product_delivery_charge: 0,
    total_amount: transaction.amount,
    // eSewa needs a new id for each try, so the time is added at the end
    transaction_uuid: `${transaction.transaction_uuid}-${Date.now()}`,
    product_code: process.env.MERCHANT_ID,
    success_url: `${siteUrl}/payment-success`,
    failure_url: `${siteUrl}/payment-failure`,
    signed_field_names: names.join(','),
  };

  return { ...fields, signature: sign(fields, names) };
};

// Reads the result that eSewa adds to the success url. Only eSewa and this
// server know the secret, so a valid signature proves that eSewa sent it.
// Returns null when the result cannot be trusted
exports.readPaymentResult = (data) => {
  let result;
  try {
    // A "+" in a url is read as a space
    const base64 = String(data).replace(/ /g, '+');
    result = JSON.parse(Buffer.from(base64, 'base64').toString('utf8'));
  } catch {
    return null;
  }

  const names = String(result?.signed_field_names).split(',');
  const required = ['status', 'total_amount', 'transaction_uuid', 'product_code'];

  if (
    !required.every((name) => names.includes(name)) ||
    !isSameSignature(result.signature, sign(result, names)) ||
    result.product_code !== process.env.MERCHANT_ID
  ) {
    return null;
  }

  const uuid = String(result.transaction_uuid);

  return {
    status: result.status,
    // The amount can come as "6,000.0"
    amount: Number(String(result.total_amount).replace(/,/g, '')),
    // Without the time that was added in getPaymentFields
    transactionUuid: uuid.slice(0, uuid.lastIndexOf('-')),
  };
};
