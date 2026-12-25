const jwt = require('jsonwebtoken');

const Email = require('../utils/email');
const getSiteUrl = require('./getSiteUrl');

const COOKIE_DAYS = process.env.JWT_COOKIE_EXPIRES_IN || 7;

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const setupCookie = async (user) => {
  const token = signToken(user.id);
  const cookieOptions = {
    expires: new Date(Date.now() + COOKIE_DAYS * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: 'Lax',
    secure: true,
  };

  return { token, cookieOptions };
};

// The cookie is only cleared if the options match with the ones it was set with
const clearCookie = (res) => {
  res.clearCookie('jwt', { httpOnly: true, sameSite: 'Lax', secure: true });
};

const createAndSendToken = async (user, statusCode, res) => {
  const { token, cookieOptions } = await setupCookie(user);
  res.cookie('jwt', token, cookieOptions);

  res
    .status(statusCode)
    .json({ status: 'Success', token, data: { data: user } });
};

const createAndSendAndMailToken = async (user, statusCode, res) => {
  const { token, cookieOptions } = await setupCookie(user);
  user.oneTimeLoginToken = token;
  user.oneTimeLoginTokenExpires = new Date(
    Date.now() + COOKIE_DAYS * 24 * 60 * 60 * 1000,
  );

  // Save before sending the email so that a paid member is always activated
  await user.save({ validateBeforeSave: false });
  user.oneTimeLoginToken = undefined;

  try {
    const loginURL = `${getSiteUrl()}/post-payment-login?token=${token}`;
    await new Email(user, loginURL).sendWelcome();
  } catch (err) {
    console.error('Could not send the welcome email:', err.message);
  }

  res.cookie('jwt', token, cookieOptions);
  res
    .status(statusCode)
    .json({ status: 'Success', token, data: { data: user } });
};

module.exports = {
  clearCookie,
  createAndSendToken,
  createAndSendAndMailToken,
};
