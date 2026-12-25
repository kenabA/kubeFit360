require('../utils/demoScope');
const crypto = require('crypto');
const User = require('../models/userModal');

// Creates the first real admin from ADMIN_EMAIL. The password is random, so the
// admin has to set their own from the forgot password page
const createAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;

  if (!email) return 'Skipped the admin, ADMIN_EMAIL has not been set';

  if (await User.exists({ role: 'admin', isDemo: { $ne: true } })) {
    return 'The admin already exists';
  }

  const password = crypto.randomBytes(32).toString('hex');
  await User.create({
    name: 'Admin',
    email,
    phoneNumber: 9800000000,
    role: 'admin',
    password,
    passwordConfirm: password,
  });

  return 'The admin has been created';
};

module.exports = createAdmin;
