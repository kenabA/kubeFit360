const pug = require('pug');
const Transaction = require('../models/transactionModel');
const Client = require('../models/clientModal');
const catchAsync = require('../utils/catchAsync');
const getSiteUrl = require('../utils/getSiteUrl');
const membershipPlans = require('../utils/membershipPlans');
const { getPaymentFields, readPaymentResult } = require('../utils/esewa');

const {
  createAndSendAndMailToken,
  createAndSendToken,
} = require('../utils/token');

// Opened from the email. The browser of the member submits the form to eSewa,
// since eSewa may not accept requests from a server outside Nepal
const openPaymentPage = catchAsync(async (req, res) => {
  const siteUrl = getSiteUrl();
  const transaction = await Transaction.findOne({
    transaction_uuid: req.params.id,
  });

  if (!transaction) return res.redirect(`${siteUrl}/payment-failure`);
  // Stops the member from paying for the same thing twice
  if (transaction.status === 'COMPLETE') return res.redirect(`${siteUrl}/login`);

  const html = pug.renderFile(`${__dirname}/../views/esewaRedirect.pug`, {
    action: process.env.ESEWAPAYMENT_URL,
    fields: getPaymentFields(transaction, siteUrl),
  });

  // Each visit needs a new id, so the page must not be saved by the browser
  res.set('Cache-Control', 'no-store').send(html);
});

const paymentStatus = async (req, res) => {
  const result = readPaymentResult(req.body.data);

  if (!result || result.status !== 'COMPLETE') {
    return res
      .status(400)
      .json({ message: 'Payment not completed yet or failed' });
  }

  try {
    const transaction = await Transaction.findOne({
      transaction_uuid: result.transactionUuid,
    });
    if (!transaction || transaction.amount !== result.amount) {
      return res.status(400).json({ message: 'Transaction not found' });
    }

    // Stops the same payment from extending the membership more than once
    if (transaction.status === 'COMPLETE') {
      return res
        .status(409)
        .json({ message: 'This payment has already been verified' });
    }

    const client = await Client.findById(transaction.user);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const isRenewal = client.active;

    if (
      isRenewal &&
      client.membershipType === 'enterprise' &&
      transaction.planType === 'basic'
    ) {
      return res.status(400).json({
        message:
          'Downgrades to Basic can only be made after your current plan expires.',
      });
    }

    const nepalTime = new Date(Date.now() + 345 * 60 * 1000);

    // Active members get the months added on top of their remaining days
    const expiresOn = new Date(isRenewal ? client.renewalDate : nepalTime);
    expiresOn.setMonth(
      expiresOn.getMonth() + membershipPlans[transaction.planType].months,
    );

    // Only one request can move the transaction to complete
    const completed = await Transaction.findOneAndUpdate(
      { _id: transaction._id, status: { $ne: 'COMPLETE' } },
      { status: 'COMPLETE', paidAt: nepalTime, expiresOn },
    );
    if (!completed) {
      return res
        .status(409)
        .json({ message: 'This payment has already been verified' });
    }

    client.status = 'active';
    client.active = true;
    client.membershipType = transaction.planType;
    client.renewalDate = expiresOn;

    if (isRenewal) {
      await client.save({ validateBeforeSave: false });
      await createAndSendToken(client, 200, res);
    } else {
      await createAndSendAndMailToken(client, 200, res);
    }
  } catch (error) {
    console.error('Error updating transaction status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { openPaymentPage, paymentStatus };
