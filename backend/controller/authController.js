const { promisify } = require('util');
const User = require('../models/userModal');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

const crypto = require('crypto');

const jwt = require('jsonwebtoken');
const { createAndSendToken, clearCookie } = require('../utils/token');
const Client = require('../models/clientModal');
const Email = require('./../utils/email');
const getSiteUrl = require('../utils/getSiteUrl');
const { runAs } = require('../utils/demoScope');

// exports.signup = catchAsync(async (req, res, next) => {

exports.signupMemberRequest = catchAsync(async (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      status: 'fail',
      message: 'Request body is missing',
    });
  }

  if (req.body.role && req.body.role !== 'member') {
    return res.status(403).json({
      status: 'fail',
      message: 'This route is only for client signup requests.',
    });
  }

  const { name, email, phoneNumber, gender, address, membershipType } =
    req.body;

  if (typeof email !== 'string') {
    return next(new AppError('Please provide a valid email', 400));
  }

  // ✅ Check if a pending client already exists with same email
  const existingRequest = await User.findOne({
    email,
    role: 'member',
    status: 'pending',
  });

  if (existingRequest) {
    return res.status(400).json({
      status: 'fail',
      message:
        'A signup request with this email is already pending for approval.',
    });
  }

  // ✅ Create new member request
  const clientFormRequest = await Client.create({
    name,
    email,
    phoneNumber,
    gender,
    address,
    membershipType,
    role: 'member',
    status: 'pending',
    active: false,
  });

  res.status(201).json({
    status: 'success',
    message: 'Signup request created successfully!',
    data: { user: clientFormRequest },
  });
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  // 1) Check if email and password exists
  // Anything other than a string could be used to inject a query into MongoDB
  if (typeof email !== 'string' || typeof password !== 'string') {
    return next(new AppError('Please provide your email and password', 400));
  }

  // 2) Check if user exists on the database
  const user = await User.findOne({ email }).select('+password'); // + to select the field that is deselected on the schema

  if (
    user &&
    user.role === 'member' &&
    user.status !== 'active' &&
    user.status !== 'inactive'
  ) {
    return next(
      new AppError('User has not been registered into the system yet.', 404),
    );
  }

  if (
    !user ||
    !user.password ||
    !(await user.correctPassword(password, user.password))
  ) {
    return next(new AppError('Incorrect email or password', 401));
  }

  // 4) Send in the response
  user.password = undefined;

  createAndSendToken(user, 200, res);
});

// Logs into the demo account of the given role, without needing a password
exports.demoLogin = catchAsync(async (req, res, next) => {
  const user = await User.findOne({
    isDemo: true,
    role: String(req.body.role),
  });

  if (!user) {
    return next(new AppError('No demo account found for that role', 404));
  }

  createAndSendToken(user, 200, res);
});

exports.logout = (req, res) => {
  clearCookie(res);
  res.status(200).json({ status: 'success' });
};

exports.forgotPassword = catchAsync(async (req, res, next) => {
  if (typeof req.body.email !== 'string') {
    return next(new AppError('Please provide your email', 400));
  }

  // 1) Get user based on the posted email
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new AppError('There is no user with email address.', 404));
  }

  // Only members have the active field, staffs do not
  if (user.role === 'member' && !user.active) {
    return next(
      new AppError('User has not been registered into the system yet.', 404),
    );
  }

  // 2) Generate random token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // 3) Send it to the user's email
  const resetUrl = `${getSiteUrl()}/resetPassword/${resetToken}`;

  try {
    await new Email(user, resetUrl).sendPasswordReset();

    res.status(200).json({
      status: 'success',
      message: 'Token sent to email',
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    console.log(err);

    return next(
      new AppError(
        'There was an error sending the email. Try again later.',
        500,
      ),
    );
  }
});

exports.resetPassword = catchAsync(async (req, res, next) => {
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetExpires: { $gt: Date.now() },
    passwordResetToken: hashedToken,
  });

  if (!user) {
    return next(new AppError('Token is invalid or has expired', 400));
  }

  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.status(200).json({ status: 'success' });
});

exports.protect = catchAsync(async (req, res, next) => {
  // 1) Getting the token and check if its there
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }
  if (!token) {
    return next(
      new AppError('You are not logged in! Please log in to get access.', 401),
    );
  }

  // 2) Verify token (Decodes the payload which is the id in this case)
  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

  // 3) Check if user still exists
  const currentUser = await User.findById(decoded.id).select('+password');

  if (!currentUser) {
    return next(
      new AppError('The user belonging to the token, no longer exists.', 401),
    );
  }

  // 4) Check if user changed password after token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError('User recently changed password! Please log in again', 401),
    );
  }

  req.user = currentUser;
  runAs(currentUser, next);
});

exports.authenticateUser = async (req, res, next) => {
  try {
    if (!req.cookies.jwt) {
      return res.status(401).json({ message: 'User must log in first' });
    }

    const decoded = await promisify(jwt.verify)(
      req.cookies.jwt,
      process.env.JWT_SECRET,
    );

    res.status(200).json({
      message: 'Authentication Success.',
      data: { user: decoded },
    });
  } catch {
    res.status(401).json({
      message: 'Authentication failed. Please log in again.',
    });
  }
};

exports.updatePassword = catchAsync(async (req, res, next) => {
  // 1. Get user from the collection
  const currentUser = await User.findById(req.user.id).select('+password');

  if (
    !req.body.password ||
    !req.body.passwordConfirm ||
    !req.body.passwordCurrent
  ) {
    return next(new AppError('Please provide all the passwords first.'));
  }

  // 2. Check if the POSTed current password is correct
  const correctPassword = await currentUser.correctPassword(
    req.body.passwordCurrent,
    currentUser.password,
  );

  if (!correctPassword) {
    return next(new AppError('Current password does not match.', 401));
  }

  // 3. If so, update password
  currentUser.password = req.body.password;
  currentUser.passwordConfirm = req.body.passwordConfirm;
  await currentUser.save();

  // 4. Log user out and send response.
  clearCookie(res);
  res.status(200).json({ status: 'success' });
});

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403),
      );
    }
    next();
  };
};

// Demo accounts are public, so they are not allowed to do things like bulk delete
exports.blockDemo = (req, res, next) => {
  if (req.user.isDemo) {
    return next(new AppError('This is turned off for demo accounts', 403));
  }
  next();
};

// Allows the owner of the resource along with the given roles
exports.restrictToSelfOr = (...roles) => {
  return (req, res, next) => {
    if (req.params.id !== req.user.id && !roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403),
      );
    }
    next();
  };
};

exports.setPassword = catchAsync(async (req, res, next) => {
  // 1. Get user from the collection
  const currentUser = await User.findById(req.user.id).select('+password');

  if (!req.body.password || !req.body.passwordConfirm) {
    return next(new AppError('Please provide all the passwords first.'));
  }

  // This is only for new members, others must provide their current password
  if (currentUser.password) {
    return next(new AppError('Password has already been set.', 400));
  }

  // Clear token fields
  currentUser.oneTimeLoginToken = undefined;
  currentUser.oneTimeLoginTokenExpires = undefined;

  currentUser.password = req.body.password;
  currentUser.passwordConfirm = req.body.passwordConfirm;
  await currentUser.save();

  clearCookie(res);
  res.status(200).json({ status: 'success' });
});

exports.oneTimeLogin = catchAsync(async (req, res, next) => {
  const { token } = req.query;

  if (typeof token !== 'string' || !token) {
    return next(new AppError('Token is invalid or has expired', 400));
  }

  const user = await Client.findOne({
    oneTimeLoginToken: token,
    oneTimeLoginTokenExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new AppError('Token is invalid or has expired', 400));
  }

  // Log in and send JWT
  createAndSendToken(user, 200, res);
});

exports.checkMembership = catchAsync(async (req, res) => {
  const { role, renewalDate, _id } = req.user;

  if (role === 'member') {
    const renewal = new Date(renewalDate);

    if (isNaN(renewal) || new Date() > renewal) {
      await Client.findByIdAndUpdate(_id, { active: false });
      return res.status(200).json({
        message: 'Membership expired. Your account has been deactivated.',
        membershipExpired: true,
      });
    }
  }

  res.status(200).json({ membershipExpired: false });
});
