const { randomUUID } = require('crypto');
const Transaction = require('../models/transactionModel');
const getSiteUrl = require('./getSiteUrl');
const membershipPlans = require('./membershipPlans');

// The link opens our own page, which then takes the member to eSewa. eSewa is
// not contacted here, so its servers being down cannot stop an approval
module.exports = async (userId, membershipType) => {
  const plan = membershipPlans[membershipType];

  if (!plan) {
    throw new Error('Invalid membership type');
  }

  const transaction = await Transaction.create({
    user: userId,
    transaction_uuid: randomUUID(),
    amount: plan.price,
    planType: membershipType,
    paymentGateway: 'eSewa',
  });

  return `${getSiteUrl()}/api/v1/users/pay/${transaction.transaction_uuid}`;
};
