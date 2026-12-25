const express = require('express');
const {
  getUser,
  deleteUser,
  getAllUsers,
  updateMe,
  updateUser,
  getMe,
  getClientStats,
  getUsersByRole,
  addUser,
  getAllClients,
  processClientRequest,
  checkNewUser,
  getClientDashboardStats,
  extendMembership,
  getUsersCountByRole,
} = require('../controller/userController');
const {
  updatePassword,
  protect,
  restrictTo,
  restrictToSelfOr,
  setPassword,
  checkMembership,
} = require('../controller/authController');
const {
  EsewaInitiatePayment,
  paymentStatus,
} = require('../controller/esewaController');
const router = express.Router();

router.route('/payment-status').post(paymentStatus);

router.get('/getUsersAnalytics', getUsersCountByRole);

router.use(protect);

router
  .route('/initiate-payment')
  .post(restrictTo('admin'), EsewaInitiatePayment);

router.get('/me', getMe, getUser);

router.patch('/updateMe', updateMe);
router.patch('/updatePassword', updatePassword);
router.patch('/setPassword', setPassword);

router
  .route('/')
  .get(restrictTo('admin'), getAllUsers)
  .post(restrictTo('admin'), addUser);
router.route('/user-stats').get(restrictTo('admin'), getClientStats);

router
  .route('/client-stats')
  .get(restrictTo('admin', 'member'), getClientDashboardStats);

router
  .route('/maintainers')
  .get(restrictTo('admin'), getUsersByRole('maintainer'));

router.route('/clients').get(restrictTo('admin'), getAllClients());
// router.route('/getAllClients').get(getTotalClients);

router.route('/members').get(restrictTo('admin'), getUsersByRole('member'));
// Members need this one to pick a trainer for their workout plan
router.route('/trainers').get(getUsersByRole('trainer'));

router
  .route('/processClientRequest/:id')
  .patch(restrictTo('admin'), processClientRequest);

router
  .route('/extendMembership/:id')
  .patch(restrictToSelfOr('admin'), extendMembership);

router.get('/check-new-user', getMe, checkNewUser);
router.get('/check-membership', checkMembership);

router
  .route('/:id')
  .get(restrictToSelfOr('admin', 'trainer'), getUser)
  .patch(restrictToSelfOr('admin'), updateUser)
  .delete(restrictTo('admin'), deleteUser);

module.exports = router;
