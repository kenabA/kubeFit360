const loadEsewa = require('../utils/loadEsewa');
const Transaction = require('../models/transactionModel');
const {
  initiateEsewaPaymentInternal,
} = require('../utils/initiateEsewaPayment');
const Client = require('../models/clientModal');
const membershipPlans = require('../utils/membershipPlans');

const {
  createAndSendAndMailToken,
  createAndSendToken,
} = require('../utils/token');

const EsewaInitiatePayment = async (req, res) => {
  const { user_id, membershipType, transaction_uuid } = req.body;

  try {
    const paymentUrl = await initiateEsewaPaymentInternal({
      user_id,
      membershipType,
      transaction_uuid,
    });

    return res.send({ url: paymentUrl });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ error: 'Failed to initiate payment' });
  }
};

const paymentStatus = async (req, res) => {
  const { transaction_uuid } = req.body; // Extract data from request body

  if (typeof transaction_uuid !== 'string') {
    return res.status(400).json({ message: 'Transaction not found' });
  }

  try {
    const transaction = await Transaction.findOne({ transaction_uuid });
    if (!transaction) {
      return res.status(400).json({ message: 'Transaction not found' });
    }

    // Stops the same payment from extending the membership more than once
    if (transaction.status === 'COMPLETE') {
      return res
        .status(400)
        .json({ message: 'This payment has already been verified' });
    }

    const { EsewaCheckStatus } = await loadEsewa();
    const paymentStatusCheck = await EsewaCheckStatus(
      transaction.amount,
      transaction.transaction_uuid,
      process.env.MERCHANT_ID,
      process.env.ESEWAPAYMENT_STATUS_CHECK_URL,
    );

    if (
      paymentStatusCheck.status !== 200 ||
      paymentStatusCheck.data.status !== 'COMPLETE'
    ) {
      return res
        .status(400)
        .json({ message: 'Payment not completed yet or failed' });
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
        .status(400)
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

module.exports = { EsewaInitiatePayment, paymentStatus };
