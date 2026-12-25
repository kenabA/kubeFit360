const loadEsewa = require('./loadEsewa');
const Transaction = require('../models/transactionModel');
const getSiteUrl = require('./getSiteUrl');
const membershipPlans = require('./membershipPlans');

exports.initiateEsewaPaymentInternal = async ({
  user_id,
  membershipType,
  transaction_uuid,
}) => {
  const plan = membershipPlans[membershipType];

  if (!plan) {
    throw new Error('Invalid membership type');
  }

  const amount = plan.price;
  const { EsewaPaymentGateway } = await loadEsewa();
  const reqPayment = await EsewaPaymentGateway(
    amount,
    0,
    0,
    0,
    transaction_uuid,
    process.env.MERCHANT_ID,
    process.env.SECRET,
    `${getSiteUrl()}/payment-success`,
    `${getSiteUrl()}/payment-failure`,
    process.env.ESEWAPAYMENT_URL,
    undefined,
    undefined,
  );

  if (!reqPayment || reqPayment.status !== 200) {
    throw new Error('Error initiating payment with eSewa');
  }

  await Transaction.create({
    user: user_id,
    transaction_uuid: transaction_uuid,
    amount: amount,
    planType: membershipType,
    paymentGateway: 'eSewa',
  });

  return reqPayment.request.res.responseUrl;
};
